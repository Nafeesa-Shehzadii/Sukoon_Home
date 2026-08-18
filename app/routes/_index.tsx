import {Await, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/_index';
import {Suspense} from 'react';
import {Image} from '@shopify/hydrogen';
import type {
  FeaturedCollectionFragment,
  RecommendedProductsQuery,
} from 'storefrontapi.generated';
import {ProductItem} from '~/components/ProductItem';

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'Sukoon Home | Premium Home Textiles'},
    {
      name: 'description',
      content:
        'Thoughtfully crafted home textiles designed for comfort, quality, and timeless elegance. Shop premium bedding, linens, and pillows at Sukoon Home.',
    },
    {property: 'og:title', content: 'Sukoon Home | Premium Home Textiles'},
    {
      property: 'og:description',
      content:
        'Thoughtfully crafted home textiles designed for comfort, quality, and timeless elegance.',
    },
    {property: 'og:url', content: '/'},
    {
      'script:ld+json': {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: 'Sukoon Home',
        description:
          'Premium home textiles designed for comfort, quality, and timeless elegance.',
        url: 'https://sukoon-home-hzd7sgw7.myshopify.com',
      },
    },
  ];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context}: Route.LoaderArgs) {
  const [{collections}] = await Promise.all([
    context.storefront.query(FEATURED_COLLECTION_QUERY),
  ]);

  return {
    featuredCollection: collections.nodes[0],
  };
}

function loadDeferredData({context}: Route.LoaderArgs) {
  const recommendedProducts = context.storefront
    .query(RECOMMENDED_PRODUCTS_QUERY)
    .catch((error: Error) => {
      console.error(error);
      return null;
    });

  return {recommendedProducts};
}

export default function Homepage() {
  const data = useLoaderData<typeof loader>();
  return (
    <div className="home">
      <HeroSection collection={data.featuredCollection} />
      <TrustBar />
      <RecommendedProducts products={data.recommendedProducts} />
      <CollectionCallout collection={data.featuredCollection} />
      <Newsletter />
    </div>
  );
}

function HeroSection({
  collection,
}: {
  collection: FeaturedCollectionFragment;
}) {
  if (!collection) return null;
  const image = collection?.image;
  return (
    <section className="section-flush hero-section">
      <Link
        to={`/collections/${collection.handle}`}
        className="hero-link"
      >
        <div className="hero-image-wrapper">
          {image && (
            <Image
              data={image}
              sizes="100vw"
              alt={image.altText || collection.title}
              className="!rounded-none hero-image"
              loading="eager"
            />
          )}
          <div className="hero-overlay" />
          <div className="hero-content">
            <div className="hero-content-inner">
              <div className="hero-badge">New Collection</div>
              <h1 className="hero-title font-serif">
                Luxury Comfort,
                <br />
                <em>{collection.title}</em>
              </h1>
              <p className="hero-subtitle">
                Thoughtfully crafted textiles for the modern home.
                Softness you can feel, quality you can trust.
              </p>
              <span className="hero-cta">
                Shop the Collection
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true" style={{marginLeft: '0.5rem'}}>
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
            </div>
          </div>
        </div>
      </Link>
    </section>
  );
}

function TrustBar() {
  const features = [
    {title: 'Premium Fabrics', desc: 'Ethically sourced materials'},
    {title: 'Free Shipping', desc: 'On orders over $100'},
    {title: 'Easy Returns', desc: '30-day return policy'},
    {title: 'Crafted with Care', desc: 'Attention to every detail'},
  ];

  return (
    <section className="section-flush" style={{borderTop: '1px solid var(--color-border)', borderBottom: '1px solid var(--color-border)'}}>
      <div className="page-container" style={{padding: '1.5rem var(--page-gutter)'}}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, 1fr)',
            gap: '1.5rem',
          }}
          className="trust-grid"
        >
          {features.map((f) => (
            <div key={f.title} style={{textAlign: 'center'}}>
              <p
                className="font-sans"
                style={{
                  fontSize: '0.6875rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.12em',
                  fontWeight: 500,
                  marginBottom: '0.25rem',
                }}
              >
                {f.title}
              </p>
              <p style={{fontSize: '0.75rem', color: 'var(--color-warm-gray)'}}>
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function RecommendedProducts({
  products,
}: {
  products: Promise<RecommendedProductsQuery | null>;
}) {
  return (
    <section className="section-flush">
      <div className="page-container" style={{padding: '4rem var(--page-gutter) 5rem'}}>
        <div style={{textAlign: 'center', marginBottom: '3rem'}}>
          <p
            className="font-sans"
            style={{
              fontSize: '0.6875rem',
              textTransform: 'uppercase',
              letterSpacing: '0.2em',
              color: 'var(--color-warm-gray)',
              marginBottom: '0.75rem',
            }}
          >
            Curated for You
          </p>
          <h2
            className="font-serif"
            style={{
              fontSize: 'clamp(1.5rem, 3vw, 2.5rem)',
              letterSpacing: '-0.02em',
            }}
          >
            Our Favorites
          </h2>
        </div>
        <Suspense
          fallback={
            <div className="products-grid">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    aspectRatio: '1/1',
                    background: 'var(--color-cream)',
                  }}
                />
              ))}
            </div>
          }
        >
          <Await resolve={products}>
            {(response) => (
              <div className="products-grid">
                {response
                  ? response.products.nodes.map((product) => (
                      <ProductItem key={product.id} product={product} />
                    ))
                  : null}
              </div>
            )}
          </Await>
        </Suspense>
        <div style={{textAlign: 'center', marginTop: '3rem'}}>
          <Link to="/collections/all" className="btn-outline">
            View All Products
          </Link>
        </div>
      </div>
    </section>
  );
}

function CollectionCallout({
  collection,
}: {
  collection: FeaturedCollectionFragment;
}) {
  if (!collection) return null;
  const image = collection?.image;

  return (
    <section className="section-flush" style={{background: 'var(--color-cream)'}}>
      <div style={{maxWidth: '1440px', margin: '0 auto'}}>
        <div className="collection-callout-grid">
          <div className="collection-callout-text">
            <p
              className="font-sans"
              style={{
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                letterSpacing: '0.2em',
                color: 'var(--color-warm-gray)',
                marginBottom: '1rem',
              }}
            >
              The Collection
            </p>
            <h2
              className="font-serif"
              style={{
                fontSize: 'clamp(1.75rem, 4vw, 3rem)',
                letterSpacing: '-0.02em',
                lineHeight: 1.1,
                marginBottom: '1.25rem',
              }}
            >
              Designed for
              <br />
              Everyday Luxury
            </h2>
            <p
              style={{
                color: 'var(--color-warm-gray)',
                fontSize: '0.9375rem',
                lineHeight: 1.7,
                marginBottom: '2rem',
                maxWidth: '420px',
              }}
            >
              Each piece in our collection is thoughtfully designed to bring
              comfort and elegance to your home. Made from the finest materials,
              crafted to last.
            </p>
            <Link
              to={`/collections/${collection.handle}`}
              className="btn-primary"
              style={{display: 'inline-block', width: 'auto'}}
            >
              Explore Collection
            </Link>
          </div>
          <div className="collection-callout-image">
            {image && (
              <Image
                data={image}
                sizes="(min-width: 48em) 50vw, 100vw"
                alt={image.altText || collection.title}
                className="!rounded-none"
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                }}
              />
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function Newsletter() {
  return (
    <section
      className="section-flush"
      style={{background: 'var(--color-soft-black)', color: '#fff'}}
    >
      <div
        style={{
          maxWidth: '600px',
          margin: '0 auto',
          padding: '5rem 1.5rem',
          textAlign: 'center',
        }}
      >
        <p
          className="font-sans"
          style={{
            fontSize: '0.6875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.25em',
            color: 'rgba(255,255,255,0.78)',
            marginBottom: '1rem',
          }}
        >
          Stay Connected
        </p>
        <h2
          className="font-serif"
          style={{
            fontSize: 'clamp(1.5rem, 3vw, 2rem)',
            color: '#fff',
            marginBottom: '0.75rem',
          }}
        >
          Join the Sukoon Home Family
        </h2>
        <p
          style={{
            color: 'rgba(255,255,255,0.78)',
            fontSize: '0.875rem',
            lineHeight: 1.6,
            marginBottom: '2.5rem',
            maxWidth: '380px',
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          Be the first to know about new arrivals, exclusive offers, and styling
          inspiration.
        </p>
        <form
          className="newsletter-form"
          onSubmit={(e) => e.preventDefault()}
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            placeholder="Your email address"
            required
            aria-label="Email address for newsletter"
            autoComplete="email"
            style={{
              flex: 1,
              padding: '0.875rem 1.25rem',
              background: 'transparent',
              border: '1px solid rgba(255,255,255,0.25)',
              color: '#fff',
              fontSize: '0.875rem',
              outline: 'none',
              borderRadius: 0,
              minWidth: 0,
            }}
          />
          <button
            type="submit"
            style={{
              padding: '0.875rem 2rem',
              background: '#fff',
              color: 'var(--color-soft-black)',
              fontSize: '0.6875rem',
              textTransform: 'uppercase',
              letterSpacing: '0.14em',
              fontWeight: 500,
              border: 'none',
              cursor: 'pointer',
              whiteSpace: 'nowrap',
            }}
          >
            Subscribe
          </button>
        </form>
      </div>
    </section>
  );
}

const FEATURED_COLLECTION_QUERY = `#graphql
  fragment FeaturedCollection on Collection {
    id
    title
    image {
      id
      url
      altText
      width
      height
    }
    handle
  }
  query FeaturedCollection($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 1, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...FeaturedCollection
      }
    }
  }
` as const;

const RECOMMENDED_PRODUCTS_QUERY = `#graphql
  fragment RecommendedProduct on Product {
    id
    title
    handle
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
  }
  query RecommendedProducts ($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 4, sortKey: UPDATED_AT, reverse: true) {
      nodes {
        ...RecommendedProduct
      }
    }
  }
` as const;
