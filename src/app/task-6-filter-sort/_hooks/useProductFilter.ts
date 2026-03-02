import { useMemo, useState } from "react";
import { Category, Product, SortOptionEnum } from "../_types";

interface UseProductFiltersOptions {
  products: Product[];
}

export const useProductFilters = ({ products }: UseProductFiltersOptions) => {
  const [selectedCategories, setSelectedCategories] = useState<Category[]>([]);
  const [sortBy, setSortBy] = useState<SortOptionEnum>(SortOptionEnum.DEFAULT);
  const [minRating, setMinRating] = useState<number | null>(null);

  const handleCategoryChange = (category: Category) => {
    setSelectedCategories((prev) => {
      // Если категория уже выбрана → убираем
      if (prev.includes(category)) {
        return prev.filter((c) => c !== category);
      }
      // Если не выбрана → добавляем
      return [...prev, category];
    });
  };

  const handleRatingChange = (rating: number | null) => {
    console.log("1111111111 rating", rating);

    setMinRating(rating); // ✅ Новый handler
  };

  const handleResetFilters = () => {
    setSelectedCategories([]);
    setSortBy(SortOptionEnum.DEFAULT);
    setMinRating(null);
  };

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Фильтр по категориям
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(product.category)
      ) {
        return false;
      }

      // ✅ Фильтр по минимальному рейтингу
      if (minRating !== null && product.rating < minRating) {
        return false;
      }

      return true;
    });
  }, [products, selectedCategories, minRating]);

  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts]; // Копируем чтобы не мутировать

    switch (sortBy) {
      case SortOptionEnum.PRICE_ASC:
        return sorted.sort((a, b) => a.price - b.price);

      case SortOptionEnum.PRICE_DESC:
        return sorted.sort((a, b) => b.price - a.price);

      case SortOptionEnum.RATING_ASC:
        return sorted.sort((a, b) => a.rating - b.rating);

      case SortOptionEnum.RATING_DESC:
        return sorted.sort((a, b) => b.rating - a.rating);

      case SortOptionEnum.NAME_ASC:
        return sorted.sort((a, b) => a.name.localeCompare(b.name));

      case SortOptionEnum.NAME_DESC:
        return sorted.sort((a, b) => b.name.localeCompare(a.name));

      case SortOptionEnum.DATE_DESC:
        return sorted.sort(
          (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
        );

      case SortOptionEnum.DEFAULT:
      default:
        return sorted; // Без сортировки
    }
  }, [filteredProducts, sortBy]);

  return {
    handleCategoryChange,
    handleResetFilters,
    products: sortedProducts,
    selectedCategories,
    sortBy,
    setSortBy,
    minRating,
    handleRatingChange,
  };
};
