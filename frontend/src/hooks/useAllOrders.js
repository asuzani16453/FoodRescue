import {useEffect, useState} from 'react';
import {apiRequest} from '../utils/api';

export function useAllOrders(userId) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => { 
    const controller = new AbortController();

    async function loadAllOrders() {
      setLoading(true);
      setError('');

      try {
        let allOrders = [];
        let page = 1;
        let hasNextPage = true;

        while (hasNextPage) {
          const result = await apiRequest(
            `/transactions?role=all&limit=100&page=${page}`,
            userId,
            {signal: controller.signal}
          );

          allOrders = [...allOrders, ...result.data];
          hasNextPage = result.pagination.hasNextPage;
          page = page + 1;
        }

        if (!controller.signal.aborted) {
          setOrders(allOrders);
        }
      } catch {
        if (!controller.signal.aborted) {
          setError('Could not load the dashboard.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }
    loadAllOrders();

    return () => controller.abort();
  }, [userId]);

  return {orders, loading, error};
}
