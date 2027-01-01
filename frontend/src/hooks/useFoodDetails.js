import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

export function useFoodDetails(id, userId) {
    const [food, setFood] = useState(null);
    const [provider, setProvider] = useState(null);
    const [windows, setWindows] = useState([]);
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();
        const options = { signal: controller.signal };

        async function loadDetails() {
            setLoading(true);
            setError('');
            setFood(null);
            setProvider(null);
            setWindows([]);
            setReviews([]);

            try {
                const foodResult = await apiRequest(
                    `/listings/${id}`,
                    userId,
                    options
                );

                const listing = foodResult.data;

                const [providerResult, availabilityResult] =
                    await Promise.all([
                        apiRequest(
                            `/users/${listing.providerId}`,
                            userId,
                            options
                        ),
                        apiRequest(
                            `/listings/${id}/availability`,
                            userId,
                            options
                        )
                    ]);

                let allReviews = [];
                let page = 1;
                let hasNextPage = true;

                while (hasNextPage) {
                    const params = new URLSearchParams({
                        listingId: id,
                        page: String(page),
                        limit: '100'
                    });

                    const result = await apiRequest(
                        `/reviews?${params}`,
                        userId,
                        options
                    );

                    allReviews = [...allReviews, ...result.data];
                    hasNextPage = result.pagination.hasNextPage;
                    page++;
                }

                if (!controller.signal.aborted) {
                    setFood(listing);
                    setProvider(providerResult.data);
                    setWindows(availabilityResult.data);
                    setReviews(allReviews);
                }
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

        loadDetails();

        return () => controller.abort();
    }, [id, userId]);

    async function refreshAvailability() {
        try {
            const [listing, availability] = await Promise.all([
                apiRequest(`/listings/${id}`, userId),
                apiRequest(`/listings/${id}/availability`, userId)
            ]);

            setFood(current => current?.id === id ? listing.data : current);
            setWindows(current =>
                current[0]?.listingId === id ? availability.data : current
            );
        } catch {
        }
    }

    return {
        refreshAvailability,
        food,
        provider,
        windows,
        reviews,
        loading,
        error
    };
}
