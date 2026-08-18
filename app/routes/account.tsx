import {
  data as remixData,
  Form,
  NavLink,
  Outlet,
  useLoaderData,
} from 'react-router';
import type {Route} from './+types/account';
import {CUSTOMER_DETAILS_QUERY} from '~/graphql/customer-account/CustomerDetailsQuery';

export function shouldRevalidate() {
  return true;
}

export const meta: Route.MetaFunction = () => {
  return [
    {title: 'My Account | Sukoon Home'},
    {name: 'robots', content: 'noindex, nofollow'},
  ];
};

export async function loader({context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const {data, errors} = await customerAccount.query(CUSTOMER_DETAILS_QUERY, {
    variables: {
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw new Error('Customer not found');
  }

  return remixData(
    {customer: data.customer},
    {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
      },
    },
  );
}

export default function AccountLayout() {
  const {customer} = useLoaderData<typeof loader>();

  const heading = customer
    ? customer.firstName
      ? `Welcome, ${customer.firstName}`
      : `Welcome to your account.`
    : 'Account Details';

  return (
    <div className="page-container" style={{paddingTop: '2rem', paddingBottom: '4rem'}}>
      <div style={{marginBottom: '2rem'}}>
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
          My Account
        </p>
        <h1
          className="font-serif"
          style={{fontSize: 'clamp(1.75rem, 3vw, 2.5rem)', letterSpacing: '-0.02em'}}
        >
          {heading}
        </h1>
      </div>
      <AccountMenu />
      <div style={{marginTop: '2rem'}}>
        <Outlet context={{customer}} />
      </div>
    </div>
  );
}

function AccountMenu() {
  return (
    <nav
      aria-label="Account navigation"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '0.25rem',
        borderBottom: '1px solid var(--color-border)',
        paddingBottom: 0,
      }}
    >
      {[
        {to: '/account/orders', label: 'Orders'},
        {to: '/account/profile', label: 'Profile'},
        {to: '/account/addresses', label: 'Addresses'},
      ].map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          style={({isActive}) => ({
            fontFamily: 'var(--font-sans)',
            fontSize: '0.8125rem',
            fontWeight: 500,
            letterSpacing: '0.04em',
            textTransform: 'uppercase',
            padding: '0.75rem 1.25rem',
            color: isActive ? 'var(--color-charcoal)' : 'var(--color-warm-gray)',
            borderBottom: isActive ? '2px solid var(--color-charcoal)' : '2px solid transparent',
            transition: 'all 0.2s ease',
            marginBottom: '-1px',
          })}
        >
          {item.label}
        </NavLink>
      ))}
      <Form
        method="POST"
        action="/account/logout"
        style={{marginLeft: 'auto', display: 'flex', alignItems: 'center'}}
      >
        <button
          type="submit"
          style={{
            fontFamily: 'var(--font-sans)',
            fontSize: '0.75rem',
            letterSpacing: '0.04em',
            color: 'var(--color-warm-gray)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            padding: '0.75rem 0',
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          }}
        >
          Sign Out
        </button>
      </Form>
    </nav>
  );
}
