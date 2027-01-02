import { isBusiness, isCustomer } from '../utils/roles';
import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { apiRequest } from '../utils/api';
import ProfileForm from '../components/ProfileForm';

function Profile() {
  const { activeUserId, loading, error } = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }

  if (error) {
    return <section className="page">Error: {error}</section>;
  }

  if (!activeUserId) {
    return (
      <section className="page">
        <h1>My Profile</h1>
        <p>Please select a user from the navigation bar.</p>
      </section>
    );
  }

  return (
    <PersonalProfile
      key={activeUserId}
      userId={activeUserId}
    />
  );
}

function PersonalProfile({ userId }) {
  const { updateUser } = useUser();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function fetchProfile() {
      try {
        const result = await apiRequest('/users/me', userId, {
          signal: controller.signal
        });

        if (!controller.signal.aborted) {
          setProfile(result.data);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setError(error.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProfile();

    return () => controller.abort();
  }, [userId]);

  function handleSave(updatedProfile) {
    setProfile(updatedProfile);
    updateUser(updatedProfile);
    setEditing(false);
    setSuccess('Profile updated successfully.');
  }

  if (loading) {
    return <section className="page">Loading profile...</section>;
  }

  if (error) {
    return <section className="page">Error: {error}</section>;
  }

  if (!profile) {
    return <section className="page">Profile not found.</section>;
  }

  return (
    <section className="page">
      <div className="profile-heading">
        <h1>My Profile</h1>

        {!editing && (
          <button
            className="primary-button"
            onClick={() => {
              setEditing(true);
              setSuccess('');
            }}
          >
            Edit Profile
          </button>
        )}
      </div>

      {success && (
        <p className="success-message" role="status">
          {success}
        </p>
      )}

      {editing ? (
        <ProfileForm
          profile={profile}
          onSave={handleSave}
          onCancel={() => setEditing(false)}
        />
      ) : (
        <div className="profile-details">
          <article className="user-card">
            {profile.avatarUrl && (
              <img
                className="profile-avatar"
                src={profile.avatarUrl}
                alt={profile.name}
              />
            )}

            <h3>{profile.name}</h3>
            <p>ID: {profile.id}</p>
            <p>Email: {profile.email}</p>
            <p>Location: {profile.location || 'Not provided'}</p>
            <p>Role: {isBusiness(profile) ? 'Business' : isCustomer(profile) ? 'Customer' : 'Unknown'}</p>
            <p>Bio: {profile.bio || 'No bio added yet'}</p>
          </article>

          {profile.roles.includes('provider') && (
            <article className="user-card">
              <h3>Business Information</h3>

              <p>
                Business name: {profile.attributes?.businessName || 'Not provided'}
              </p>

              <p>
                Address: {profile.attributes?.businessAddress || 'Not provided'}
              </p>

              <p>
                Business type: {profile.attributes?.businessType || 'Not provided'}
              </p>

              <p>
                Opening hours: {profile.attributes?.openingHours || 'Not provided'}
              </p>
            </article>
          )}
        </div>
      )}
    </section>
  );
}

export default Profile;
