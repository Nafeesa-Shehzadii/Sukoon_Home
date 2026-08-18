import type {CustomerAddressInput} from '@shopify/hydrogen/customer-account-api-types';
import type {
  AddressFragment,
  CustomerFragment,
} from 'customer-accountapi.generated';
import {
  data,
  Form,
  useActionData,
  useNavigation,
  useOutletContext,
  type Fetcher,
} from 'react-router';
import type {Route} from './+types/account.addresses';
import {
  UPDATE_ADDRESS_MUTATION,
  DELETE_ADDRESS_MUTATION,
  CREATE_ADDRESS_MUTATION,
} from '~/graphql/customer-account/CustomerAddressMutations';
import {useState} from 'react';

export type ActionResponse = {
  addressId?: string | null;
  createdAddress?: AddressFragment;
  defaultAddress?: string | null;
  deletedAddress?: string | null;
  error: Record<AddressFragment['id'], string> | null;
  updatedAddress?: AddressFragment;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'Addresses | Sukoon Home'}];
};

export async function loader({context}: Route.LoaderArgs) {
  await context.customerAccount.handleAuthStatus();
  return {};
}

export async function action({request, context}: Route.ActionArgs) {
  const {customerAccount} = context;

  try {
    const form = await request.formData();
    const addressId = form.has('addressId') ? String(form.get('addressId')) : null;
    if (!addressId) throw new Error('You must provide an address id.');

    const isLoggedIn = await customerAccount.isLoggedIn();
    if (!isLoggedIn) {
      return data({error: {[addressId]: 'Unauthorized'}}, {status: 401});
    }

    const defaultAddress = form.has('defaultAddress') ? String(form.get('defaultAddress')) === 'on' : false;
    const address: CustomerAddressInput = {};
    const keys: (keyof CustomerAddressInput)[] = [
      'address1', 'address2', 'city', 'company', 'territoryCode',
      'firstName', 'lastName', 'phoneNumber', 'zoneCode', 'zip',
    ];

    for (const key of keys) {
      const value = form.get(key);
      if (typeof value === 'string') address[key] = value;
    }

    switch (request.method) {
      case 'POST': {
        try {
          const {data: result, errors} = await customerAccount.mutate(CREATE_ADDRESS_MUTATION, {
            variables: {address, defaultAddress, language: customerAccount.i18n.language},
          });
          if (errors?.length) throw new Error(errors[0].message);
          if (result?.customerAddressCreate?.userErrors?.length) throw new Error(result.customerAddressCreate.userErrors[0].message);
          if (!result?.customerAddressCreate?.customerAddress) throw new Error('Customer address create failed.');
          return {error: null, createdAddress: result.customerAddressCreate.customerAddress, defaultAddress};
        } catch (error: unknown) {
          return data({error: {[addressId]: error instanceof Error ? error.message : String(error)}}, {status: 400});
        }
      }
      case 'PUT': {
        try {
          const {data: result, errors} = await customerAccount.mutate(UPDATE_ADDRESS_MUTATION, {
            variables: {address, addressId: decodeURIComponent(addressId), defaultAddress, language: customerAccount.i18n.language},
          });
          if (errors?.length) throw new Error(errors[0].message);
          if (result?.customerAddressUpdate?.userErrors?.length) throw new Error(result.customerAddressUpdate.userErrors[0].message);
          if (!result?.customerAddressUpdate?.customerAddress) throw new Error('Customer address update failed.');
          return {error: null, updatedAddress: address, defaultAddress};
        } catch (error: unknown) {
          return data({error: {[addressId]: error instanceof Error ? error.message : String(error)}}, {status: 400});
        }
      }
      case 'DELETE': {
        try {
          const {data: result, errors} = await customerAccount.mutate(DELETE_ADDRESS_MUTATION, {
            variables: {addressId: decodeURIComponent(addressId), language: customerAccount.i18n.language},
          });
          if (errors?.length) throw new Error(errors[0].message);
          if (result?.customerAddressDelete?.userErrors?.length) throw new Error(result.customerAddressDelete.userErrors[0].message);
          if (!result?.customerAddressDelete?.deletedAddressId) throw new Error('Customer address delete failed.');
          return {error: null, deletedAddress: addressId};
        } catch (error: unknown) {
          return data({error: {[addressId]: error instanceof Error ? error.message : String(error)}}, {status: 400});
        }
      }
      default:
        return data({error: {[addressId]: 'Method not allowed'}}, {status: 405});
    }
  } catch (error: unknown) {
    return data({error: error instanceof Error ? error.message : String(error)}, {status: 400});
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
  marginBottom: '0.375rem',
  color: 'var(--color-charcoal)',
};

export default function Addresses() {
  const {customer} = useOutletContext<{customer: CustomerFragment}>();
  const {defaultAddress, addresses} = customer;

  return (
    <div>
      <h2 className="font-serif" style={{fontSize: '1.5rem', marginBottom: '1.5rem'}}>
        Addresses
      </h2>

      <NewAddressForm key={addresses.nodes.length} />

      {addresses.nodes.length > 0 && (
        <div style={{marginTop: '2rem'}}>
          <h3
            className="font-sans"
            style={{fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-warm-gray)', marginBottom: '1rem'}}
          >
            Saved Addresses
          </h3>
          <div style={{display: 'grid', gridTemplateColumns: '1fr', gap: '1rem'}}>
            {addresses.nodes.map((address) => (
              <ExistingAddressCard
                key={address.id}
                address={address}
                defaultAddress={defaultAddress}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function NewAddressForm() {
  const [isOpen, setIsOpen] = useState(false);

  const newAddress = {
    address1: '', address2: '', city: '', company: '', territoryCode: '',
    firstName: '', id: 'new', lastName: '', phoneNumber: '', zoneCode: '', zip: '',
  } as CustomerAddressInput;

  if (!isOpen) {
    return (
      <button
        type="button"
        className="btn-outline"
        style={{padding: '0.75rem 1.5rem', fontSize: '0.6875rem'}}
        onClick={() => setIsOpen(true)}
      >
        + Add New Address
      </button>
    );
  }

  return (
    <div style={{border: '1px solid var(--color-border)', padding: '1.5rem', maxWidth: '600px'}}>
      <h3 className="font-sans" style={{fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-warm-gray)', marginBottom: '1rem'}}>
        New Address
      </h3>
      <AddressForm addressId="NEW_ADDRESS_ID" address={newAddress} defaultAddress={null}>
        {({stateForMethod}) => (
          <div style={{display: 'flex', gap: '0.5rem', marginTop: '1rem'}}>
            <button
              disabled={stateForMethod('POST') !== 'idle'}
              formMethod="POST"
              type="submit"
              className="btn-primary"
              style={{width: 'auto', padding: '0.75rem 1.5rem'}}
            >
              {stateForMethod('POST') !== 'idle' ? 'Saving...' : 'Save Address'}
            </button>
            <button
              type="button"
              className="btn-outline"
              style={{padding: '0.75rem 1.5rem'}}
              onClick={() => setIsOpen(false)}
            >
              Cancel
            </button>
          </div>
        )}
      </AddressForm>
    </div>
  );
}

function ExistingAddressCard({
  address,
  defaultAddress,
}: {
  address: AddressFragment;
  defaultAddress: CustomerFragment['defaultAddress'];
}) {
  const [isEditing, setIsEditing] = useState(false);
  const isDefault = defaultAddress?.id === address.id;

  if (!isEditing) {
    return (
      <div style={{border: '1px solid var(--color-border)', padding: '1.25rem 1.5rem'}}>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'}}>
          <div style={{fontSize: '0.9375rem', lineHeight: 1.6}}>
            <p style={{fontWeight: 500}}>
              {address.firstName} {address.lastName}
              {isDefault && (
                <span style={{fontSize: '0.6875rem', marginLeft: '0.5rem', padding: '0.125rem 0.5rem', background: 'var(--color-cream)', fontFamily: 'var(--font-sans)', textTransform: 'uppercase', letterSpacing: '0.06em'}}>
                  Default
                </span>
              )}
            </p>
            {address.company && <p style={{color: 'var(--color-warm-gray)'}}>{address.company}</p>}
            <p>{address.address1}</p>
            {address.address2 && <p>{address.address2}</p>}
            <p>{address.city}, {address.zoneCode} {address.zip}</p>
            <p>{address.territoryCode}</p>
            {address.phoneNumber && <p>{address.phoneNumber}</p>}
          </div>
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            style={{fontSize: '0.8125rem', color: 'var(--color-warm-gray)', textDecoration: 'underline', textUnderlineOffset: '3px', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit'}}
          >
            Edit
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{border: '1px solid var(--color-charcoal)', padding: '1.5rem'}}>
      <h3 className="font-sans" style={{fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-warm-gray)', marginBottom: '1rem'}}>
        Edit Address
      </h3>
      <AddressForm addressId={address.id} address={address} defaultAddress={defaultAddress}>
        {({stateForMethod}) => (
          <div style={{display: 'flex', gap: '0.5rem', marginTop: '1rem', flexWrap: 'wrap'}}>
            <button
              disabled={stateForMethod('PUT') !== 'idle'}
              formMethod="PUT"
              type="submit"
              className="btn-primary"
              style={{width: 'auto', padding: '0.75rem 1.5rem'}}
            >
              {stateForMethod('PUT') !== 'idle' ? 'Saving...' : 'Save'}
            </button>
            <button
              type="button"
              className="btn-outline"
              style={{padding: '0.75rem 1.5rem'}}
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
            <button
              disabled={stateForMethod('DELETE') !== 'idle'}
              formMethod="DELETE"
              type="submit"
              style={{
                marginLeft: 'auto',
                fontSize: '0.75rem',
                color: '#c53030',
                textDecoration: 'underline',
                textUnderlineOffset: '3px',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                fontFamily: 'inherit',
                padding: '0.75rem 0',
              }}
            >
              {stateForMethod('DELETE') !== 'idle' ? 'Deleting...' : 'Delete Address'}
            </button>
          </div>
        )}
      </AddressForm>
    </div>
  );
}

export function AddressForm({
  addressId,
  address,
  defaultAddress,
  children,
}: {
  addressId: AddressFragment['id'];
  address: CustomerAddressInput;
  defaultAddress: CustomerFragment['defaultAddress'];
  children: (props: {
    stateForMethod: (method: 'PUT' | 'POST' | 'DELETE') => Fetcher['state'];
  }) => React.ReactNode;
}) {
  const {state, formMethod} = useNavigation();
  const action = useActionData<ActionResponse>();
  const error = action?.error?.[addressId];
  const isDefaultAddress = defaultAddress?.id === addressId;

  return (
    <Form id={addressId}>
      <input type="hidden" name="addressId" defaultValue={addressId} />
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem'}}>
        <div>
          <label htmlFor={`firstName-${addressId}`} style={labelStyle}>First Name *</label>
          <input id={`firstName-${addressId}`} name="firstName" type="text" autoComplete="given-name" defaultValue={address?.firstName ?? ''} required style={fieldStyle} />
        </div>
        <div>
          <label htmlFor={`lastName-${addressId}`} style={labelStyle}>Last Name *</label>
          <input id={`lastName-${addressId}`} name="lastName" type="text" autoComplete="family-name" defaultValue={address?.lastName ?? ''} required style={fieldStyle} />
        </div>
      </div>
      <div style={{marginBottom: '1rem'}}>
        <label htmlFor={`company-${addressId}`} style={labelStyle}>Company</label>
        <input id={`company-${addressId}`} name="company" type="text" autoComplete="organization" defaultValue={address?.company ?? ''} style={fieldStyle} />
      </div>
      <div style={{marginBottom: '1rem'}}>
        <label htmlFor={`address1-${addressId}`} style={labelStyle}>Address *</label>
        <input id={`address1-${addressId}`} name="address1" type="text" autoComplete="address-line1" defaultValue={address?.address1 ?? ''} required style={fieldStyle} />
      </div>
      <div style={{marginBottom: '1rem'}}>
        <label htmlFor={`address2-${addressId}`} style={labelStyle}>Apartment, suite, etc.</label>
        <input id={`address2-${addressId}`} name="address2" type="text" autoComplete="address-line2" defaultValue={address?.address2 ?? ''} style={fieldStyle} />
      </div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem'}}>
        <div>
          <label htmlFor={`city-${addressId}`} style={labelStyle}>City *</label>
          <input id={`city-${addressId}`} name="city" type="text" autoComplete="address-level2" defaultValue={address?.city ?? ''} required style={fieldStyle} />
        </div>
        <div>
          <label htmlFor={`zoneCode-${addressId}`} style={labelStyle}>State / Province *</label>
          <input id={`zoneCode-${addressId}`} name="zoneCode" type="text" autoComplete="address-level1" defaultValue={address?.zoneCode ?? ''} required style={fieldStyle} />
        </div>
      </div>
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem'}}>
        <div>
          <label htmlFor={`zip-${addressId}`} style={labelStyle}>Zip / Postal Code *</label>
          <input id={`zip-${addressId}`} name="zip" type="text" autoComplete="postal-code" defaultValue={address?.zip ?? ''} required style={fieldStyle} />
        </div>
        <div>
          <label htmlFor={`territoryCode-${addressId}`} style={labelStyle}>Country Code *</label>
          <input id={`territoryCode-${addressId}`} name="territoryCode" type="text" autoComplete="country" defaultValue={address?.territoryCode ?? ''} required maxLength={2} style={fieldStyle} placeholder="US" />
        </div>
      </div>
      <div style={{marginBottom: '1rem'}}>
        <label htmlFor={`phoneNumber-${addressId}`} style={labelStyle}>Phone</label>
        <input id={`phoneNumber-${addressId}`} name="phoneNumber" type="tel" autoComplete="tel" defaultValue={address?.phoneNumber ?? ''} pattern="^\+?[1-9]\d{3,14}$" style={fieldStyle} placeholder="+16135551111" />
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem'}}>
        <input defaultChecked={isDefaultAddress} id={`defaultAddress-${addressId}`} name="defaultAddress" type="checkbox" style={{width: '16px', height: '16px', accentColor: 'var(--color-charcoal)'}} />
        <label htmlFor={`defaultAddress-${addressId}`} style={{fontSize: '0.875rem'}}>Set as default address</label>
      </div>
      {error && (
        <p role="alert" style={{color: '#c53030', fontSize: '0.875rem', marginTop: '0.5rem'}}>
          {error}
        </p>
      )}
      {children({
        stateForMethod: (method) => (formMethod === method ? state : 'idle'),
      })}
    </Form>
  );
}
