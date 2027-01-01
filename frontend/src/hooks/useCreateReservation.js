import { useRef, useState } from 'react';
import { apiRequest } from '../utils/api';
import { getReservationErrorMessage } from '../utils/reservationHelpers';

export function useCreateReservation(userId, onFailure) {
  const [reservation, setReservation] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const sending = useRef(false);

  async function createReservation(body) {
    if (sending.current) return;

    sending.current = true;
    setSaving(true);
    setError('');

    try {
      const result = await apiRequest('/transactions', userId, {
        method: 'POST',
        body: JSON.stringify(body)
      });
      setReservation(result.data);
    } catch (err) {
      setError(getReservationErrorMessage(err));
      onFailure();
    } finally {
      sending.current = false;
      setSaving(false);
    }
  }

  function clearError() {
    setError('');
  }

  return { reservation, saving, error, createReservation, clearError };
}
