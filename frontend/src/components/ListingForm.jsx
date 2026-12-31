import { useState } from 'react';
import { Link } from 'react-router-dom';
import FormField from './FormField';
import {
  getFormValues,
  getListingErrorMessage,
  toRequestBody,
  validateListing
} from '../utils/listingHelpers';

function ListingForm({ listing, categories, onSubmit }) {
  const [values, setValues] = useState(() => getFormValues(listing));
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [saving, setSaving] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setValues(previous => ({ ...previous, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const validationErrors = validateListing(values);
    setErrors(validationErrors);
    setSubmitError('');

    if (Object.keys(validationErrors).length > 0) return;

    setSaving(true);

    try {
      await onSubmit(toRequestBody(values, listing));
    } catch (error) {
      setSubmitError(getListingErrorMessage(error));
      if (error.code === 'VALIDATION_ERROR') {
        setErrors(error.details ?? {});
      }
      setSaving(false);
    }
  }

  const field = name => ({ name, value: values[name], onChange: handleChange });

  return (
    <form className="profile-form" onSubmit={handleSubmit} noValidate>
      <FormField label="Title" error={errors.title}>
        <input {...field('title')} />
      </FormField>

      <FormField label="Description" error={errors.description}>
        <textarea {...field('description')} rows={4} />
      </FormField>

      <FormField label="Category" error={errors.categoryId}>
        <select {...field('categoryId')}>
          <option value="">Choose a category</option>
          {categories.map(category => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </FormField>

      <FormField label="Original price (AZN)" error={errors.originalPrice}>
        <input {...field('originalPrice')} inputMode="decimal" />
      </FormField>

      <FormField label="Discounted price (AZN)" error={errors.price}>
        <input {...field('price')} inputMode="decimal" />
      </FormField>

      <FormField label="Batch quantity" error={errors.quantity}>
        <input {...field('quantity')} type="number" min="1" step="1" />
      </FormField>

      <FormField label="Pickup location" error={errors.pickupLocation}>
        <input {...field('pickupLocation')} />
      </FormField>

      <FormField label="Dietary tags (comma separated)" error={errors.dietaryTags}>
        <input {...field('dietaryTags')} placeholder="vegetarian" />
      </FormField>

      <FormField label="Allergens (comma separated)" error={errors.allergens}>
        <input {...field('allergens')} placeholder="milk, nuts" />
      </FormField>

      {!listing && (
        <FormField label="Status" error={errors.status}>
          <select {...field('status')}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </FormField>
      )}

      {submitError && <p role="alert">{submitError}</p>}

      <div className="form-actions">
        <button type="submit" className="secondary-button" disabled={saving}>
          {saving ? 'Saving...' : listing ? 'Save changes' : 'Create listing'}
        </button>
        <Link to="/my-listings" className="secondary-button">
          Cancel
        </Link>
      </div>
    </form>
  );
}

export default ListingForm;
