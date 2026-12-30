
import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';

function FoodDetails() {
    const { id } = useParams();

    const [food, setFood] = useState(null);
    const [provider, setProvider] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function loadFood() {
            setLoading(true);
            setError('');
            setFood(null);
            setProvider(null);

            try {
                const result = await apiRequest(
                    `/listings/${id}`,
                    null,
                    { signal: controller.signal }
                );

                setFood(result.data);

                const providerResult = await apiRequest(
                    `/users/${result.data.providerId}`,
                    null,
                    { signal: controller.signal }
                );

                setProvider(providerResult.data);
            } catch (err) {
                if (!controller.signal.aborted) {
                    setError(err.message);
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        loadFood();

        return () => controller.abort();
    }, [id]);

    if (loading) {
        return <p>Loading food details...</p>;
    }

    if (error || !food) {
        return (
            <section>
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

    return (
        <section className="food-details-page">
            <Link to="/explore" className="back-link">
                ← Back to Explore
            </Link>

            <h1>{food.title}</h1>

            <div className="food-details-grid">
                <div className="food-details-image">
                    {food.images?.[0] && (
                        <img
                            src={`http://127.0.0.1:3001${food.images[0]}`}
                            alt={food.title}
                        />
                    )}
                </div>

                <div className="food-details-info">
                    <span className={`food-status ${food.requestable ? 'available' : 'unavailable'
                        }`}>
                        {food.expired
                            ? 'Expired'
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
                        {food.attributes?.pickupLocation || 'Not specified'}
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
                        Please confirm allergen information with the provider.
                    </small>
                </div>
            </div>

            {provider && (
                <div className="food-provider-card">
                    <h2>About the provider</h2>

                    <h3>
                        {provider.attributes?.businessName || provider.name}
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
        </section>
    );
}

export default FoodDetails;
