import { useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from './FormField';
import ReservationSummary from './ReservationSummary';
import { useCreateReservation } from '../hooks/useCreateReservation';
import { formatDate, formatMoney } from '../utils/orderHelpers';
import { calculateEstimate, validateQuantity } from '../utils/reservationHelpers';
import './Reservation.css';

function ReservationForm({ food, windows, userId, onFailure }) {
  const [values, setValues] = useState({
    availabilityId: windows[0].id,
    quantity: '1',
    note: ''
  });
  const [reviewing, setReviewing] = useState(false);
  const { reservation, saving, error, createReservation, clearError } =
    useCreateReservation(userId, onFailure);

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

  function goBack() {
    clearError();
    setReviewing(false);
  }

  function confirmReservation() {
    createReservation({
      listingId: food.id,
      availabilityId: selectedWindow.id,
      quantity: Number(values.quantity),
      consumerNote: values.note.trim() || null
    });
  }

  if (reservation) {
    return (
      <div className="success-message" role="status">
        <p>
          Reservation sent. It is pending until the business confirms it.
          Total: {formatMoney(reservation.totalPrice)}.
        </p>
        <Link to={`/orders/${reservation.id}`}>View reservation</Link>
      </div>
    );
  }

  if (reviewing) {
    return (
      <ReservationSummary
        food={food}
        window={selectedWindow}
        quantity={Number(values.quantity)}
        note={values.note.trim()}
        saving={saving}
        error={error}
        onBack={goBack}
        onConfirm={confirmReservation}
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
