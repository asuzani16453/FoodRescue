import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {useUser} from '../context/UserContext';
import {apiRequest} from '../utils/api';
import OrderActions from '../components/OrderActions';
import OrderReview from '../components/OrderReview';
import StatusBadge from '../components/StatusBadge';
import {STATUS_LABELS, formatDate, formatMoney, getOrderActions, getOrderErrorMessage} from '../utils/orderHelpers';
import './Orders.css';

function OrderDetails() {
  const {id} = useParams();
  const { activeUserId, loading, error } = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }
  if (error) {
    return <section className="page">Error: {error}</section>;
  }
  if (!activeUserId) {
    return (
      <section className="page">
        <h1>Order details</h1>
        <p>Please select a user from the navigation bar.</p>
      </section>
    );
  }
  return (
    <OrderInfo key={`${activeUserId}-${id}`}
      orderId={id}
      userId={activeUserId}
    />
  );
}

function OrderInfo({ orderId, userId }) {
  const { users } = useUser();
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [actionError, setActionError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrder() {
      try {
        const result = await apiRequest(`/transactions/${orderId}`, userId, {
          signal: controller.signal
        });

        if (!controller.signal.aborted) {
          setOrder(result.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setLoadError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadOrder();

    return () => controller.abort();
  }, [orderId, userId]);

  async function changeStatus(newStatus, reason) {
    setSaving(true);
    setActionError('');
    setSuccess('');

    const body = { status: newStatus };

    if (reason){
      body.reason = reason;
    }
    try{
      const result = await apiRequest(
        `/transactions/${orderId}/status`,
        userId,
        {method: 'PATCH', body: JSON.stringify(body)}
      );

      setOrder(result.data);
      setSuccess(`Order status changed to "${STATUS_LABELS[newStatus]}".`);
    } catch (error) {
      setActionError(getOrderErrorMessage(error));
      await refreshOrder();
    } finally {
      setSaving(false);
    }
  }
  async function refreshOrder() {
    try {
      const result = await apiRequest(`/transactions/${orderId}`, userId);
      setOrder(result.data);
    } catch {
      //keeping the old data, the error message is already on the screen
    }
  }

  function getUserName(id) {
    const user = users.find(item => item.id === id);
    return user ? user.name : id;
  }
  if (loading) {
    return <section className="page">Loading order...</section>;
  }
  if (loadError || !order) {
    return (
      <section className="page">
        <h1>Unable to load order</h1>
        <p role="alert">{loadError || 'Order not found.'}</p>
        <Link to="/orders" className="secondary-button">Back to orders</Link>
      </section>
    );
  }

  const actions = getOrderActions(order, userId);

  return (
    <section className="page">
      <Link to="/orders" className="secondary-button">Back to orders</Link>

      <div className="order-card-header">
        <h1>{order.listingSnapshot.title}</h1>
        <StatusBadge status={order.status} />
      </div>

      {success && <p className="success-message" role="status">{success}</p>}
      {actionError && <p className="order-warning" role="alert">{actionError}</p>}

      {order.expired && (
        <p className="order-warning">The pickup window has ended.</p>
      )}

      {order.overdue && (
        <p className="order-warning">The customer did not collect this order in time.</p>
      )}

      <article className="order-card">
        <h2>Order information</h2>
        <p>Order ID: {order.id}</p>
        <p>
          Business:{' '}
          <Link to={`/users/${order.providerId}`}>{getUserName(order.providerId)}</Link>
        </p>
        <p>
          Customer:{' '}
          <Link to={`/users/${order.consumerId}`}>{getUserName(order.consumerId)}</Link>
        </p>
        <p>Quantity: {order.quantity}</p>
        <p>Price per package: {formatMoney(order.unitPrice)}</p>
        <p>Total: {formatMoney(order.totalPrice)}</p>
        <p>
          {order.status === 'completed' ? 'Savings' : 'Potential savings'}:{' '}
          {formatMoney(order.savings)}
        </p>
        <p>Pickup location: {order.listingSnapshot.pickupLocation}</p>
        <p>
          Pickup time: {formatDate(order.listingSnapshot.startAt)} –{' '}
          {formatDate(order.listingSnapshot.endAt)}
        </p>
        {order.requestDetails.pickupNote && (
          <p>Pickup note: {order.requestDetails.pickupNote}</p>
        )}
        {order.consumerNote && <p>Customer note: {order.consumerNote}</p>}
      </article>

      <article className="order-card">
        <h2>Actions</h2>
        {/* key closes the reason form after the status changes */}
        <OrderActions
          key={order.status}
          actions={actions}
          saving={saving}
          onChangeStatus={changeStatus}
        />
      </article>

      {order.status === 'completed' && (<OrderReview order={order} userId={userId} />
    )}

      <article className="order-card">
        <h2>Status history</h2>
        <ol className="order-history">
          {order.statusHistory.map(item => (
            <li key={item.status}>
              <strong>{STATUS_LABELS[item.status]}</strong> –{' '}
              {formatDate(item.changedAt)}, by {getUserName(item.changedBy)}
              {item.reason && <p>Reason: {item.reason}</p>}
            </li>
          ))}
        </ol>
      </article>
    </section>
  );
}
export default OrderDetails;
