import { SortOption } from "@/types/product";

interface SortBarProps {
  sortBy: SortOption;
  onSortChange: (sort: SortOption) => void;
}

const sortOptions = [
  { value: "newest", label: "Newest" },
  { value: "price-asc", label: "Price: Low to High" },
  { value: "price-desc", label: "Price: High to Low" },
  { value: "rating-asc", label: "Rating: Low to High" },
  { value: "rating-desc", label: "Rating: High to Low" },
  { value: "name-asc", label: "Name: A-Z" },
  { value: "name-desc", label: "Name: Z-A" },
] as const;

export default function SortBar({ sortBy, onSortChange }: SortBarProps) {
  return (
    <div className="bg-white rounded-lg shadow-md p-4">
      <div className="flex flex-wrap gap-2 items-center">
        <span className="font-semibold text-gray-700">Sort by:</span>
        {sortOptions.map((option) => (
          <button
            key={option.value}
            onClick={() => onSortChange(option.value as SortOption)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              sortBy === option.value
                ? "bg-blue-600 text-white shadow-md"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
