import { Product, Filters, SortOption } from "@/types/product";

/**
 * Filters products based on provided filter criteria
 */
export function filterProducts(
  products: Product[],
  filters: Filters,
): Product[] {
  let result = [...products];

  // Filter by categories
  if (filters.categories.length > 0) {
    result = result.filter((p) => filters.categories.includes(p.category));
  }

  // Filter by price range
  result = result.filter(
    (p) => p.price >= filters.minPrice && p.price <= filters.maxPrice,
  );

  // Filter by minimum rating
  result = result.filter((p) => p.rating >= filters.minRating);

  // Filter by stock availability
  if (filters.inStockOnly) {
    result = result.filter((p) => p.inStock);
  }

  return result;
}

/**
 * Sorts products based on sort option
 */
export function sortProducts(
  products: Product[],
  sortBy: SortOption,
): Product[] {
  const result = [...products];

  switch (sortBy) {
    case "price-asc":
      return result.sort((a, b) => a.price - b.price);
    case "price-desc":
      return result.sort((a, b) => b.price - a.price);
    case "rating-asc":
      return result.sort((a, b) => a.rating - b.rating);
    case "rating-desc":
      return result.sort((a, b) => b.rating - a.rating);
    case "name-asc":
      return result.sort((a, b) => a.name.localeCompare(b.name));
    case "name-desc":
      return result.sort((a, b) => b.name.localeCompare(a.name));
    case "newest":
      return result.sort(
        (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
      );
    default:
      return result;
  }
}

/**
 * Applies both filtering and sorting to products
 */
export function filterAndSortProducts(
  products: Product[],
  filters: Filters,
  sortBy: SortOption,
): Product[] {
  const filtered = filterProducts(products, filters);
  return sortProducts(filtered, sortBy);
}
