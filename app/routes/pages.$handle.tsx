import {useLoaderData} from 'react-router';
import type {Route} from './+types/pages.$handle';
import {redirectIfHandleIsLocalized} from '~/lib/redirect';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `Sukoon Home | ${data?.page.title ?? ''}`}];
};

export async function loader(args: Route.LoaderArgs) {
  const deferredData = loadDeferredData(args);
  const criticalData = await loadCriticalData(args);
  return {...deferredData, ...criticalData};
}

async function loadCriticalData({context, request, params}: Route.LoaderArgs) {
  if (!params.handle) {
    throw new Error('Missing page handle');
  }

  const [{page}] = await Promise.all([
    context.storefront.query(PAGE_QUERY, {
      variables: {
        handle: params.handle,
      },
    }),
  ]);

  if (!page) {
    throw new Response('Not Found', {status: 404});
  }

  redirectIfHandleIsLocalized(request, {handle: params.handle, data: page});

  return {page};
}

function loadDeferredData({context}: Route.LoaderArgs) {
  return {};
}

export default function Page() {
  const {page} = useLoaderData<typeof loader>();

  // If this is the contact page, render the contact form
  if (page.handle === 'contact') {
    return <ContactPage title={page.title} />;
  }

  return (
    <div className="page">
      <header>
        <p
          className="font-sans"
          style={{
            fontSize: '0.6875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            color: 'var(--color-warm-gray)',
            marginBottom: '0.5rem',
          }}
        >
          {page.handle === 'about' ? 'Our Story' : 'Info'}
        </p>
        <h1>{page.title}</h1>
      </header>
      <main dangerouslySetInnerHTML={{__html: page.body}} />
    </div>
  );
}

function ContactPage({title}: {title: string}) {
  return (
    <div className="contact-page">
      <div style={{marginBottom: '2.5rem'}}>
        <p
          className="font-sans"
          style={{
            fontSize: '0.6875rem',
            textTransform: 'uppercase',
            letterSpacing: '0.2em',
            color: 'var(--color-warm-gray)',
            marginBottom: '0.5rem',
          }}
        >
          Get in Touch
        </p>
        <h1
          className="font-serif"
          style={{
            fontSize: 'clamp(2rem, 4vw, 3rem)',
            letterSpacing: '-0.02em',
            marginBottom: '0.75rem',
          }}
        >
          {title}
        </h1>
        <p style={{color: 'var(--color-warm-gray)', fontSize: '0.9375rem', lineHeight: 1.7, maxWidth: '520px'}}>
          We&rsquo;d love to hear from you. Whether you have a question about
          our products, sizing, or anything else, our team is here to help.
        </p>
      </div>

      <div className="contact-grid">
        <div className="contact-form">
          <h2>Send us a message</h2>
          <form onSubmit={(e) => e.preventDefault()}>
            <div className="contact-form-row">
              <div className="contact-form-group">
                <label htmlFor="contact-name">Name</label>
                <input
                  type="text"
                  id="contact-name"
                  name="name"
                  placeholder="Your name"
                  required
                />
              </div>
              <div className="contact-form-group">
                <label htmlFor="contact-email">Email</label>
                <input
                  type="email"
                  id="contact-email"
                  name="email"
                  placeholder="your@email.com"
                  required
                />
              </div>
            </div>
            <div className="contact-form-group">
              <label htmlFor="contact-subject">Subject</label>
              <select id="contact-subject" name="subject">
                <option value="">Select a topic</option>
                <option value="order">Order Inquiry</option>
                <option value="product">Product Question</option>
                <option value="returns">Returns & Exchanges</option>
                <option value="wholesale">Wholesale</option>
                <option value="other">Other</option>
              </select>
            </div>
            <div className="contact-form-group">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                placeholder="How can we help you?"
                required
              />
            </div>
            <button type="submit" className="btn-primary">
              Send Message
            </button>
          </form>
        </div>

        <div className="contact-info">
          <h2>Other ways to reach us</h2>

          <div className="contact-detail">
            <h3>Email</h3>
            <p>
              <a href="mailto:hello@sukoonhome.com">hello@sukoonhome.com</a>
            </p>
          </div>

          <div className="contact-detail">
            <h3>Response Time</h3>
            <p>
              We typically respond within 24 hours during business days. For
              urgent order inquiries, please include your order number.
            </p>
          </div>

          <div className="contact-detail">
            <h3>Business Hours</h3>
            <p>
              Monday &ndash; Friday: 9am &ndash; 6pm EST
              <br />
              Saturday &ndash; Sunday: Closed
            </p>
          </div>

          <div className="contact-detail">
            <h3>Shipping & Returns</h3>
            <p>
              For return or exchange requests, please visit our{' '}
              <a href="/policies/refund-policy">return policy page</a> or email
              us with your order number.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const PAGE_QUERY = `#graphql
  query Page(
    $language: LanguageCode,
    $country: CountryCode,
    $handle: String!
  )
  @inContext(language: $language, country: $country) {
    page(handle: $handle) {
      handle
      id
      title
      body
      seo {
        description
        title
      }
    }
  }
` as const;
