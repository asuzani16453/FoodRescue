import { Link, useParams } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useAvailability } from '../hooks/useAvailability';
import WindowOverview from '../components/WindowOverview';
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

  return (
    <section className="page">
      <Link to="/my-listings">← Back to My Listings</Link>
      <h1>Pickup window: {listing.title}</h1>
      <p>All times are in Baku time.</p>

      {pickupWindow ? (
        <WindowOverview
          pickupWindow={pickupWindow}
          reservations={reservations}
        />
      ) : (
        <p>No pickup window yet, so customers cannot reserve this package.</p>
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
