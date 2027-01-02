import { useState } from 'react';
import { apiRequest } from '../utils/api';
import { isBusiness } from '../utils/roles';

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

    const isProvider = isBusiness(profile);

    function handleChange(event) {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: value
        }));

        setError('');
    }

    async function handleSubmit(event) {
        event.preventDefault();

        if (saving) return;

        const name = form.name.trim();

        if (!name || name.length > 120) {
            setError('Name must contain between 1 and 120 characters.');
            return;
        }

        const textFields = [
            ['Location', form.location],
            ['Bio', form.bio]
        ];

        if (isProvider) {
            textFields.push(
                ['Business name', form.businessName],
                ['Business address', form.businessAddress],
                ['Business type', form.businessType],
                ['Opening hours', form.openingHours]
            );
        }

        for (const [label, value] of textFields) {
            if (value.trim().length > 2000) {
                setError(`${label} cannot exceed 2000 characters.`);
                return;
            }
        }

        setSaving(true);
        setError('');

        const updatedProfile = {
            name,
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
            setError(error.message || 'Could not update the profile. Please try again.');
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
                    maxLength={120}
                    required
                />
            </label>

            <label>
                Location
                <input
                    name="location"
                    value={form.location}
                    onChange={handleChange}
                    maxLength={2000}
                />
            </label>

            <label>
                Bio
                <textarea
                    name="bio"
                    value={form.bio}
                    onChange={handleChange}
                    maxLength={2000}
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
                            maxLength={2000}
                        />
                    </label>

                    <label>
                        Business address
                        <input
                            name="businessAddress"
                            value={form.businessAddress}
                            onChange={handleChange}
                            maxLength={2000}
                        />
                    </label>

                    <label>
                        Business type
                        <input
                            name="businessType"
                            value={form.businessType}
                            onChange={handleChange}
                            maxLength={2000}
                        />
                    </label>

                    <label>
                        Opening hours
                        <input
                            name="openingHours"
                            value={form.openingHours}
                            onChange={handleChange}
                            maxLength={2000}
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