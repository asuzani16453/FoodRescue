
import { useUser } from '../context/UserContext';

function Profile() {
  const { activeUser, loading, error } = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }

  if (error) {
    return <section className="page">Error: {error}</section>;
  }

  if (!activeUser) {
    return (
      <section className="page">
        <h1>My Profile</h1>
        <p>Please select a user from the navigation bar.</p>
      </section>
    );
  }

  return (
    <section className="page">
      <h1>My Profile</h1>

      <div className="user-grid">
        <article className="user-card">
          <h3>{activeUser.name}</h3>
          <p>ID: {activeUser.id}</p>
          <p>Location: {activeUser.location}</p>
          <p>Roles: {activeUser.roles.join(', ')}</p>
        </article>
      </div>
    </section>
  );
}

export default Profile;
