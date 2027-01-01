import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useAvailability } from '../hooks/useAvailability';
import WindowOverview from '../components/WindowOverview';
import PickupWindowForm from '../components/PickupWindowForm';
import ReservationAlerts from '../components/ReservationAlerts';
import { apiRequest } from '../utils/api';
import './Availability.css';

function PickupWindow() {
  const { id } = useParams();
  const { activeUser, loading } = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }

  if (!activeUser?.roles.includes('provider')) {
    return <Message text="Select a business account to manage pickup windows." />;
  }

  return (
    <WindowManager
      key={`${activeUser.id}-${id}`}
      id={id}
      userId={activeUser.id}
    />
  );
}

function WindowManager({ id, userId }) {
  const { data, error, reload } = useAvailability(id, userId);
  const [message, setMessage] = useState('');

  if (error) {
    return <Message text={error} onRetry={reload} />;
  }

  if (!data) {
    return <section className="page">Loading pickup window...</section>;
  }

  const { listing, pickupWindow, reservations } = data;

  if (listing.providerId !== userId) {
    return <Message text="You can only manage your own listings." />;
  }

  const locked =
    pickupWindow?.expired ||
    reservations.some(row =>
      ['pending', 'confirmed', 'in_progress', 'completed'].includes(row.status)
    );

  async function saveWindow(changes, successMessage) {
    setMessage('');

    try {
      if (pickupWindow) {
        await apiRequest(`/availability/${pickupWindow.id}`, userId, {
          method: 'PATCH',
          body: JSON.stringify(changes)
        });
      } else {
        await apiRequest(`/listings/${id}/availability`, userId, {
          method: 'POST',
          body: JSON.stringify({ ...changes, capacity: listing.quantity })
        });
      }
      setMessage(successMessage);
    } finally {
      reload();
    }
  }

  return (
    <section className="page">
      <Link to="/my-listings">← Back to My Listings</Link>
      <h1>Pickup window: {listing.title}</h1>
      <p>All times are in Baku time.</p>

      {message && (
        <p className="success-message" role="status">{message}</p>
      )}

      {pickupWindow ? (
        <>
          <WindowOverview
            pickupWindow={pickupWindow}
            reservations={reservations}
          />
          <ReservationAlerts
            pickupWindow={pickupWindow}
            reservations={reservations}
          />
        </>
      ) : (
        <p>No pickup window yet, so customers cannot reserve this package.</p>
      )}

      {listing.status === 'archived' || locked ? (
        <p>
          {listing.status === 'archived'
            ? 'Archived listings cannot be changed.'
            : 'This window is locked because it has expired or has reservations.'}
        </p>
      ) : (
        <PickupWindowForm pickupWindow={pickupWindow} onSave={saveWindow} />
      )}
    </section>
  );
}

function Message({ text, onRetry }) {
  return (
    <section className="page">
      <p role="alert">{text}</p>
      {onRetry && (
        <button type="button" className="secondary-button" onClick={onRetry}>
          Try again
        </button>
      )}
      <Link to="/my-listings">Back to My Listings</Link>
    </section>
  );
}

export default PickupWindow;
