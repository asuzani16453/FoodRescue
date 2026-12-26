
import { useState } from 'react';
import { apiRequest } from '../utils/api';

function ProfileForm({ profile, onSave, onCancel }) {
  const [form, setForm] = useState({
    name: profile.name || '',
    location: profile.location || '',
    bio: profile.bio || '',
    avatarUrl: profile.avatarUrl || '',
    businessName: profile.attributes?.businessName || '',
    businessAddress: profile.attributes?.businessAddress || '',
    businessType: profile.attributes?.businessType || '',
    openingHours: profile.attributes?.openingHours || ''
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const isProvider = profile.roles.includes('provider');

  function handleChange(event) {
    const { name, value } = event.target;

    setForm(previous => ({
      ...previous,
      [name]: value
    }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (saving) return;

    if (!form.name.trim()) {
      setError('Name cannot be empty.');
      return;
    }

    setSaving(true);
    setError('');

    const updatedProfile = {
      name: form.name.trim(),
      location: form.location.trim() || null,
      bio: form.bio.trim() || null,
      avatarUrl: form.avatarUrl.trim() || null
    };

    if (isProvider) {
      updatedProfile.attributes = {
        ...profile.attributes,
        businessName: form.businessName.trim(),
        businessAddress: form.businessAddress.trim(),
        businessType: form.businessType.trim(),
        openingHours: form.openingHours.trim()
      };
    }

    try {
      const result = await apiRequest('/users/me', profile.id, {
        method: 'PATCH',
        body: JSON.stringify(updatedProfile)
      });

      onSave(result.data);
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="profile-form" onSubmit={handleSubmit}>
      <h2>Edit Profile</h2>

      <label>
        Name
        <input
          name="name"
          value={form.name}
          onChange={handleChange}
          required
        />
      </label>

      <label>
        Location
        <input
          name="location"
          value={form.location}
          onChange={handleChange}
        />
      </label>

      <label>
        Bio
        <textarea
          name="bio"
          value={form.bio}
          onChange={handleChange}
          rows={4}
        />
      </label>

      <label>
        Avatar URL
        <input
          type="url"
          name="avatarUrl"
          value={form.avatarUrl}
          onChange={handleChange}
        />
      </label>

      {isProvider && (
        <>
          <h3>Business Information</h3>

          <label>
            Business name
            <input
              name="businessName"
              value={form.businessName}
              onChange={handleChange}
            />
          </label>

          <label>
            Business address
            <input
              name="businessAddress"
              value={form.businessAddress}
              onChange={handleChange}
            />
          </label>

          <label>
            Business type
            <input
              name="businessType"
              value={form.businessType}
              onChange={handleChange}
            />
          </label>

          <label>
            Opening hours
            <input
              name="openingHours"
              value={form.openingHours}
              onChange={handleChange}
            />
          </label>
        </>
      )}

      {error && <p role="alert">{error}</p>}

      <div className="form-actions">
        <button
          type="submit"
          className="primary-button"
          disabled={saving}
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </button>

        <button
          type="button"
          className="secondary-button"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

export default ProfileForm;
