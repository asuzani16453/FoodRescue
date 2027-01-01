import {Link} from 'react-router-dom';
import StatusBadge from './StatusBadge';
import {formatDate, formatMoney} from '../utils/orderHelpers';

function DashboardOrderList({ orders, emptyText }) {
  if (orders.length === 0) {
    return <p>{emptyText}</p>;
  }
  return(
    <ul className="dashboard-list">
      {orders.map(order => (<li key={order.id} className="dashboard-row">
          <div>
            <Link to={`/orders/${order.id}`} className="dashboard-link">
              {order.listingSnapshot.title}
            </Link>
            <p>
              {order.quantity} × {formatMoney(order.unitPrice)} ={' '}
              {formatMoney(order.totalPrice)}
            </p>
            <p>Pickup: {formatDate(order.listingSnapshot.startAt)}</p>

            {order.expired && (
              <p className="order-warning">The pickup window has ended.</p>
            )}

            {order.overdue && (
              <p className="order-warning">Not collected in time.</p>
            )}
          </div>

          <StatusBadge status={order.status} />
        </li>
      ))}
    </ul>
  );
}
export default DashboardOrderList;
