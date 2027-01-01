import { createContext, useContext, useState, useEffect } from 'react';
import { apiRequest } from '../utils/api';

const UserContext = createContext(null);
const STORAGE_KEY = 'foodrescue-active-user';

export function UserProvider({ children }) {
    const [users, setUsers] = useState([]);

    const [activeUserId, setActiveUserId] = useState(() => {
        return localStorage.getItem(STORAGE_KEY) || '';
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        async function fetchUsers() {
            try {
                let allUsers = [];
                let page = 1;
                let hasNextPage = true;

                while (hasNextPage) {
                    const result = await apiRequest(`/users?page=${page}`);

                    allUsers = [...allUsers, ...result.data];
                    hasNextPage = result.pagination.hasNextPage;
                    page++;
                }

                setUsers(allUsers);

                setActiveUserId(currentId => {
                    const userExists = allUsers.some(
                        user => user.id === currentId
                    );

                    return userExists ? currentId : '';
                });
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }

        fetchUsers();
    }, []);

    useEffect(() => {
        if (loading || error) return;

        if (activeUserId) {
            localStorage.setItem(STORAGE_KEY, activeUserId);
        } else {
            localStorage.removeItem(STORAGE_KEY);
        }
    }, [activeUserId, loading, error]);

    const activeUser = users.find(
        user => user.id === activeUserId
    ) || null;

    function updateUser(updatedUser) {
        setUsers(previousUsers =>
            previousUsers.map(user =>
                user.id === updatedUser.id
                    ? {
                        ...user,
                        name: updatedUser.name,
                        location: updatedUser.location,
                        avatarUrl: updatedUser.avatarUrl,
                        bio: updatedUser.bio,
                        attributes: updatedUser.attributes
                    }
                    : user
            )
        );
    }

    return (
        <UserContext.Provider
            value={{
                users,
                activeUser,
                activeUserId,
                setActiveUserId,
                updateUser,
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