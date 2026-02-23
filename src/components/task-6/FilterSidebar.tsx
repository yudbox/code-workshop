import { useState, useEffect, useRef } from "react";
import { Category, Filters } from "@/types/product";
import { useDebounce } from "@/hooks/useDebounce";

interface FilterSidebarProps {
  filters: Filters;
  productsCount: number;
  onCategoryChange: (category: Category) => void;
  onPriceChange: (min: number, max: number) => void;
  onRatingChange: (rating: number) => void;
  onInStockChange: () => void;
  onReset: () => void;
}

const categories: Category[] = ["Electronics", "Clothing", "Books", "Home"];
const ratingOptions = [
  { value: 0, label: "All" },
  { value: 2, label: "2+ stars" },
  { value: 3, label: "3+ stars" },
  { value: 4, label: "4+ stars" },
];

export default function FilterSidebar({
  filters,
  productsCount,
  onCategoryChange,
  onPriceChange,
  onRatingChange,
  onInStockChange,
  onReset,
}: FilterSidebarProps) {
  // Local state for price inputs with debounce
  const [localMinPrice, setLocalMinPrice] = useState(filters.minPrice);
  const [localMaxPrice, setLocalMaxPrice] = useState(filters.maxPrice);
  const isFirstRender = useRef(true);

  const debouncedMinPrice = useDebounce(localMinPrice, 500);
  const debouncedMaxPrice = useDebounce(localMaxPrice, 500);

  // Sync local state with filters when filters change externally (e.g., reset)
  useEffect(() => {
    setLocalMinPrice(filters.minPrice);
    setLocalMaxPrice(filters.maxPrice);
  }, [filters.minPrice, filters.maxPrice]);

  // Update parent when debounced values change (skip first render)
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    onPriceChange(debouncedMinPrice, debouncedMaxPrice);
  }, [debouncedMinPrice, debouncedMaxPrice]);

  return (
    <aside className="lg:w-1/4 bg-white rounded-lg shadow-md p-6 h-fit sticky top-4">
      {/* Header */}
      <div className="flex justify-between items-center mb-6 pb-4 border-b">
        <h2 className="text-xl font-bold text-gray-900">Filters</h2>
        <button
          onClick={onReset}
          className="text-sm text-blue-600 hover:text-blue-800 font-medium transition-colors"
        >
          Reset All
        </button>
      </div>

      {/* Categories */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Category</h3>
        <div className="space-y-2">
          {categories.map((category) => (
            <label
              key={category}
              className="flex items-center cursor-pointer group"
            >
              <input
                type="checkbox"
                checked={filters.categories.includes(category)}
                onChange={() => onCategoryChange(category)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
              />
              <span className="ml-2 text-gray-700 group-hover:text-gray-900">
                {category}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Price Range */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Price Range</h3>
        <div className="flex gap-2 mb-2">
          <div className="flex-1">
            <label className="text-xs text-gray-600 mb-1 block">Min</label>
            <input
              type="number"
              placeholder="0"
              value={localMinPrice}
              onChange={(e) => setLocalMinPrice(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-gray-600 mb-1 block">Max</label>
            <input
              type="number"
              placeholder="1500"
              value={localMaxPrice}
              onChange={(e) => setLocalMaxPrice(Number(e.target.value))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              min="0"
            />
          </div>
        </div>
        <div className="text-sm text-gray-600 bg-gray-50 px-3 py-2 rounded">
          ${filters.minPrice} — ${filters.maxPrice}
        </div>
      </div>

      {/* Rating */}
      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Minimum Rating</h3>
        <div className="space-y-2">
          {ratingOptions.map((option) => (
            <label
              key={option.value}
              className="flex items-center cursor-pointer group"
            >
              <input
                type="radio"
                name="rating"
                checked={filters.minRating === option.value}
                onChange={() => onRatingChange(option.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 cursor-pointer"
              />
              <span className="ml-2 text-gray-700 group-hover:text-gray-900">
                {option.label}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* In Stock */}
      <div className="mb-6">
        <label className="flex items-center cursor-pointer group">
          <input
            type="checkbox"
            checked={filters.inStockOnly}
            onChange={onInStockChange}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 cursor-pointer"
          />
          <span className="ml-2 font-semibold text-gray-900 group-hover:text-blue-600">
            In Stock Only
          </span>
        </label>
      </div>

      {/* Results Count */}
      <div className="pt-4 border-t">
        <p className="text-sm text-gray-600">
          <span className="font-semibold text-lg text-gray-900">
            {productsCount}
          </span>{" "}
          {productsCount === 1 ? "product" : "products"} found
        </p>
      </div>
    </aside>
  );
}
