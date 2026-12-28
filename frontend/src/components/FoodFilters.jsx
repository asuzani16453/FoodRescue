
function FoodFilters({
    search,
    setSearch,
    categoryId,
    setCategoryId,
    categories,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    availableOnly,
    setAvailableOnly,
    dietaryTag,
    setDietaryTag,
    minDiscount,
    setMinDiscount,
    sortOption,
    setSortOption,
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

            <div className="filter-group">
                <label htmlFor="min-price">Minimum price (AZN)</label>

                <input
                    id="min-price"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="0"
                    value={minPrice}
                    onChange={event => setMinPrice(event.target.value)}
                />
            </div>

            <div className="filter-group">
                <label htmlFor="max-price">Maximum price (AZN)</label>

                <input
                    id="max-price"
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Any price"
                    value={maxPrice}
                    onChange={event => setMaxPrice(event.target.value)}
                />
            </div>

            <div className="filter-group">
                <label htmlFor="dietary-tag">Dietary preference</label>

                <select
                    id="dietary-tag"
                    value={dietaryTag}
                    onChange={event => setDietaryTag(event.target.value)}
                >
                    <option value="">All preferences</option>
                    <option value="vegetarian">Vegetarian</option>
                </select>
            </div>

            <div className="filter-group">
                <label htmlFor="min-discount">Minimum discount</label>

                <select
                    id="min-discount"
                    value={minDiscount}
                    onChange={event => setMinDiscount(event.target.value)}
                >
                    <option value="">Any discount</option>
                    <option value="20">20% or more</option>
                    <option value="30">30% or more</option>
                    <option value="50">50% or more</option>
                    <option value="70">70% or more</option>
                </select>
            </div>

            <div className="filter-group">
                <label htmlFor="food-sort">Sort by</label>

                <select
                    id="food-sort"
                    value={sortOption}
                    onChange={event => setSortOption(event.target.value)}
                >
                    <option value="">Default order</option>
                    <option value="price:asc">Price: Low to high</option>
                    <option value="price:desc">Price: High to low</option>
                    <option value="title:asc">Name: A–Z</option>
                    <option value="title:desc">Name: Z–A</option>
                    <option value="createdAt:desc">Newest first</option>
                </select>
            </div>

            <label className="availability-filter">
                <input
                    type="checkbox"
                    checked={availableOnly}
                    onChange={event => setAvailableOnly(event.target.checked)}
                />
                Available packages only
            </label>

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
