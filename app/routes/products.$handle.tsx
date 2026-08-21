import {redirect, useLoaderData} from 'react-router';
import type {Route} from './+types/products.$handle';
import {
  getSelectedProductOptions,
  Analytics,
  useOptimisticVariant,
  getProductOptions,
  getAdjacentAndFirstAvailableVariants,
  useSelectedOptionInUrlParam,
} from '@shopify/hydrogen';
import {ProductPrice} from '~/components/ProductPrice';
import {ProductImage} from '~/components/ProductImage';
import {ProductForm} from '~/components/ProductForm';
import {ProductConfigurator} from '~/components/ProductConfigurator';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';
import {PRODUCT_CONFIGURATOR_QUERY} from '~/lib/configurator-queries';
import {parseConfiguratorMetaobject} from '~/lib/configurator-utils';
import type {ConfiguratorTemplate} from '~/lib/configurator-types';
import {Suspense, useState} from 'react';
import {Await} from 'react-router';

export const meta: Route.MetaFunction = ({data}) => {
  const product = data?.product;
  const variant = product?.selectedOrFirstAvailableVariant;
  const title = product?.title ?? '';
  const description =
    product?.description?.substring(0, 155) ??
    `Shop ${title} at Sukoon Home.`;
  const image = variant?.image?.url ?? '';

  return [
    {title: `${title} | Sukoon Home`},
    {name: 'description', content: description},
    {property: 'og:title', content: `${title} | Sukoon Home`},
    {property: 'og:description', content: description},
    {property: 'og:type', content: 'product'},
    {property: 'og:image', content: image},
    {property: 'og:url', content: `/products/${product?.handle}`},
    {
      name: 'twitter:title',
      content: `${title} | Sukoon Home`,
    },
    {name: 'twitter:description', content: description},
    {name: 'twitter:image', content: image},
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: title,
        description,
        image,
        brand: {
          '@type': 'Brand',
          name: product?.vendor ?? 'Sukoon Home',
        },
        offers: {
          '@type': 'Offer',
          url: `/products/${product?.handle}`,
          priceCurrency: variant?.price?.currencyCode ?? 'USD',
          price: variant?.price?.amount ?? '0',
          availability: variant?.availableForSale
            ? 'https://schema.org/InStock'
            : 'https://schema.org/OutOfStock',
        },
      },
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context, params, request}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  if (!handle) {
    throw new Error('Expected product handle to be defined');
  }

  const [{product}] = await Promise.all([
    storefront.query(PRODUCT_QUERY, {
      variables: {handle, selectedOptions: getSelectedProductOptions(request)},
    }),
  ]);

  if (!product?.id) {
    throw new Response(null, {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle, data: product});

  return {product};
}

function loadDeferredData({context, params}: Route.LoaderArgs) {
  const {handle} = params;
  const {storefront} = context;

  // Fetch configurator template data (deferred — not needed for initial paint)
  const configuratorPromise = handle
    ? storefront
        .query(PRODUCT_CONFIGURATOR_QUERY, {variables: {handle}})
        .then((result: {product?: {metafield?: {reference?: Record<string, unknown>}}}) => {
          console.log('[Configurator] Raw result:', JSON.stringify(result, null, 2));
          const ref = result?.product?.metafield?.reference;
          if (!ref) {
            console.log('[Configurator] No metafield reference found for handle:', handle);
            return null;
          }
          const parsed = parseConfiguratorMetaobject(ref);
          console.log('[Configurator] Parsed template:', parsed?.name, 'status:', parsed?.status);
          return parsed;
        })
        .catch((err) => {
          console.error('[Configurator] Query error:', err);
          return null;
        })
    : Promise.resolve(null);

  return {configuratorPromise};
}

export default function Product() {
  const {product, configuratorPromise} = useLoaderData<typeof loader>();

  const selectedVariant = useOptimisticVariant(
    product.selectedOrFirstAvailableVariant,
    getAdjacentAndFirstAvailableVariants(product),
  );

  useSelectedOptionInUrlParam(selectedVariant.selectedOptions);

  const productOptions = getProductOptions({
    ...product,
    selectedOrFirstAvailableVariant: selectedVariant,
  });

  const {title, descriptionHtml, vendor} = product;

  return (
    <div className="product">
      <ProductImage image={selectedVariant?.image} />
      <div className="product-main">
        {vendor && (
          <p
            className="font-sans"
            style={{
              fontSize: '0.6875rem',
              textTransform: 'uppercase',
              letterSpacing: '0.15em',
              color: 'var(--color-warm-gray)',
              marginBottom: '0.5rem',
            }}
          >
            {vendor}
          </p>
        )}
        <h1>{title}</h1>
        <ProductPrice
          price={selectedVariant?.price}
          compareAtPrice={selectedVariant?.compareAtPrice}
        />
        <div
          style={{
            margin: '1.5rem 0',
            height: '1px',
            background: 'var(--color-border)',
          }}
        />
        <Suspense
          fallback={
            <ProductForm
              productOptions={productOptions}
              selectedVariant={selectedVariant}
            />
          }
        >
          <Await resolve={configuratorPromise}>
            {(configuratorTemplate: ConfiguratorTemplate | null) =>
              configuratorTemplate &&
              configuratorTemplate.status === 'active' ? (
                <ProductConfigurator
                  template={configuratorTemplate}
                  basePrice={parseFloat(
                    selectedVariant?.price?.amount ?? '0',
                  )}
                  currencyCode={
                    selectedVariant?.price?.currencyCode ?? 'USD'
                  }
                  selectedVariant={selectedVariant}
                />
              ) : (
                <ProductForm
                  productOptions={productOptions}
                  selectedVariant={selectedVariant}
                />
              )
            }
          </Await>
        </Suspense>
        <div style={{marginTop: '2rem'}}>
          <Accordion title="Description" defaultOpen>
            <div
              className="accordion-body"
              dangerouslySetInnerHTML={{__html: descriptionHtml}}
            />
          </Accordion>
          <Accordion title="Shipping & Returns">
            <div className="accordion-body">
              <p>Free shipping on orders over $100.</p>
              <p>
                Standard delivery takes 5-7 business days. Express shipping
                available at checkout.
              </p>
              <p>
                Easy returns within 30 days. Items must be unused and in
                original packaging.
              </p>
            </div>
          </Accordion>
          <Accordion title="Care Instructions">
            <div className="accordion-body">
              <p>Machine wash cold with like colors on a gentle cycle.</p>
              <p>Tumble dry low or line dry for best results.</p>
              <p>Do not bleach. Iron on low heat if needed.</p>
            </div>
          </Accordion>
        </div>
      </div>
      <Analytics.ProductView
        data={{
          products: [
            {
              id: product.id,
              title: product.title,
              price: selectedVariant?.price.amount || '0',
              vendor: product.vendor,
              variantId: selectedVariant?.id || '',
              variantTitle: selectedVariant?.title || '',
              quantity: 1,
            },
          ],
        }}
      />
    </div>
  );
}

function Accordion({
  title,
  children,
  defaultOpen = false,
}: {
  title: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div style={{borderBottom: '1px solid var(--color-border)'}}>
      <button
        type="button"
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 0',
          textAlign: 'left',
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          fontFamily: 'inherit',
        }}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
      >
        <span
          className="font-sans"
          style={{fontSize: '0.875rem', fontWeight: 500, letterSpacing: '0.02em'}}
        >
          {title}
        </span>
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          style={{
            transition: 'transform 0.3s ease',
            transform: isOpen ? 'rotate(180deg)' : 'rotate(0deg)',
          }}
        >
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      <div
        style={{
          overflow: 'hidden',
          transition: 'max-height 0.3s ease, padding-bottom 0.3s ease',
          maxHeight: isOpen ? '600px' : '0',
          paddingBottom: isOpen ? '1rem' : '0',
        }}
      >
        {children}
      </div>
    </div>
  );
}

const PRODUCT_VARIANT_FRAGMENT = `#graphql
  fragment ProductVariant on ProductVariant {
    availableForSale
    compareAtPrice {
      amount
      currencyCode
    }
    id
    image {
      __typename
      id
      url
      altText
      width
      height
    }
    price {
      amount
      currencyCode
    }
    product {
      title
      handle
    }
    selectedOptions {
      name
      value
    }
    sku
    title
    unitPrice {
      amount
      currencyCode
    }
  }
` as const;

const PRODUCT_FRAGMENT = `#graphql
  fragment Product on Product {
    id
    title
    vendor
    handle
    descriptionHtml
    description
    encodedVariantExistence
    encodedVariantAvailability
    options {
      name
      optionValues {
        name
        firstSelectableVariant {
          ...ProductVariant
        }
        swatch {
          color
          image {
            previewImage {
              url
            }
          }
        }
      }
    }
    selectedOrFirstAvailableVariant(selectedOptions: $selectedOptions, ignoreUnknownOptions: true, caseInsensitiveMatch: true) {
      ...ProductVariant
    }
    adjacentVariants (selectedOptions: $selectedOptions) {
      ...ProductVariant
    }
    seo {
      description
      title
    }
  }
  ${PRODUCT_VARIANT_FRAGMENT}
` as const;

const PRODUCT_QUERY = `#graphql
  query Product(
    $country: CountryCode
    $handle: String!
    $language: LanguageCode
    $selectedOptions: [SelectedOptionInput!]!
  ) @inContext(country: $country, language: $language) {
    product(handle: $handle) {
      ...Product
    }
  }
  ${PRODUCT_FRAGMENT}
` as const;
