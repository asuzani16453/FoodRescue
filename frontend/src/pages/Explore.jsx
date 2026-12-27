
import { useEffect, useState } from 'react';
import FoodCard from '../components/FoodCard';
import { apiRequest } from '../utils/api';

function Explore() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadFoods() {
      try {
        const result = await apiRequest(
          '/listings?page=1&limit=20',
          null,
          { signal: controller.signal }
        );

        setFoods(result.data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Could not load food packages.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadFoods();

    return () => controller.abort();
  }, []);

  return (
    <section className="page">
      <h1>Explore food packages</h1>
      <p>Discover surplus food from local businesses.</p>

      {loading && <p>Loading food packages...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && foods.length === 0 && (
        <p>No food packages found.</p>
      )}

      <div className="food-grid">
        {foods.map(food => (
          <FoodCard key={food.id} food={food} />
        ))}
      </div>
    </section>
  );
}

export default Explore;
