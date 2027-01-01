import {useState} from 'react';
const MAX_COMMENT_LENGTH = 500;

function ReviewForm({review, saving, onSave, onCancel}) {
  const [rating, setRating] = useState(review ? review.rating : 0);
  const [comment, setComment] = useState(review?.comment || '');
  const [formError, setFormError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (rating === 0) {
      setFormError('Please choose a rating from 1 to 5.');
      return;
    }
    if (comment.length > MAX_COMMENT_LENGTH) {
      setFormError(`The comment can have up to ${MAX_COMMENT_LENGTH} characters.`);
      return;
    }
    setFormError('');
    onSave(rating, comment.trim());
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <fieldset>
        <legend>Rating</legend>

        {[1, 2, 3, 4, 5].map(star => (<label key={star} className="review-star-option">
            <input type="radio" name="rating" value={star} checked={rating === star}
              onChange={() => setRating(star)}/>{star} ★ </label>
        ))}
      </fieldset>

      <label htmlFor="review-comment">Comment (optional)</label>
      <textarea id="review-comment" rows="4" value={comment} 
         onChange={event => setComment(event.target.value)}/>
      <p>{comment.length} / {MAX_COMMENT_LENGTH}</p>

      {formError && <p className="order-warning" role="alert">{formError}</p>}

      <div className="order-buttons">
        <button type="submit" className="primary-button" disabled={saving}>
          {saving ? 'Saving...' : 'Save review'}
        </button>

        {review && (<button type="button" className="secondary-button"
            disabled={saving}
            onClick={onCancel}>Cancel</button>)}
      </div>
    </form>
  );
}
export default ReviewForm;
