import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

export function useProviderListings(userId, status, page) {
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadListings() {
      setLoading(true);
      setError('');

      const params = new URLSearchParams({
        providerId: userId,
        status,
        page: String(page),
        limit: '9'
      });

      try {
        const result = await apiRequest(`/listings?${params}`, userId, {
          signal: controller.signal
        });

        if (!controller.signal.aborted) {
          setListings(result.data);
          setPagination(result.pagination);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('Could not load your listings.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadListings();

    return () => controller.abort();
  }, [userId, status, page, reloadKey]);

  function reload() {
    setReloadKey(key => key + 1);
  }

  return { listings, pagination, loading, error, reload };
}
