import { useState } from 'react';
import { useUser } from '../context/UserContext';
import { useOrders } from '../hooks/useOrders';
import OrderCard from '../components/OrderCard';
import Pagination from '../components/Pagination';
import { STATUS_LABELS } from '../utils/orderHelpers';
import './Orders.css';

function Orders() {
  const { activeUser, loading, error } = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }

  if (error) {
    return <section className="page">Error: {error}</section>;
  }

  if (!activeUser) {
    return (
      <section className="page">
        <h1>My Orders</h1>
        <p>Please select a user from the navigation bar.</p>
      </section>
    );
  }
  return <OrderList key={activeUser.id} user={activeUser} />;
}

function OrderList({ user }) {
  const { users } = useUser();
  const isProvider = user.roles.includes('provider');
  const isConsumer = user.roles.includes('consumer');

  const [role, setRole] = useState(isProvider ? 'provider' : 'consumer');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);

  const { orders, pagination, loading, error } = useOrders(user.id,role,status,page);

  function changeRole(newRole) {
    setRole(newRole);
    setPage(1);
  }

  function changeStatus(event) {
    setStatus(event.target.value);
    setPage(1);
  }

  function getOtherUserName(order) {
    const otherId = role === 'provider' ? order.consumerId : order.providerId;
    const otherUser = users.find(item => item.id === otherId);

    if (!otherUser) {
      return otherId;
    }

    if (role === 'consumer' && otherUser.attributes?.businessName) {
      return otherUser.attributes.businessName;
    }

    return otherUser.name;
  }

  return (
    <section className="page">
      <h1>My Orders</h1>

      <div className="order-toolbar">
        {isProvider && (
          <button
            type="button"
            className={role === 'provider' ? 'primary-button' : 'secondary-button'}
            aria-pressed={role === 'provider'}
            onClick={() => changeRole('provider')}
          >
            Incoming requests
          </button>
        )}

        {isConsumer && (
          <button
            type="button"
            className={role === 'consumer' ? 'primary-button' : 'secondary-button'}
            aria-pressed={role === 'consumer'}
            onClick={() => changeRole('consumer')}
          >
            My reservations
          </button>
        )}

        <label>
          Status:{' '}
          <select value={status} onChange={changeStatus}>
            <option value="">All</option>
            {Object.keys(STATUS_LABELS).map(key => (
              <option key={key} value={key}>
                {STATUS_LABELS[key]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {loading && <p>Loading orders...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && orders.length === 0 && <p>No orders found.</p>}
      {!loading && !error && orders.length > 0 && (
        <>
          <div className="order-list">
            {orders.map(order => (
              <OrderCard
                key={order.id}
                order={order}
                otherUserName={getOtherUserName(order)}
                otherUserRole={role === 'provider' ? 'Customer' : 'Business'}
              />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </section>
  );
}
export default Orders;
