import {
  Link,
  useLoaderData,
  useNavigation,
  useSearchParams,
} from 'react-router';
import type {Route} from './+types/account.orders._index';
import {useRef} from 'react';
import {
  Money,
  getPaginationVariables,
  flattenConnection,
} from '@shopify/hydrogen';
import {
  buildOrderSearchQuery,
  parseOrderFilters,
  ORDER_FILTER_FIELDS,
  type OrderFilterParams,
} from '~/lib/orderFilters';
import {CUSTOMER_ORDERS_QUERY} from '~/graphql/customer-account/CustomerOrdersQuery';
import type {
  CustomerOrdersFragment,
  OrderItemFragment,
} from 'customer-accountapi.generated';
import {PaginatedResourceSection} from '~/components/PaginatedResourceSection';

type OrdersLoaderData = {
  customer: CustomerOrdersFragment;
  filters: OrderFilterParams;
};

export const meta: Route.MetaFunction = () => {
  return [{title: 'Orders | Sukoon Home'}];
};

export async function loader({request, context}: Route.LoaderArgs) {
  const {customerAccount} = context;
  const paginationVariables = getPaginationVariables(request, {
    pageBy: 20,
  });

  const url = new URL(request.url);
  const filters = parseOrderFilters(url.searchParams);
  const query = buildOrderSearchQuery(filters);

  const {data, errors} = await customerAccount.query(CUSTOMER_ORDERS_QUERY, {
    variables: {
      ...paginationVariables,
      query,
      language: customerAccount.i18n.language,
    },
  });

  if (errors?.length || !data?.customer) {
    throw Error('Customer orders not found');
  }

  return {customer: data.customer, filters};
}

export default function Orders() {
  const {customer, filters} = useLoaderData<OrdersLoaderData>();
  const {orders} = customer;

  return (
    <div>
      <h2
        className="font-serif"
        style={{fontSize: '1.5rem', marginBottom: '1.5rem'}}
      >
        Order History
      </h2>
      <OrderSearchForm currentFilters={filters} />
      <OrdersTable orders={orders} filters={filters} />
    </div>
  );
}

function OrdersTable({
  orders,
  filters,
}: {
  orders: CustomerOrdersFragment['orders'];
  filters: OrderFilterParams;
}) {
  const hasFilters = !!(filters.name || filters.confirmationNumber);

  return (
    <div aria-live="polite">
      {orders?.nodes.length ? (
        <PaginatedResourceSection connection={orders}>
          {({node: order}) => <OrderItem key={order.id} order={order} />}
        </PaginatedResourceSection>
      ) : (
        <EmptyOrders hasFilters={hasFilters} />
      )}
    </div>
  );
}

function EmptyOrders({hasFilters = false}: {hasFilters?: boolean}) {
  return (
    <div style={{textAlign: 'center', padding: '3rem 0'}}>
      {hasFilters ? (
        <>
          <p className="font-serif" style={{fontSize: '1.125rem', marginBottom: '0.5rem'}}>
            No orders found
          </p>
          <p style={{color: 'var(--color-warm-gray)', fontSize: '0.875rem', marginBottom: '1rem'}}>
            No orders match your search criteria.
          </p>
          <Link to="/account/orders" className="btn-outline" style={{fontSize: '0.6875rem', padding: '0.625rem 1.5rem'}}>
            Clear Filters
          </Link>
        </>
      ) : (
        <>
          <p className="font-serif" style={{fontSize: '1.125rem', marginBottom: '0.5rem'}}>
            No orders yet
          </p>
          <p style={{color: 'var(--color-warm-gray)', fontSize: '0.875rem', marginBottom: '1rem'}}>
            You haven&apos;t placed any orders yet.
          </p>
          <Link to="/collections" className="btn-outline" style={{fontSize: '0.6875rem', padding: '0.625rem 1.5rem'}}>
            Start Shopping
          </Link>
        </>
      )}
    </div>
  );
}

function OrderSearchForm({
  currentFilters,
}: {
  currentFilters: OrderFilterParams;
}) {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigation = useNavigation();
  const isSearching =
    navigation.state !== 'idle' &&
    navigation.location?.pathname?.includes('orders');
  const formRef = useRef<HTMLFormElement>(null);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const params = new URLSearchParams();

    const name = formData.get(ORDER_FILTER_FIELDS.NAME)?.toString().trim();
    const confirmationNumber = formData
      .get(ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER)
      ?.toString()
      .trim();

    if (name) params.set(ORDER_FILTER_FIELDS.NAME, name);
    if (confirmationNumber)
      params.set(ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER, confirmationNumber);

    setSearchParams(params);
  };

  const hasFilters = currentFilters.name || currentFilters.confirmationNumber;

  return (
    <form
      ref={formRef}
      onSubmit={handleSubmit}
      aria-label="Search orders"
      style={{marginBottom: '2rem'}}
    >
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr',
          gap: '0.75rem',
          marginBottom: '0.75rem',
        }}
        className="order-search-grid"
      >
        <input
          type="search"
          name={ORDER_FILTER_FIELDS.NAME}
          placeholder="Order number"
          aria-label="Order number"
          defaultValue={currentFilters.name || ''}
          style={{
            padding: '0.75rem 1rem',
            border: '1px solid var(--color-border)',
            fontSize: '0.875rem',
            fontFamily: 'inherit',
            outline: 'none',
            borderRadius: 0,
          }}
        />
        <input
          type="search"
          name={ORDER_FILTER_FIELDS.CONFIRMATION_NUMBER}
          placeholder="Confirmation number"
          aria-label="Confirmation number"
          defaultValue={currentFilters.confirmationNumber || ''}
          style={{
            padding: '0.75rem 1rem',
            border: '1px solid var(--color-border)',
            fontSize: '0.875rem',
            fontFamily: 'inherit',
            outline: 'none',
            borderRadius: 0,
          }}
        />
      </div>
      <div style={{display: 'flex', gap: '0.5rem'}}>
        <button
          type="submit"
          disabled={isSearching}
          className="btn-primary"
          style={{width: 'auto', padding: '0.625rem 1.5rem'}}
        >
          {isSearching ? 'Searching...' : 'Search'}
        </button>
        {hasFilters && (
          <button
            type="button"
            disabled={isSearching}
            className="btn-outline"
            style={{padding: '0.625rem 1.5rem'}}
            onClick={() => {
              setSearchParams(new URLSearchParams());
              formRef.current?.reset();
            }}
          >
            Clear
          </button>
        )}
      </div>
    </form>
  );
}

function OrderItem({order}: {order: OrderItemFragment}) {
  const fulfillmentStatus = flattenConnection(order.fulfillments)[0]?.status;
  return (
    <div
      style={{
        border: '1px solid var(--color-border)',
        padding: '1.25rem 1.5rem',
        marginBottom: '1rem',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '0.75rem',
        }}
      >
        <div>
          <Link
            to={`/account/orders/${btoa(order.id)}`}
            style={{fontWeight: 500, fontSize: '0.9375rem'}}
          >
            Order #{order.number}
          </Link>
          <p style={{fontSize: '0.8125rem', color: 'var(--color-warm-gray)', marginTop: '0.25rem'}}>
            {new Date(order.processedAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </p>
        </div>
        <div style={{textAlign: 'right'}}>
          <p style={{fontWeight: 500, fontSize: '0.9375rem'}}>
            <Money data={order.totalPrice} />
          </p>
        </div>
      </div>
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{display: 'flex', gap: '0.75rem', flexWrap: 'wrap'}}>
          <span
            style={{
              fontSize: '0.6875rem',
              textTransform: 'uppercase',
              letterSpacing: '0.06em',
              padding: '0.25rem 0.75rem',
              background: 'var(--color-cream)',
              fontFamily: 'var(--font-sans)',
            }}
          >
            {order.financialStatus}
          </span>
          {fulfillmentStatus && (
            <span
              style={{
                fontSize: '0.6875rem',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                padding: '0.25rem 0.75rem',
                background: 'var(--color-cream)',
                fontFamily: 'var(--font-sans)',
              }}
            >
              {fulfillmentStatus}
            </span>
          )}
        </div>
        <Link
          to={`/account/orders/${btoa(order.id)}`}
          style={{
            fontSize: '0.8125rem',
            fontWeight: 500,
            textDecoration: 'underline',
            textUnderlineOffset: '3px',
          }}
        >
          View Details
        </Link>
      </div>
    </div>
  );
}
