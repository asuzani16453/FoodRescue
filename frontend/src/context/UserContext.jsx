
import { createContext, useContext, useState, useEffect } from 'react';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [users, setUsers] = useState([]);
  const [activeUserId, setActiveUserId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchUsers() {
      try {
        let allUsers = [];
        let page = 1;
        let hasNextPage = true;

        while (hasNextPage) {
          const response = await fetch(
            `http://127.0.0.1:3001/api/users?page=${page}`
          );

          if (!response.ok) {
            throw new Error('Failed to load users');
          }

          const result = await response.json();

          allUsers = [...allUsers, ...result.data];
          hasNextPage = result.pagination.hasNextPage;
          page++;
        }

        setUsers(allUsers);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    }

    fetchUsers();
  }, []);

  const activeUser = users.find(
    user => user.id === activeUserId
  ) || null;

  return (
    <UserContext.Provider
      value={{
        users,
        activeUser,
        activeUserId,
        setActiveUserId,
        loading,
        error
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
