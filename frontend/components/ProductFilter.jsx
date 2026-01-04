'use client';

export default function ProductFilter({ onFilterChange, initialFilters = {} }) {
  const handleFilterChange = (filterType, value) => {
    // Create new filters object with updated value
    const newFilters = {
      ...initialFilters,
      [filterType]: value,
    };

    // Send updated filters to parent component
    onFilterChange(newFilters);
  };

  return (
    <div className="bg-white/90 backdrop-blur-sm p-6 rounded-lg shadow-md">
      <h3 className="text-xl font-bold mb-4">Filters</h3>

      {/* Category Filter */}
      <div className="mb-6">
        <h4 className="font-semibold mb-2">Category</h4>
        <div className="space-y-2">
          {['ring', 'necklace', 'bracelet', 'earring', 'pendant'].map((cat) => (
            <label key={cat} className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="category"
                checked={initialFilters.category === cat}
                onChange={() => handleFilterChange('category', cat)}
                className="mr-2"
              />
              <span className="capitalize">{cat}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Metal Filter */}
      <div className="mb-6">
        <h4 className="font-semibold mb-2">Metal</h4>
        <div className="space-y-2">
          {['gold', 'silver', 'platinum'].map((metal) => (
            <label key={metal} className="flex items-center cursor-pointer">
              <input
                type="radio"
                name="metal"
                checked={initialFilters.metal === metal}
                onChange={() => handleFilterChange('metal', metal)}
                className="mr-2"
              />
              <span className="capitalize">{metal}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Reset Filters */}
      <button
        onClick={() => onFilterChange({ category: '', metal: '' })}
        className="w-full bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition cursor-pointer"
      >
        Reset Filters
      </button>
    </div>
  );
}
