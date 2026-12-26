
import { useState, useEffect } from 'react';
import { useUser } from '../context/UserContext';
import { apiRequest } from '../utils/api';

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
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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
      <h1>My Profile</h1>

      <div className="user-grid">
        <article className="user-card">
          <h3>{profile.name}</h3>
          <p>ID: {profile.id}</p>
          <p>Email: {profile.email}</p>
          <p>Location: {profile.location}</p>
          <p>Roles: {profile.roles.join(', ')}</p>
        </article>
      </div>
    </section>
  );
}

export default Profile;
