import { useEffect, useState } from 'react';
import { apiRequest } from '../utils/api';

export function useOrders(userId, role, status, page) {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadOrders() {
      setLoading(true);
      setError('');

      const params = new URLSearchParams();
      params.set('role', role);
      params.set('page', page);
      params.set('limit', 10);

      if (status) {
        params.set('status', status);
      }

      try {
        const result = await apiRequest(
          `/transactions?${params.toString()}`,
          userId,
          { signal: controller.signal }
        );

        if (!controller.signal.aborted) {
          setOrders(result.data);
          setPagination(result.pagination);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('Could not load orders.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadOrders();

    return () => controller.abort();
  }, [userId, role, status, page]);

  return { orders, pagination, loading, error };
}
