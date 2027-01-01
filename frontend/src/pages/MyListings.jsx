import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useProviderListings } from '../hooks/useProviderListings';
import ProviderListingCard from '../components/ProviderListingCard';
import Pagination from '../components/Pagination';
import { apiRequest } from '../utils/api';
import { getListingErrorMessage } from '../utils/listingHelpers';
import './Listings.css';

const TABS = [
  { status: 'active', label: 'Active' },
  { status: 'inactive', label: 'Inactive' },
  { status: 'archived', label: 'Archived' }
];

function MyListings() {
  const { activeUser, loading, error } = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }

  if (error) {
    return <section className="page">Error: {error}</section>;
  }

  if (!activeUser?.roles.includes('provider')) {
    return (
      <section className="page">
        <h1>My Listings</h1>
        <p>Select a business account to manage food packages.</p>
      </section>
    );
  }

  return <ListingList key={activeUser.id} userId={activeUser.id} />;
}

function ListingList({ userId }) {
  const { state } = useLocation();
  const [status, setStatus] = useState(state?.status ?? 'active');
  const [message, setMessage] = useState(state?.message ?? '');
  const [page, setPage] = useState(1);
  const { listings, pagination, loading, error, reload } =
    useProviderListings(userId, status, page);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState('');

  function changeStatus(newStatus) {
    setStatus(newStatus);
    setPage(1);
    setMessage('');
    setActionError('');
  }

  async function runAction(listing, options, successMessage) {
    setBusy(true);
    setMessage('');
    setActionError('');

    try {
      await apiRequest(`/listings/${listing.id}`, userId, options);
      setMessage(successMessage);

      if (listings.length === 1 && page > 1) {
        setPage(page - 1);
      } else {
        reload();
      }
    } catch (err) {
      setActionError(getListingErrorMessage(err));
      reload();
    } finally {
      setBusy(false);
    }
  }

  function changeListingStatus(listing, newStatus) {
    runAction(
      listing,
      { method: 'PATCH', body: JSON.stringify({ status: newStatus }) },
      `"${listing.title}" is now ${newStatus}.`
    );
  }

  function archiveListing(listing) {
    if (!window.confirm(`Archive "${listing.title}"? This cannot be undone.`)) {
      return;
    }

    runAction(listing, { method: 'DELETE' }, `"${listing.title}" was archived.`);
  }

  return (
    <section className="page">
      <h1>My Listings</h1>

      <Link to="/my-listings/new" className="secondary-button new-listing">
        + New listing
      </Link>

      {message && (
        <p className="success-message" role="status">{message}</p>
      )}

      {actionError && (
        <p className="action-error" role="alert">{actionError}</p>
      )}

      <div className="listing-tabs">
        {TABS.map(tab => (
          <button
            key={tab.status}
            type="button"
            className={status === tab.status ? 'primary-button' : 'secondary-button'}
            aria-pressed={status === tab.status}
            onClick={() => changeStatus(tab.status)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading && <p>Loading listings...</p>}

      {error && (
        <div role="alert">
          <p>{error}</p>
          <button type="button" className="secondary-button" onClick={reload}>
            Try again
          </button>
        </div>
      )}

      {!loading && !error && listings.length === 0 && (
        <p>You have no {status} listings.</p>
      )}

      {!loading && !error && listings.length > 0 && (
        <>
          <div className="food-grid">
            {listings.map(listing => (
              <ProviderListingCard
                key={listing.id}
                listing={listing}
                busy={busy}
                onStatusChange={changeListingStatus}
                onArchive={archiveListing}
              />
            ))}
          </div>
          <Pagination pagination={pagination} onPageChange={setPage} />
        </>
      )}
    </section>
  );
}

export default MyListings;
