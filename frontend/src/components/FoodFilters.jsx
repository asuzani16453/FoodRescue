
function FoodFilters({
  search,
  setSearch,
  categoryId,
  setCategoryId,
  categories,
  onReset
}) {
  return (
    <div className="food-filters">
      <div className="filter-group">
        <label htmlFor="food-search">Search food</label>

        <input
          id="food-search"
          type="search"
          placeholder="Search food packages..."
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </div>

      <div className="filter-group">
        <label htmlFor="food-category">Category</label>

        <select
          id="food-category"
          value={categoryId}
          onChange={event => setCategoryId(event.target.value)}
        >
          <option value="">All categories</option>

          {categories.map(category => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        className="reset-filters"
        onClick={onReset}
      >
        Reset filters
      </button>
    </div>
  );
}

export default FoodFilters;
