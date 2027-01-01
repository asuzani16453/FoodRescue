import { useState } from 'react';
import FormField from './FormField';
import ReservationSummary from './ReservationSummary';
import { formatDate, formatMoney } from '../utils/orderHelpers';
import { calculateEstimate, validateQuantity } from '../utils/reservationHelpers';
import './Reservation.css';

function ReservationForm({ food, windows }) {
  const [values, setValues] = useState({
    availabilityId: windows[0].id,
    quantity: '1',
    note: ''
  });
  const [reviewing, setReviewing] = useState(false);

  const selectedWindow =
    windows.find(window => window.id === values.availabilityId) ?? windows[0];
  const quantityError = validateQuantity(values.quantity, selectedWindow);
  const estimate = quantityError
    ? null
    : calculateEstimate(food, Number(values.quantity));

  function handleChange(event) {
    const { name, value } = event.target;
    setValues(previous => ({ ...previous, [name]: value }));
  }

  function handleReview(event) {
    event.preventDefault();

    if (!quantityError) {
      setReviewing(true);
    }
  }

  if (reviewing) {
    return (
      <ReservationSummary
        food={food}
        window={selectedWindow}
        quantity={Number(values.quantity)}
        note={values.note.trim()}
        onBack={() => setReviewing(false)}
      />
    );
  }

  return (
    <form className="profile-form" noValidate onSubmit={handleReview}>
      <FormField label="Pickup window">
        <select
          name="availabilityId"
          value={selectedWindow.id}
          onChange={handleChange}
        >
          {windows.map(window => (
            <option key={window.id} value={window.id}>
              {formatDate(window.startAt)} – {formatDate(window.endAt)}
              {` (${window.availableQuantity} left)`}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Number of packages" error={quantityError}>
        <input
          name="quantity"
          type="number"
          min="1"
          max={selectedWindow.availableQuantity}
          step="1"
          value={values.quantity}
          onChange={handleChange}
        />
      </FormField>

      <FormField label="Note for the business (optional)">
        <textarea
          name="note"
          rows={3}
          maxLength={2000}
          value={values.note}
          onChange={handleChange}
        />
      </FormField>

      {estimate && (
        <div className="reservation-estimate" aria-live="polite">
          <p>
            Estimated total: <strong>{formatMoney(estimate.total)}</strong>
          </p>
          <p>You save: {formatMoney(estimate.savings)}</p>
        </div>
      )}

      <div className="form-actions">
        <button
          type="submit"
          className="secondary-button"
          disabled={Boolean(quantityError)}
        >
          Review reservation
        </button>
      </div>
    </form>
  );
}

export default ReservationForm;
