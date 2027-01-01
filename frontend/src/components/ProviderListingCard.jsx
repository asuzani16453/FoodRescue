import { Link } from 'react-router-dom';
import { formatMoney } from '../utils/orderHelpers';

function ProviderListingCard({ listing, busy, onStatusChange, onArchive }) {
  const isActive = listing.status === 'active';

  return (
    <article className="food-card">
      <div className="food-card-content">
        <h2>{listing.title}</h2>
        <p>{listing.description}</p>

        <div className="food-prices">
          <strong>{formatMoney(listing.price)}</strong>
          <del>{formatMoney(listing.attributes.originalPrice)}</del>
        </div>

        <p>Batch quantity: {listing.quantity}</p>
        <p>Available packages: {listing.availableQuantity}</p>

        <span className={`listing-state ${listing.status}`}>
          {listing.status}
        </span>
        {listing.expired && (
          <span className="listing-state expired">Pickup expired</span>
        )}

        <div className="listing-actions">
          <Link to={`/listings/${listing.id}`} className="secondary-button">
            View
          </Link>
          {listing.status !== 'archived' && (
            <Link
              to={`/my-listings/${listing.id}/edit`}
              className="secondary-button"
            >
              Edit
            </Link>
          )}
          {listing.status !== 'archived' && (
            <Link
              to={`/my-listings/${listing.id}/availability`}
              className="secondary-button"
            >
              Pickup window
            </Link>
          )}
          {listing.status !== 'archived' && (
            <>
              <button
                type="button"
                className="secondary-button"
                disabled={busy}
                onClick={() => onStatusChange(listing, isActive ? 'inactive' : 'active')}
              >
                {isActive ? 'Deactivate' : 'Activate'}
              </button>
              <button
                type="button"
                className="secondary-button danger"
                disabled={busy}
                onClick={() => onArchive(listing)}
              >
                Archive
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export default ProviderListingCard;
