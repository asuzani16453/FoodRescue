import { Link } from 'react-router-dom';
import StatusBadge from './StatusBadge';
import { formatDate, formatMoney } from '../utils/orderHelpers';

function OrderCard({ order, otherUserName, otherUserRole }) {
  return (
    <article className="order-card">
      <div className="order-card-header">
        <h2>{order.listingSnapshot.title}</h2>
        <StatusBadge status={order.status} />
      </div>

      <p>{otherUserRole}: {otherUserName}</p>
      <p>Quantity: {order.quantity}</p>
      <p>Total: {formatMoney(order.totalPrice)}</p>
      <p>
        Pickup: {formatDate(order.listingSnapshot.startAt)} –{' '}
        {formatDate(order.listingSnapshot.endAt)}
      </p>

      {order.expired && (
        <p className="order-warning">The pickup window has ended.</p>
      )}

      {order.overdue && (
        <p className="order-warning">Not collected in time.</p>
      )}

      <Link to={`/orders/${order.id}`} className="secondary-button">
        View details
      </Link>
    </article>
  );
}
export default OrderCard;
