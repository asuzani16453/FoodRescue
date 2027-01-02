import { isBusiness, isCustomer } from '../utils/roles';
import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { apiRequest } from '../utils/api';

function PublicProfile() {
    const { id } = useParams();

    return <PublicProfileDetails key={id} id={id} />;
}

function PublicProfileDetails({ id }) {
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const controller = new AbortController();

        async function fetchProfile() {
            try {
                const result = await apiRequest(`/users/${id}`, null, {
                    signal: controller.signal
                });

                setProfile(result.data);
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
    }, [id]);

    if (loading) {
        return <section className="page">Loading profile...</section>;
    }

    if (error || !profile) {
        return (
            <section className="page">
                <h1>Unable to load profile</h1>
                <p>{error || 'Profile not found.'}</p>
                <Link to="/profile">Back to My Profile</Link>
            </section>
        );
    }

    return (
        <section className="page">
            <div className="profile-heading">
                <h1>Public Profile</h1>
                <Link to="/profile" className="secondary-button">
                    Back to My Profile
                </Link>
            </div>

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
                    <p>Location: {profile.location || 'Not provided'}</p>
                    <p>Role: {isBusiness(profile) ? 'Business' : isCustomer(profile) ? 'Customer' : 'Unknown'}</p>
                    <p>Bio: {profile.bio || 'No bio added yet'}</p>
                </article>

                {profile.roles.includes('provider') && (
                    <article className="user-card">
                        <h3>Business Information</h3>
                        <p>Business name: {profile.attributes?.businessName || 'Not provided'}</p>
                        <p>Address: {profile.attributes?.businessAddress || 'Not provided'}</p>
                        <p>Business type: {profile.attributes?.businessType || 'Not provided'}</p>
                        <p>Opening hours: {profile.attributes?.openingHours || 'Not provided'}</p>
                    </article>
                )}
            </div>
        </section>
    );
}

export default PublicProfile;
