import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

export function useAvailability(listingId, userId) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    async function loadReservations() {
      const rows = [];
      let page = 1;
      let hasNextPage = true;

      while (hasNextPage) {
        const params = new URLSearchParams({
          role: 'provider',
          listingId,
          page: String(page),
          limit: '100'
        });
        const result = await apiRequest(`/transactions?${params}`, userId, options);
        rows.push(...result.data);
        hasNextPage = result.pagination.hasNextPage;
        page++;
      }

      return rows;
    }

    async function load() {
      setError('');

      try {
        const [listing, windows, reservations] = await Promise.all([
          apiRequest(`/listings/${listingId}`, userId, options),
          apiRequest(`/listings/${listingId}/availability`, userId, options),
          loadReservations()
        ]);

        if (!controller.signal.aborted) {
          setData({
            listing: listing.data,
            pickupWindow: windows.data[0] ?? null,
            reservations
          });
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      }
    }

    load();

    return () => controller.abort();
  }, [listingId, userId, reloadKey]);

  function reload() {
    setReloadKey(key => key + 1);
  }

  return { data, error, reload };
}
