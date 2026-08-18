import {Suspense} from 'react';
import {Await, NavLink} from 'react-router';
import type {FooterQuery, HeaderQuery} from 'storefrontapi.generated';

interface FooterProps {
  footer: Promise<FooterQuery | null>;
  header: HeaderQuery;
  publicStoreDomain: string;
}

export function Footer({
  footer: footerPromise,
  header,
  publicStoreDomain,
}: FooterProps) {
  return (
    <Suspense>
      <Await resolve={footerPromise}>
        {(footer) => (
          <footer className="footer">
            <div className="footer-inner">
              <div className="footer-top">
                <div className="footer-brand">
                  <h3>{header.shop.name}</h3>
                  <p>
                    Thoughtfully crafted home textiles designed for comfort,
                    quality, and timeless elegance. Transform your space into a
                    sanctuary.
                  </p>
                </div>

                {footer?.menu && header.shop.primaryDomain?.url && (
                  <nav className="footer-nav" aria-label="Footer quick links">
                    <h4>Quick Links</h4>
                    <ul>
                      {footer.menu.items.map((item) => {
                        if (!item.url) return null;
                        const url =
                          item.url.includes('myshopify.com') ||
                          item.url.includes(publicStoreDomain) ||
                          item.url.includes(header.shop.primaryDomain.url)
                            ? new URL(item.url).pathname
                            : item.url;
                        const isExternal = !url.startsWith('/');
                        return (
                          <li key={item.id}>
                            {isExternal ? (
                              <a
                                href={url}
                                rel="noopener noreferrer"
                                target="_blank"
                              >
                                {item.title}
                              </a>
                            ) : (
                              <NavLink prefetch="intent" to={url}>
                                {item.title}
                              </NavLink>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                )}

                <nav className="footer-nav" aria-label="Customer care">
                  <h4>Customer Care</h4>
                  <ul>
                    <li>
                      <NavLink prefetch="intent" to="/pages/contact">
                        Contact Us
                      </NavLink>
                    </li>
                    <li>
                      <NavLink prefetch="intent" to="/policies/shipping-policy">
                        Shipping
                      </NavLink>
                    </li>
                    <li>
                      <NavLink prefetch="intent" to="/policies/refund-policy">
                        Returns &amp; Exchanges
                      </NavLink>
                    </li>
                    <li>
                      <NavLink prefetch="intent" to="/account">
                        My Account
                      </NavLink>
                    </li>
                  </ul>
                </nav>
              </div>

              <div className="footer-bottom">
                <p>
                  &copy; {new Date().getFullYear()} {header.shop.name}. All
                  rights reserved.
                </p>
              </div>
            </div>
          </footer>
        )}
      </Await>
    </Suspense>
  );
}
