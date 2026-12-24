
import { useState, useEffect } from 'react';

function Profile() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUsers() {
      try {
        const response = await fetch(
          'http://127.0.0.1:3001/api/users'
        );

        if (!response.ok) {
          throw new Error('Failed to fetch users');
        }

        const result = await response.json();
        setUsers(result.data);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  if (loading) return <p>Loading users...</p>;

  if (error) return <p>Error: {error}</p>;

  return (
    <section className="page">
      <h1>FoodRescue Users</h1>

      <div className="user-grid">
        {users.map(user => (
          <article className="user-card" key={user.id}>
            <h3>{user.name}</h3>
            <p>ID: {user.id}</p>
            <p>Location: {user.location}</p>
            <p>Roles: {user.roles.join(', ')}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

export default Profile;
