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
  | "default" // Без сортировки
  | "price-asc" // Цена: дешевые → дорогие
  | "price-desc" // Цена: дорогие → дешевые
  | "rating-asc" // Рейтинг: низкий → высокий
  | "rating-desc" // Рейтинг: высокий → низкий
  | "name-asc" // Название: A → Z
  | "name-desc" // Название: Z → A
  | "date-desc";

export enum SortOptionEnum {
  DEFAULT = "default",
  PRICE_ASC = "price-asc",
  PRICE_DESC = "price-desc",
  RATING_ASC = "rating-asc",
  RATING_DESC = "rating-desc",
  NAME_ASC = "name-asc",
  NAME_DESC = "name-desc",
  DATE_DESC = "date-desc",
}

/**
 * ✅ Метаданные для UI
 */
export interface SortOptionMeta {
  value: SortOption;
  label: string;
  icon: string;
}

export const SORT_OPTIONS_META: SortOptionMeta[] = [
  { value: "default", label: "Default", icon: "🔄" },
  { value: "price-asc", label: "Price: Low to High", icon: "💰↑" },
  { value: "price-desc", label: "Price: High to Low", icon: "💰↓" },
  { value: "rating-desc", label: "Rating: High to Low", icon: "⭐↓" },
  { value: "rating-asc", label: "Rating: Low to High", icon: "⭐↑" },
  { value: "name-asc", label: "Name: A to Z", icon: "🔤↑" },
  { value: "name-desc", label: "Name: Z to A", icon: "🔤↓" },
  { value: "date-desc", label: "Newest First", icon: "📅↓" },
];
