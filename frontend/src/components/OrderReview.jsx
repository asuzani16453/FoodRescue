import {useState} from 'react';
import {Link} from 'react-router-dom';
import {apiRequest} from '../utils/api';
import {formatDate} from '../utils/orderHelpers';
import {useOrderReview} from '../hooks/useOrderReview';
import ReviewForm from './ReviewForm';
import './Reviews.css';

function OrderReview({ order, userId }) {
  const {review, setReview, loading, error} = useOrderReview(order.id, userId);

  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [success, setSuccess] = useState('');

  const isCustomer = order.consumerId === userId;

  async function saveReview(rating, comment) {
    setSaving(true);
    setSaveError('');
    setSuccess('');

    try {
      let result;

      if (review) {
        //there is already a review,we update it.
        result = await apiRequest(`/reviews/${review.id}`, userId, {
          method: 'PATCH',
          body: JSON.stringify({ rating, comment })
        });
      } else {
        //there is no review yet, we create it
        result = await apiRequest('/reviews', userId, {
          method: 'POST',
          body: JSON.stringify({ transactionId: order.id, rating, comment })
        });
      }

      setReview(result.data);
      setEditing(false);
      setSuccess('Your review was saved.');
    } catch (error) {
      if (error.code === 'DUPLICATE_REVIEW') {
        setSaveError('You already reviewed this order. Refresh the page to see it.');
      } else {
        setSaveError(error.message);
      }
    } finally {
      setSaving(false);
    }
  }
  function startEditing() {
    setEditing(true);
    setSuccess('');
  }
  function cancelEditing() {
    setEditing(false);
    setSaveError('');
  }
  const showForm = isCustomer && (!review || editing);

  return (
    <article className="order-card">
      <h2>Review</h2>

      {loading && <p>Loading review...</p>}
      {error && <p className="order-warning" role="alert">{error}</p>}
      {success && <p className="success-message" role="status">{success}</p>}
      {saveError && <p className="order-warning" role="alert">{saveError}</p>}

      {!loading && !error && showForm && (<ReviewForm review={review} saving={saving}
          onSave={saveReview}
          onCancel={cancelEditing}/>
      )}

      {!loading && !error && !showForm && review && (
        <div>
          <p className="order-review-stars">
            {'★'.repeat(review.rating)}
            {'☆'.repeat(5 - review.rating)}
          </p>
          <p>{review.comment || 'No comment provided.'}</p>
          <p>Written: {formatDate(review.createdAt)}</p>

          {isCustomer && (
            <div className="order-buttons">
              <button type="button" className="secondary-button" onClick={startEditing}>
                Edit review
              </button>
            </div>
          )}
        </div>
      )}

      {!loading && !error && !showForm && !review && (<p>The customer has not written a review yet.</p>
      )}

      <p>
        <Link to={`/listings/${order.listingId}`}>
          See all reviews for this package
        </Link>
      </p>
    </article>
  );
}
export default OrderReview;
