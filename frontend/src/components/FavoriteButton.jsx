
import { useUser } from '../context/UserContext';
import { useFavorites } from '../context/FavoritesContext';

function FavoriteButton({ listingId }) {
    const { activeUser } = useUser();
    const { isFavorite, toggleFavorite } = useFavorites();

    const saved = isFavorite(listingId);

    const label = !activeUser
        ? 'Select a user to save favorites'
        : saved
            ? 'Remove from favorites'
            : 'Add to favorites';

    return (
        <button
            type="button"
            className={`favorite-button ${saved ? 'saved' : ''}`}
            onClick={() => toggleFavorite(listingId)}
            disabled={!activeUser}
            aria-label={label}
            aria-pressed={saved}
            title={label}
        >
            <span aria-hidden="true">
                {saved ? '♥' : '♡'}
            </span>
        </button>
    );
}

export default FavoriteButton;
