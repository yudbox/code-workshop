export type Category = "Electronics" | "Clothing" | "Books" | "Home";

export interface Product {
  id: number;
  name: string;
  category: Category;
  price: number;
  rating: number; // 1-5
  reviewsCount: number;
  inStock: boolean;
  description: string;
  image: string;
  specs: Record<string, string>;
  createdAt: Date;
}

export interface FilterState {
  categories: Category[];
  priceRange: { min: number; max: number };
  minRating: number;
  inStockOnly: boolean;
}

export type SortOption =
  | "price-asc"
  | "price-desc"
  | "rating-asc"
  | "rating-desc"
  | "name-asc"
  | "name-desc"
  | "newest";
