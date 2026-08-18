import {redirect, useLoaderData, Link} from 'react-router';
import type {Route} from './+types/account.orders.$id';
import {Money, Image} from '@shopify/hydrogen';
import type {
  OrderLineItemFullFragment,
  OrderQuery,
} from 'customer-accountapi.generated';
import {CUSTOMER_ORDER_QUERY} from '~/graphql/customer-account/CustomerOrderQuery';

export const meta: Route.MetaFunction = ({data}) => {
  return [{title: `Order ${data?.order?.name} | Sukoon Home`}];
};

export async function loader({params, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  if (!params.id) {
    return redirect('/account/orders');
  }

  const orderId = atob(params.id);
  const {data, errors}: {data: OrderQuery; errors?: Array<{message: string}>} =
    await customerAccount.query(CUSTOMER_ORDER_QUERY, {
      variables: {
        orderId,
        language: customerAccount.i18n.language,
      },
    });

  if (errors?.length || !data?.order) {
    throw new Error('Order not found');
  }

  const {order} = data;
  const lineItems = order.lineItems.nodes;
  const discountApplications = order.discountApplications.nodes;
  const fulfillmentStatus = order.fulfillments.nodes[0]?.status ?? 'N/A';
  const firstDiscount = discountApplications[0]?.value;

  const discountValue =
    firstDiscount?.__typename === 'MoneyV2'
      ? (firstDiscount as Extract<typeof firstDiscount, {__typename: 'MoneyV2'}>)
      : null;

  const discountPercentage =
    firstDiscount?.__typename === 'PricingPercentageValue'
      ? (firstDiscount as Extract<typeof firstDiscount, {__typename: 'PricingPercentageValue'}>).percentage
      : null;

  return {order, lineItems, discountValue, discountPercentage, fulfillmentStatus};
}

export default function OrderRoute() {
  const {order, lineItems, discountValue, discountPercentage, fulfillmentStatus} =
    useLoaderData<typeof loader>();

  return (
    <div>
      <Link
        to="/account/orders"
        style={{
          fontSize: '0.8125rem',
          color: 'var(--color-warm-gray)',
          textDecoration: 'underline',
          textUnderlineOffset: '3px',
          display: 'inline-block',
          marginBottom: '1.5rem',
        }}
      >
        &larr; Back to Orders
      </Link>

      <div style={{display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem'}}>
        <h2 className="font-serif" style={{fontSize: '1.5rem'}}>
          {order.name}
        </h2>
        <span style={{fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.06em', padding: '0.25rem 0.75rem', background: 'var(--color-cream)', fontFamily: 'var(--font-sans)'}}>
          {fulfillmentStatus}
        </span>
      </div>
      <p style={{fontSize: '0.8125rem', color: 'var(--color-warm-gray)', marginBottom: '2rem'}}>
        Placed on{' '}
        {new Date(order.processedAt!).toLocaleDateString('en-US', {year: 'numeric', month: 'long', day: 'numeric'})}
        {order.confirmationNumber && ` \u00b7 Confirmation: ${order.confirmationNumber}`}
      </p>

      {/* Line Items */}
      <div style={{marginBottom: '2rem'}}>
        {lineItems.map((lineItem, i) => (
          <OrderLineRow key={lineItem.id || i} lineItem={lineItem} />
        ))}
      </div>

      {/* Totals */}
      <div style={{borderTop: '1px solid var(--color-border)', paddingTop: '1.5rem', maxWidth: '360px', marginLeft: 'auto'}}>
        {((discountValue && discountValue.amount) || discountPercentage) && (
          <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem'}}>
            <span style={{color: 'var(--color-warm-gray)'}}>Discount</span>
            <span>
              {discountPercentage ? `-${discountPercentage}%` : discountValue && <Money data={discountValue!} />}
            </span>
          </div>
        )}
        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem'}}>
          <span style={{color: 'var(--color-warm-gray)'}}>Subtotal</span>
          <span><Money data={order.subtotal!} /></span>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', fontSize: '0.875rem'}}>
          <span style={{color: 'var(--color-warm-gray)'}}>Tax</span>
          <span><Money data={order.totalTax!} /></span>
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', paddingTop: '0.75rem', borderTop: '1px solid var(--color-border)', fontSize: '1rem', fontWeight: 500}}>
          <span>Total</span>
          <span><Money data={order.totalPrice!} /></span>
        </div>
      </div>

      {/* Shipping & Status */}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', marginTop: '2.5rem'}}>
        <div>
          <h3 className="font-sans" style={{fontSize: '0.6875rem', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 500, color: 'var(--color-warm-gray)', marginBottom: '0.75rem'}}>
            Shipping Address
          </h3>
          {order?.shippingAddress ? (
            <address style={{fontStyle: 'normal', fontSize: '0.875rem', lineHeight: 1.6}}>
              <p style={{fontWeight: 500}}>{order.shippingAddress.name}</p>
              {order.shippingAddress.formatted && <p>{order.shippingAddress.formatted}</p>}
              {order.shippingAddress.formattedArea && <p>{order.shippingAddress.formattedArea}</p>}
            </address>
          ) : (
            <p style={{fontSize: '0.875rem', color: 'var(--color-warm-gray)'}}>No shipping address</p>
          )}
        </div>
      </div>

      <div style={{marginTop: '2rem'}}>
        <a
          target="_blank"
          href={order.statusPageUrl}
          rel="noreferrer"
          className="btn-outline"
          style={{fontSize: '0.6875rem', padding: '0.75rem 1.5rem'}}
        >
          View Order Status
        </a>
      </div>
    </div>
  );
}

function OrderLineRow({lineItem}: {lineItem: OrderLineItemFullFragment}) {
  return (
    <div
      style={{
        display: 'flex',
        gap: '1rem',
        padding: '1rem 0',
        borderBottom: '1px solid var(--color-border)',
        alignItems: 'center',
      }}
    >
      {lineItem?.image && (
        <Image
          data={lineItem.image}
          width={80}
          height={80}
          style={{width: '80px', height: '80px', objectFit: 'cover', flexShrink: 0}}
        />
      )}
      <div style={{flex: 1, minWidth: 0}}>
        <p style={{fontSize: '0.9375rem', fontWeight: 500}}>{lineItem.title}</p>
        {lineItem.variantTitle && (
          <p style={{fontSize: '0.8125rem', color: 'var(--color-warm-gray)', marginTop: '0.125rem'}}>
            {lineItem.variantTitle}
          </p>
        )}
        <p style={{fontSize: '0.8125rem', color: 'var(--color-warm-gray)', marginTop: '0.25rem'}}>
          Qty: {lineItem.quantity}
        </p>
      </div>
      <div style={{textAlign: 'right', flexShrink: 0}}>
        <Money data={lineItem.price!} />
      </div>
    </div>
  );
}
