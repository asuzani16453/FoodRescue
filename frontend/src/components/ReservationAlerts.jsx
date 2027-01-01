import { Link } from 'react-router-dom';
import { sumQuantity } from '../utils/availabilityHelpers';

function ReservationAlerts({ pickupWindow, reservations }) {
  const available = pickupWindow.availableQuantity;
  const requested = sumQuantity(reservations, ['pending']);
  const tooLarge = reservations.filter(
    row => row.status === 'pending' && !row.expired && row.quantity > available
  );
  const expired = reservations.filter(row => row.expired);
  const overdue = reservations.filter(row => row.overdue);

  return (
    <div className="reservation-alerts">
      {requested > available && (
        <p role="alert">
          Pending requests ask for {requested} packages. Available now: {available}.
          Not all of them can be confirmed.
        </p>
      )}
      <AlertList title="Too large to confirm" rows={tooLarge} />
      <AlertList title="Expired requests" rows={expired} />
      <AlertList title="Overdue pickups" rows={overdue} />
    </div>
  );
}

function AlertList({ title, rows }) {
  if (rows.length === 0) return null;

  return (
    <>
      <h2>{title}</h2>
      <ul>
        {rows.map(row => (
          <li key={row.id}>
            <Link to={`/orders/${row.id}`}>
              {row.quantity} package(s), view reservation
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

export default ReservationAlerts;
