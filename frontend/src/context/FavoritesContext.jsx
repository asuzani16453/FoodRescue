
import { createContext, useContext, useState } from 'react';
import { useUser } from './UserContext';

const FavoritesContext = createContext(null);
const STORAGE_KEY = 'foodrescue-favorites';

export function FavoritesProvider({ children }) {
    const { activeUserId, activeUser } = useUser();

    const [favoritesByUser, setFavoritesByUser] = useState(() => {
        try {
            const saved = JSON.parse(
                localStorage.getItem(STORAGE_KEY) || '{}'
            );

            return saved && typeof saved === 'object'
                && !Array.isArray(saved) ? saved : {};
        } catch {
            return {};
        }
    });

    const favoriteIds = activeUser && Array.isArray(
        favoritesByUser[activeUserId]
    ) ? favoritesByUser[activeUserId] : [];

    function isFavorite(listingId) {
        return favoriteIds.includes(listingId);
    }

    function toggleFavorite(listingId) {
        if (!activeUser || !activeUserId) return;

        const updatedIds = isFavorite(listingId)
            ? favoriteIds.filter(id => id !== listingId)
            : [...favoriteIds, listingId];

        const updatedFavorites = {
            ...favoritesByUser,
            [activeUserId]: updatedIds
        };

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(updatedFavorites)
        );

        setFavoritesByUser(updatedFavorites);
    }

    return (
        <FavoritesContext.Provider
            value={{
                favoriteIds,
                isFavorite,
                toggleFavorite
            }}
        >
            {children}
        </FavoritesContext.Provider>
    );
}

export function useFavorites() {
    return useContext(FavoritesContext);
}
