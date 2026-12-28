
import { useEffect, useState } from 'react';
import FoodCard from '../components/FoodCard';
import FoodFilters from '../components/FoodFilters';
import { apiRequest } from '../utils/api';

function Explore() {
  const [foods, setFoods] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryError, setCategoryError] = useState('');
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const result = await apiRequest(
          '/categories',
          null,
          { signal: controller.signal }
        );

        if (!controller.signal.aborted) {
          setCategories(result.data);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setCategoryError('Could not load categories.');
        }
      }
    }

    loadCategories();

    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    setError('');

    async function loadFoods() {
      try {
        const params = new URLSearchParams({
          page: '1',
          limit: '20'
        });

        if (search.trim()) {
          params.set('search', search.trim());
        }

        if (categoryId) {
          params.set('categoryId', categoryId);
        }

        const result = await apiRequest(
          `/listings?${params.toString()}`,
          null,
          { signal: controller.signal }
        );

        if (!controller.signal.aborted) {
          setFoods(result.data);
          setTotalItems(result.pagination.totalItems);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setError('Could not load food packages.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    const timer = setTimeout(loadFoods, 300);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [search, categoryId]);

  function resetFilters() {
    setSearch('');
    setCategoryId('');
  }

  return (
    <section className="page">
      <h1>Explore food packages</h1>
      <p>Discover surplus food from local businesses.</p>

      <FoodFilters
        search={search}
        setSearch={setSearch}
        categoryId={categoryId}
        setCategoryId={setCategoryId}
        categories={categories}
        onReset={resetFilters}
      />

      {categoryError && <p role="alert">{categoryError}</p>}

      {loading && <p>Loading food packages...</p>}

      {error && <p role="alert">{error}</p>}

      {!loading && !error && (
        <>
          <p className="results-count" aria-live="polite">
            Showing {foods.length} of {totalItems} food packages
          </p>

          {foods.length === 0 && (
            <div className="empty-results">
              <h2>No food packages found</h2>
              <p>Try another search or reset your filters.</p>

              <button
                type="button"
                className="reset-filters"
                onClick={resetFilters}
              >
                Reset filters
              </button>
            </div>
          )}

          <div className="food-grid">
            {foods.map(food => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default Explore;
