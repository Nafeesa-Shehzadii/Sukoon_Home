import {Link} from 'react-router';
import {Image, Money, Pagination} from '@shopify/hydrogen';
import {urlWithTrackingParams, type RegularSearchReturn} from '~/lib/search';

type SearchItems = RegularSearchReturn['result']['items'];
type PartialSearchResult<ItemType extends keyof SearchItems> = Pick<
  SearchItems,
  ItemType
> &
  Pick<RegularSearchReturn, 'term'>;

type SearchResultsProps = RegularSearchReturn & {
  children: (args: SearchItems & {term: string}) => React.ReactNode;
};

export function SearchResults({
  term,
  result,
  children,
}: Omit<SearchResultsProps, 'error' | 'type'>) {
  if (!result?.total) {
    return null;
  }

  return children({...result.items, term});
}

SearchResults.Articles = SearchResultsArticles;
SearchResults.Pages = SearchResultsPages;
SearchResults.Products = SearchResultsProducts;
SearchResults.Empty = SearchResultsEmpty;

function SearchResultsArticles({
  term,
  articles,
}: PartialSearchResult<'articles'>) {
  if (!articles?.nodes.length) {
    return null;
  }

  return (
    <div style={{marginBottom: '2.5rem'}}>
      <h2
        className="font-sans"
        style={{
          fontSize: '0.6875rem',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          fontWeight: 500,
          color: 'var(--color-warm-gray)',
          marginBottom: '1rem',
        }}
      >
        Articles
      </h2>
      <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
        {articles?.nodes?.map((article) => {
          const articleUrl = urlWithTrackingParams({
            baseUrl: `/blogs/${article.handle}`,
            trackingParams: article.trackingParameters,
            term,
          });

          return (
            <li key={article.id} style={{marginBottom: '0.75rem'}}>
              <Link
                prefetch="intent"
                to={articleUrl}
                style={{
                  fontSize: '0.9375rem',
                  transition: 'color 0.2s ease',
                }}
              >
                {article.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsPages({term, pages}: PartialSearchResult<'pages'>) {
  if (!pages?.nodes.length) {
    return null;
  }

  return (
    <div style={{marginBottom: '2.5rem'}}>
      <h2
        className="font-sans"
        style={{
          fontSize: '0.6875rem',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          fontWeight: 500,
          color: 'var(--color-warm-gray)',
          marginBottom: '1rem',
        }}
      >
        Pages
      </h2>
      <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
        {pages?.nodes?.map((page) => {
          const pageUrl = urlWithTrackingParams({
            baseUrl: `/pages/${page.handle}`,
            trackingParams: page.trackingParameters,
            term,
          });

          return (
            <li key={page.id} style={{marginBottom: '0.75rem'}}>
              <Link
                prefetch="intent"
                to={pageUrl}
                style={{fontSize: '0.9375rem'}}
              >
                {page.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SearchResultsProducts({
  term,
  products,
}: PartialSearchResult<'products'>) {
  if (!products?.nodes.length) {
    return null;
  }

  return (
    <div style={{marginBottom: '2.5rem'}}>
      <h2
        className="font-sans"
        style={{
          fontSize: '0.6875rem',
          textTransform: 'uppercase',
          letterSpacing: '0.12em',
          fontWeight: 500,
          color: 'var(--color-warm-gray)',
          marginBottom: '1rem',
        }}
      >
        Products
      </h2>
      <Pagination connection={products}>
        {({nodes, isLoading, NextLink, PreviousLink}) => {
          return (
            <div>
              <div style={{marginBottom: '1rem'}}>
                <PreviousLink>
                  {isLoading ? (
                    'Loading...'
                  ) : (
                    <span className="btn-outline" style={{fontSize: '0.6875rem', padding: '0.5rem 1.5rem'}}>
                      Load previous
                    </span>
                  )}
                </PreviousLink>
              </div>
              <ul style={{listStyle: 'none', padding: 0, margin: 0}}>
                {nodes.map((product) => {
                  const productUrl = urlWithTrackingParams({
                    baseUrl: `/products/${product.handle}`,
                    trackingParams: product.trackingParameters,
                    term,
                  });

                  const price =
                    product?.selectedOrFirstAvailableVariant?.price;
                  const image =
                    product?.selectedOrFirstAvailableVariant?.image;

                  return (
                    <li
                      key={product.id}
                      style={{
                        borderBottom: '1px solid var(--color-border)',
                        padding: '1rem 0',
                      }}
                    >
                      <Link
                        prefetch="intent"
                        to={productUrl}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '1rem',
                        }}
                      >
                        {image && (
                          <Image
                            data={image}
                            alt={product.title}
                            width={80}
                            height={80}
                            style={{
                              width: '80px',
                              height: '80px',
                              objectFit: 'cover',
                              flexShrink: 0,
                            }}
                          />
                        )}
                        <div>
                          <p
                            style={{
                              fontSize: '0.9375rem',
                              fontWeight: 500,
                              marginBottom: '0.25rem',
                            }}
                          >
                            {product.title}
                          </p>
                          <span
                            style={{
                              fontSize: '0.8125rem',
                              color: 'var(--color-warm-gray)',
                            }}
                          >
                            {price && <Money data={price} />}
                          </span>
                        </div>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              <div style={{marginTop: '1.5rem'}}>
                <NextLink>
                  {isLoading ? (
                    'Loading...'
                  ) : (
                    <span className="btn-outline" style={{fontSize: '0.6875rem', padding: '0.5rem 1.5rem'}}>
                      Load more
                    </span>
                  )}
                </NextLink>
              </div>
            </div>
          );
        }}
      </Pagination>
    </div>
  );
}

function SearchResultsEmpty() {
  return (
    <div style={{textAlign: 'center', padding: '3rem 0'}}>
      <p className="font-serif" style={{fontSize: '1.25rem', marginBottom: '0.5rem'}}>
        No results found
      </p>
      <p style={{color: 'var(--color-warm-gray)', fontSize: '0.875rem'}}>
        Try a different search term or browse our collections.
      </p>
    </div>
  );
}
