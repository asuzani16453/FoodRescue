import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

export function useListingFormData(listingId, userId) {
  const [categories, setCategories] = useState([]);
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    async function loadData() {
      setLoading(true);
      setError('');

      try {
        const [categoryResult, listingResult] = await Promise.all([
          apiRequest('/categories', userId, options),
          listingId
            ? apiRequest(`/listings/${listingId}`, userId, options)
            : null
        ]);

        if (!controller.signal.aborted) {
          setCategories(categoryResult.data);
          setListing(listingResult?.data ?? null);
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

    loadData();

    return () => controller.abort();
  }, [listingId, userId]);

  return { categories, listing, loading, error };
}
