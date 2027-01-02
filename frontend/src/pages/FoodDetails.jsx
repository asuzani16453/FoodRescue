import { getWindowState } from '../utils/availabilityHelpers';
import { SERVER_URL } from '../utils/api';
import { isCustomer } from '../utils/roles';
import { useParams, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useFoodDetails } from '../hooks/useFoodDetails';
import FavoriteButton from '../components/FavoriteButton';
import RatingDistribution from '../components/RatingDistribution';
import ReservationForm from '../components/ReservationForm';
import { getOpenWindows } from '../utils/reservationHelpers';

function formatDate(value) {
    return new Date(value).toLocaleString('en-GB', {
        timeZone: 'Asia/Baku',
        dateStyle: 'medium',
        timeStyle: 'short'
    });
}

function FoodDetails() {
    const { id } = useParams();
    const { activeUser, activeUserId, users } = useUser();

    const {
        food,
        provider,
        windows,
        reviews,
        loading,
        error,
        refreshAvailability
    } = useFoodDetails(id, activeUserId);

    if (loading) {
        return <p>Loading food details...</p>;
    }

    if (error || !food) {
        return (
            <section className="food-details-page">
                <h1>Food package unavailable</h1>
                <p>{error || 'Food package not found.'}</p>
                <Link to="/explore">Back to Explore</Link>
            </section>
        );
    }

    const originalPrice = food.attributes?.originalPrice;

    const savings = originalPrice > food.price
        ? originalPrice - food.price
        : 0;

    const discount = savings > 0
        ? Math.round((savings / originalPrice) * 100)
        : 0;

    const averageRating = reviews.length > 0
        ? reviews.reduce(
            (sum, review) => sum + review.rating,
            0
        ) / reviews.length
        : null;

    const availableWindows = getOpenWindows(windows);

    let reservationMessage = '';

    if (food.status === 'archived') {
        reservationMessage = 'This package has been archived.';
    } else if (food.expired) {
        reservationMessage = 'The pickup window has expired.';
    } else if (food.status !== 'active') {
        reservationMessage = 'This package is not active.';
    } else if (!activeUser) {
        reservationMessage = 'Please select a user first.';
    } else if (activeUserId === food.providerId) {
        reservationMessage = 'You cannot reserve your own package.';
    } else if (!isCustomer(activeUser)) {
        reservationMessage = 'Only customer accounts can reserve food packages.';
    } else if (
        !food.requestable ||
        food.availableQuantity <= 0 ||
        availableWindows.length === 0
    ) {
        reservationMessage = 'No packages are currently available.';
    }

    const canReserve = reservationMessage === '';

    return (
        <section className="food-details-page">
            <Link to="/explore" className="back-link">
                ← Back to Explore
            </Link>

            <div className="food-details-heading">
                <h1>{food.title}</h1>
                <FavoriteButton listingId={food.id} />
            </div>

            <div className="food-details-grid">
                <div className="food-details-image">
                    {food.images?.[0] && (
                        <img
                            src={`${SERVER_URL}${food.images[0]}`}
                            alt={food.title}
                        />
                    )}
                </div>

                <div className="food-details-info">
                    <span className={`food-status ${food.requestable ? 'available' : 'unavailable'
                        }`}>
                        {food.status === 'archived'
                            ? 'Archived'
                            : food.expired
                                ? 'Expired'
                                : food.status === 'active' && food.availableQuantity === 0 && windows.some(window => getWindowState(window) === 'Sold out')
                                    ? 'Sold out'
                                    : food.requestable
                                        ? 'Available'
                                        : 'Unavailable'}
                    </span>

                    <h2>About this package</h2>
                    <p>{food.description}</p>

                    <div className="food-prices">
                        <strong>
                            {(food.price / 100).toFixed(2)} AZN
                        </strong>

                        {savings > 0 && (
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

                    {savings > 0 && (
                        <p className="savings-text">
                            Save {(savings / 100).toFixed(2)} AZN
                            per package
                        </p>
                    )}

                    <p>
                        <strong>Available packages:</strong>{' '}
                        {food.availableQuantity}
                    </p>

                    <p>
                        <strong>Pickup location:</strong>{' '}
                        {food.attributes?.pickupLocation
                            || 'Not specified'}
                    </p>

                    <p>
                        <strong>Dietary tags:</strong>{' '}
                        {food.attributes?.dietaryTags?.join(', ')
                            || 'None listed'}
                    </p>

                    <p>
                        <strong>Allergens:</strong>{' '}
                        {food.attributes?.allergens?.join(', ')
                            || 'None listed'}
                    </p>

                    <small>
                        Please confirm allergen information
                        with the provider.
                    </small>
                </div>
            </div>

            {provider && (
                <div className="food-provider-card">
                    <h2>About the provider</h2>

                    <h3>
                        {provider.attributes?.businessName
                            || provider.name}
                    </h3>

                    <p>
                        {provider.attributes?.businessAddress
                            || provider.location
                            || 'Location not specified'}
                    </p>

                    <p>{provider.bio}</p>

                    <Link
                        to={`/users/${provider.id}`}
                        className="secondary-button"
                    >
                        View provider profile
                    </Link>
                </div>
            )}

            <section className="food-section">
                <h2>Pickup windows</h2>
                <p>All times are displayed in Baku time.</p>

                {windows.length === 0 ? (
                    <p>No pickup windows available.</p>
                ) : (
                    <div className="pickup-window-list">
                        {windows.map(window => (
                            <article
                                key={window.id}
                                className="pickup-window-card"
                            >
                                <p>
                                    <strong>From:</strong>{' '}
                                    {formatDate(window.startAt)}
                                </p>

                                <p>
                                    <strong>Until:</strong>{' '}
                                    {formatDate(window.endAt)}
                                </p>

                                <p>
                                    Available packages: {window.availableQuantity}
                                </p>

                                <span className={`food-status ${window.requestable
                                    ? 'available'
                                    : 'unavailable'
                                    }`}>
                                    {getWindowState(window) === 'Sold out'
                                        ? 'Sold out'
                                        : window.expired
                                            ? 'Expired'
                                            : window.requestable
                                                ? 'Available'
                                                : 'Unavailable'}
                                </span>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            <section className="food-section">
                <h2>Reservation</h2>

                {canReserve ? (
                    <ReservationForm
                        key={`${activeUserId}-${food.id}`}
                        food={food}
                        windows={availableWindows}
                        userId={activeUserId}
                        onFailure={refreshAvailability}
                    />
                ) : (
                    <div className="reservation-unavailable">
                        {reservationMessage}
                    </div>
                )}
            </section>

            <section className="food-section">
                <h2>Customer reviews</h2>

                {reviews.length === 0 ? (
                    <p>No reviews yet.</p>
                ) : (
                    <>
                        <div className="rating-summary">
                            <strong>
                                ★ {averageRating.toFixed(1)} / 5
                            </strong>

                            <span>
                                {reviews.length}{' '}
                                {reviews.length === 1 ? 'review' : 'reviews'}
                            </span>
                        </div>
                        <RatingDistribution reviews={reviews} />
                        {reviews.map(review => {
                            const author = users.find(
                                user => user.id === review.authorId
                            );

                            return (
                                <article
                                    key={review.id}
                                    className="food-review-card"
                                >
                                    <div className="review-header">
                                        <strong>
                                            {author?.name || 'Customer'}
                                        </strong>

                                        <span className="review-stars">
                                            {'★'.repeat(review.rating)}
                                            {'☆'.repeat(5 - review.rating)}
                                        </span>
                                    </div>

                                    <small>
                                        {formatDate(review.createdAt)}
                                    </small>

                                    <p>
                                        {review.comment || 'No comment provided.'}
                                    </p>
                                </article>
                            );
                        })}
                    </>
                )}
            </section>
        </section>
    );
}

export default FoodDetails;
