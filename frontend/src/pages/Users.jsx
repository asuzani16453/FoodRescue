import { isBusiness, isCustomer } from '../utils/roles';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';

function Users() {
  const { users, activeUserId, loading, error } = useUser();

  if (loading) {
    return <section className="page">Loading users...</section>;
  }

  if (error) {
    return <section className="page">Error: {error}</section>;
  }

  const otherUsers = users.filter(
    user => user.id !== activeUserId
  );

  return (
    <section className="page">
      <div className="profile-heading">
        <h1>Browse Users</h1>

        <Link to="/profile" className="secondary-button">
          Back to My Profile
        </Link>
      </div>

      {otherUsers.length === 0 ? (
        <p>No users found.</p>
      ) : (
        <div className="user-grid">
          {otherUsers.map(user => (
            <article className="user-card" key={user.id}>
              <h3>{user.name}</h3>
              <p>Location: {user.location || 'Not provided'}</p>
             <p>Role: {isBusiness(user) ? 'Business' : isCustomer(user) ? 'Customer' : 'Unknown'}</p>

              <Link
                to={`/users/${user.id}`}
                className="secondary-button"
              >
                View Profile
              </Link>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default Users;
