import type {CustomerFragment} from 'customer-accountapi.generated';
import type {CustomerUpdateInput} from '@shopify/hydrogen/customer-account-api-types';
import {CUSTOMER_UPDATE_MUTATION} from '~/graphql/customer-account/CustomerUpdateMutation';
import {
  data,
  Form,
  useActionData,
  useNavigation,
  useOutletContext,
} from 'react-router';
import type {Route} from './+types/account.profile';

export type ActionResponse = {
  error: string | null;
  customer: CustomerFragment | null;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'Profile | Sukoon Home'}];
};

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();
  return {};
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;

  if (request.method !== 'PUT') {
    return data({error: 'Method not allowed'}, {status: 405});
  }

  const form = await request.formData();

  try {
    const customer: CustomerUpdateInput = {};
    const validInputKeys = ['firstName', 'lastName'] as const;
    for (const [key, value] of form.entries()) {
      if (!validInputKeys.includes(key as any)) {
        continue;
      }
      if (typeof value === 'string' && value.length) {
        customer[key as (typeof validInputKeys)[number]] = value;
      }
    }

    const {data, errors} = await customerAccount.mutate(
      CUSTOMER_UPDATE_MUTATION,
      {
        variables: {
          customer,
          language: customerAccount.i18n.language,
        },
      },
    );

    if (errors?.length) {
      throw new Error(errors[0].message);
    }

    if (!data?.customerUpdate?.customer) {
      throw new Error('Customer profile update failed.');
    }

    return {
      error: null,
      customer: data?.customerUpdate?.customer,
    };
  } catch (error: any) {
    return data(
      {error: error.message, customer: null},
      {status: 400},
    );
  }
}

const fieldStyle: React.CSSProperties = {
  width: '100%',
  padding: '0.75rem 1rem',
  border: '1px solid var(--color-border)',
  fontSize: '0.9375rem',
  fontFamily: 'inherit',
  outline: 'none',
  borderRadius: 0,
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.8125rem',
  fontWeight: 500,
  letterSpacing: '0.04em',
  marginBottom: '0.5rem',
  color: 'var(--color-charcoal)',
};

export default function AccountProfile() {
  const account = useOutletContext<{customer: CustomerFragment}>();
  const {state} = useNavigation();
  const action = useActionData<ActionResponse>();
  const customer = action?.customer ?? account?.customer;

  return (
    <div style={{maxWidth: '480px'}}>
      <h2
        className="font-serif"
        style={{fontSize: '1.5rem', marginBottom: '1.5rem'}}
      >
        My Profile
      </h2>
      <Form method="PUT">
        <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem'}}>
          <div>
            <label htmlFor="firstName" style={labelStyle}>First Name</label>
            <input
              id="firstName"
              name="firstName"
              type="text"
              autoComplete="given-name"
              placeholder="First name"
              defaultValue={customer.firstName ?? ''}
              minLength={2}
              style={fieldStyle}
            />
          </div>
          <div>
            <label htmlFor="lastName" style={labelStyle}>Last Name</label>
            <input
              id="lastName"
              name="lastName"
              type="text"
              autoComplete="family-name"
              placeholder="Last name"
              defaultValue={customer.lastName ?? ''}
              minLength={2}
              style={fieldStyle}
            />
          </div>
        </div>
        {action?.error && (
          <p role="alert" style={{color: '#c53030', fontSize: '0.875rem', marginBottom: '1rem'}}>
            {action.error}
          </p>
        )}
        {action?.customer && !action.error && (
          <p role="status" style={{color: '#2f855a', fontSize: '0.875rem', marginBottom: '1rem'}}>
            Profile updated successfully.
          </p>
        )}
        <button
          type="submit"
          disabled={state !== 'idle'}
          className="btn-primary"
          style={{width: 'auto', padding: '0.75rem 2rem'}}
        >
          {state !== 'idle' ? 'Saving...' : 'Save Changes'}
        </button>
      </Form>
    </div>
  );
}
