import { useState } from 'react';
import FormField from './FormField';
import {
  getWindowErrorMessage,
  toApiDate,
  toInputValue,
  validateWindow
} from '../utils/availabilityHelpers';

function PickupWindowForm({ pickupWindow, onSave }) {
  const [values, setValues] = useState({
    startAt: toInputValue(pickupWindow?.startAt),
    endAt: toInputValue(pickupWindow?.endAt)
  });
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues(previous => ({ ...previous, [name]: value }));
  }

  async function save(changes, message) {
    setSaving(true);
    setSubmitError('');

    try {
      await onSave(changes, message);
    } catch (error) {
      setSubmitError(getWindowErrorMessage(error));
    } finally {
      setSaving(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const validationErrors = validateWindow(values);
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    save(
      { startAt: toApiDate(values.startAt), endAt: toApiDate(values.endAt) },
      'Pickup window saved.'
    );
  }

  const isActive = pickupWindow?.status === 'active';

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>
      <FormField label="Start (Baku time)" error={errors.startAt}>
        <input
          type="datetime-local"
          name="startAt"
          value={values.startAt}
          onChange={handleChange}
        />
      </FormField>

      <FormField label="End (Baku time)" error={errors.endAt}>
        <input
          type="datetime-local"
          name="endAt"
          value={values.endAt}
          onChange={handleChange}
        />
      </FormField>

      {submitError && <p role="alert">{submitError}</p>}

      <div className="form-actions">
        <button type="submit" className="secondary-button" disabled={saving}>
          {pickupWindow ? 'Save times' : 'Create window'}
        </button>
        {pickupWindow && (
          <button
            type="button"
            className="secondary-button"
            disabled={saving}
            onClick={() =>
              save(
                { status: isActive ? 'inactive' : 'active' },
                isActive ? 'Window deactivated.' : 'Window activated.'
              )
            }
          >
            {isActive ? 'Deactivate window' : 'Activate window'}
          </button>
        )}
      </div>
    </form>
  );
}

export default PickupWindowForm;
