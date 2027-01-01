import {useEffect, useState} from 'react';
import {apiRequest} from '../utils/api';

export function useOrderReview(orderId, userId) {
  const [review, setReview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function loadReview() {
      try {
        const result = await apiRequest(`/reviews?transactionId=${orderId}`, userId);
        setReview(result.data[0] || null);
      } catch {
        setError('Could not load the review.');
      }

      setLoading(false);
    }

    loadReview();
  }, [orderId, userId]);

  return {review, setReview, loading, error};
}