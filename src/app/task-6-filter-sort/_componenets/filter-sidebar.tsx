"use client";

import { Category } from "../_types";

interface FilterSidebarProps {
  selectedCategories: Category[];
  onCategoryChange: (category: Category) => void;
  priceRange?: { min: number; max: number };
  onPriceChange?: (range: { min: number; max: number }) => void;
  minRating: number | null;
  onRatingChange: (rating: number | null) => void;
  showInStockOnly?: boolean;
  onInStockChange?: (checked: boolean) => void;
  onReset: () => void;
  resultCount?: number;
  onClose?: () => void;
}

export const FilterSidebar = ({
  onReset,
  selectedCategories,
  onCategoryChange,
  minRating,
  onRatingChange,
  onClose,
}: FilterSidebarProps) => {
  const categories: Category[] = ["Electronics", "Clothing", "Books", "Home"];
  const ratings = [
    { value: null, label: "All Ratings" },
    { value: 2, label: "2+ Stars" },
    { value: 3, label: "3+ Stars" },
    { value: 4, label: "4+ Stars" },
  ];
  return (
    <aside className="h-full lg:h-fit w-full bg-white rounded-none lg:rounded-lg shadow-md p-6 lg:sticky lg:top-4 overflow-y-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-900">Filters</h2>
        <div className="flex items-center gap-2">
          <button
            onClick={onReset}
            className="text-sm text-blue-600 hover:text-blue-700 font-medium transition-colors"
          >
            Reset All
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-1 rounded-lg hover:bg-gray-100 transition-colors"
              aria-label="Close filters"
            >
              <svg
                className="w-5 h-5 text-gray-700"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
      <div className="mb-6 pb-6 border-b border-gray-200">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
          <span className="mr-2">📦</span>
          Categories
        </h3>
        <div className="space-y-2">
          {categories.map((category) => (
            <label
              key={category}
              className="flex items-center cursor-pointer group hover:bg-gray-50 p-2 rounded-lg transition-colors"
            >
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => onCategoryChange(category)}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className="ml-3 text-sm text-gray-700 group-hover:text-gray-900">
                {category}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
          <span className="mr-2">⭐</span>
          Minimum Rating
        </h3>
        <div className="space-y-2">
          {ratings.map((rating) => (
            <label
              key={rating.value ?? "all"}
              className="flex items-center cursor-pointer group hover:bg-gray-50 p-2 rounded-lg transition-colors"
            >
              <input
                type="radio"
                name="rating-filter"
                checked={minRating === rating.value}
                onChange={() => onRatingChange(rating.value)}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500 focus:ring-2"
              />
              <span className="ml-3 text-sm text-gray-700 group-hover:text-gray-900">
                {rating.label}
              </span>
            </label>
          ))}
        </div>
      </div>
    </aside>
  );
};
