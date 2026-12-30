
import { Link } from 'react-router-dom';

function FoodCard({ food }) {
  const originalPrice = food.attributes?.originalPrice;

  const discount = originalPrice > food.price
    ? Math.round((1 - food.price / originalPrice) * 100)
    : 0;

  const image = food.images?.[0];

  return (
    <article className="food-card">
      {image && (
        <img
          className="food-image"
          src={`http://127.0.0.1:3001${image}`}
          alt={food.title}
        />
      )}

      <div className="food-card-content">
        <h2>{food.title}</h2>
        <p>{food.description}</p>

        <div className="food-prices">
          <strong>
            {(food.price / 100).toFixed(2)} AZN
          </strong>

          {discount > 0 && (
            <>
              <del>
                {(originalPrice / 100).toFixed(2)} AZN
              </del>

              <span className="food-discount">
                -{discount}%
              </span>
            </>
          )}
        </div>

        <p>
          Pickup: {food.attributes?.pickupLocation
            || 'Not specified'}
        </p>

        <p>
          Dietary tags: {food.attributes?.dietaryTags?.join(', ')
            || 'None listed'}
        </p>

        <p>
          Allergens: {food.attributes?.allergens?.join(', ')
            || 'None listed'}
        </p>

        <p>Available packages: {food.availableQuantity}</p>

        <span className={`food-status ${
          food.requestable ? 'available' : 'unavailable'
        }`}>
          {food.expired
            ? 'Expired'
            : food.requestable
              ? 'Available'
              : 'Unavailable'}
        </span>

        <Link
          to={`/listings/${food.id}`}
          className="food-details-button"
        >
          View details
        </Link>
      </div>
    </article>
  );
}

export default FoodCard;
