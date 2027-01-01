import { formatDate, formatMoney } from '../utils/orderHelpers';
import { calculateEstimate } from '../utils/reservationHelpers';

function ReservationSummary({ food, window, quantity, note, onBack }) {
  const estimate = calculateEstimate(food, quantity);

  return (
    <div className="profile-form reservation-summary">
      <h3>Check your reservation</h3>

      <dl>
        <dt>Package</dt>
        <dd>{food.title}</dd>
        <dt>Pickup window</dt>
        <dd>{formatDate(window.startAt)} – {formatDate(window.endAt)}</dd>
        <dt>Pickup location</dt>
        <dd>{food.attributes.pickupLocation}</dd>
        <dt>Packages</dt>
        <dd>{quantity} × {formatMoney(food.price)}</dd>
        <dt>Estimated total</dt>
        <dd>{formatMoney(estimate.total)}</dd>
        <dt>You save</dt>
        <dd>{formatMoney(estimate.savings)}</dd>
        <dt>Note</dt>
        <dd>{note || 'No note'}</dd>
      </dl>

      <div className="form-actions">
        <button type="button" className="secondary-button" onClick={onBack}>
          Back
        </button>
      </div>
    </div>
  );
}

export default ReservationSummary;
