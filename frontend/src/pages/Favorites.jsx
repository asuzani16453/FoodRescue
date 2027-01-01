
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { useFavorites } from '../context/FavoritesContext';
import { apiRequest } from '../utils/api';
import FoodCard from '../components/FoodCard';
import FavoriteButton from '../components/FavoriteButton';

function Favorites() {
  const { activeUser, activeUserId } = useUser();

  return (
    <section className="page">
      <h1>My Favorites</h1>

      {!activeUser ? (
        <p>Please select a user to view your favorites.</p>
      ) : (
        <SavedPackages
          key={activeUserId}
          userId={activeUserId}
        />
      )}
    </section>
  );
}

function SavedPackages({ userId }) {
  const { favoriteIds } = useFavorites();

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [retry, setRetry] = useState(0);

  const savedIds = JSON.stringify(favoriteIds);

  useEffect(() => {
    const controller = new AbortController();

    async function loadFavorites() {
      setLoading(true);

      const ids = JSON.parse(savedIds);

      const results = await Promise.all(
        ids.map(async id => {
          try {
            const response = await apiRequest(
              `/listings/${id}`,
              userId,
              { signal: controller.signal }
            );

            return {
              id,
              food: response.data,
              error: null
            };
          } catch (error) {
            return {
              id,
              food: null,
              error: error.message
            };
          }
        })
      );

      if (!controller.signal.aborted) {
        setFoods(results);
        setLoading(false);
      }
    }

    loadFavorites();

    return () => controller.abort();
  }, [savedIds, userId, retry]);

  if (favoriteIds.length === 0) {
    return (
      <div className="favorites-empty">
        <span className="favorites-empty-icon">♡</span>
        <h2>No favorites yet</h2>
        <p>Save food packages you like by clicking the heart button.</p>

        <Link to="/explore" className="food-details-button">
          Explore food packages
        </Link>
      </div>
    );
  }

  if (loading) {
    return <p>Loading your favorites...</p>;
  }

  const visibleFoods = foods.filter(
    item => favoriteIds.includes(item.id)
  );

  return (
    <>
      <p>
        You have {favoriteIds.length} saved{' '}
        {favoriteIds.length === 1 ? 'package' : 'packages'}.
      </p>

      <div className="favorites-grid">
        {visibleFoods.map(item => (
          item.food ? (
            <FoodCard
              key={item.id}
              food={item.food}
            />
          ) : (
            <article
              key={item.id}
              className="favorite-unavailable-card"
            >
              <div className="food-card-heading">
                <h2>Package unavailable</h2>
                <FavoriteButton listingId={item.id} />
              </div>

              <p>
                This saved package could not be loaded.
                It may be unavailable or archived.
              </p>

              <small>{item.error}</small>

              <button
                type="button"
                className="secondary-button"
                onClick={() => setRetry(value => value + 1)}
              >
                Try again
              </button>
            </article>
          )
        ))}
      </div>
    </>
  );
}

export default Favorites;
