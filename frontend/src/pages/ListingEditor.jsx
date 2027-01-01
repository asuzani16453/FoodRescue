import { useNavigate, useParams, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useListingFormData } from '../hooks/useListingFormData';
import ListingForm from '../components/ListingForm';
import { apiRequest } from '../utils/api';
import './Listings.css';

function ListingEditor() {
  const { id } = useParams();
  const { activeUser, loading, error } = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }

  if (error) {
    return <section className="page">Error: {error}</section>;
  }

  if (!activeUser?.roles.includes('provider')) {
    return <Message text="Select a business account to manage food packages." />;
  }

  return (
    <Editor key={`${activeUser.id}-${id}`} id={id} userId={activeUser.id} />
  );
}

function Editor({ id, userId }) {
  const navigate = useNavigate();
  const { categories, listing, loading, error } = useListingFormData(id, userId);

  if (loading) {
    return <section className="page">Loading form...</section>;
  }

  if (error) {
    return <Message text={error} />;
  }

  if (listing && listing.providerId !== userId) {
    return <Message text="You can only edit your own listings." />;
  }

  if (listing?.status === 'archived') {
    return <Message text="Archived listings cannot be edited." />;
  }

  async function saveListing(body) {
    const result = await apiRequest(id ? `/listings/${id}` : '/listings', userId, {
      method: id ? 'PATCH' : 'POST',
      body: JSON.stringify(body)
    });

    navigate('/my-listings', {
      state: {
        message: id ? 'Listing updated.' : 'Listing created.',
        status: result.data.status
      }
    });
  }

  return (
    <section className="page">
      <h1>{id ? 'Edit listing' : 'New listing'}</h1>
      <ListingForm
        listing={listing}
        categories={categories}
        onSubmit={saveListing}
      />
    </section>
  );
}

function Message({ text }) {
  return (
    <section className="page">
      <p role="alert">{text}</p>
      <Link to="/my-listings">Back to My Listings</Link>
    </section>
  );
}

export default ListingEditor;
