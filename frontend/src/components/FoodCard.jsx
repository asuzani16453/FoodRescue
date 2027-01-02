import { Link } from 'react-router-dom';
import FavoriteButton from './FavoriteButton';
import { SERVER_URL } from '../utils/api';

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
                    src={`${SERVER_URL}${image}`}
                    alt={food.title}
                />
            )}

            <div className="food-card-content">
                <div className="food-card-heading">
                    <h2>{food.title}</h2>
                    <FavoriteButton listingId={food.id} />
                </div>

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

                <span className={`food-status ${food.requestable ? 'available' : 'unavailable'}`}>
                    {food.status === 'archived'
                        ? 'Archived'
                        : food.expired
                            ? 'Expired'
                            : food.status === 'active' && food.availableQuantity === 0
                                ? 'Sold out'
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