"use client";

import { useState, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Category, Filters, SortOption } from "@/types/product";

interface UseProductFiltersReturn {
  filters: Filters;
  sortBy: SortOption;
  handleCategoryChange: (category: Category) => void;
  handlePriceChange: (min: number, max: number) => void;
  handleRatingChange: (rating: number) => void;
  handleInStockChange: () => void;
  handleSortChange: (sort: SortOption) => void;
  resetFilters: () => void;
}

const DEFAULT_FILTERS: Filters = {
  categories: [],
  minPrice: 0,
  maxPrice: 1500,
  minRating: 0,
  inStockOnly: false,
};

export function useProductFilters(): UseProductFiltersReturn {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Initialize with default values
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Sync with URL on mount and when searchParams change
  useEffect(() => {
    const categoriesParam = searchParams.get("categories");
    const minPriceParam = searchParams.get("minPrice");
    const maxPriceParam = searchParams.get("maxPrice");
    const minRatingParam = searchParams.get("minRating");
    const inStockParam = searchParams.get("inStock");
    const sortParam = searchParams.get("sort");

    setFilters({
      categories: categoriesParam
        ? (categoriesParam.split(",") as Category[])
        : [],
      minPrice: minPriceParam ? Number(minPriceParam) : 0,
      maxPrice: maxPriceParam ? Number(maxPriceParam) : 1500,
      minRating: minRatingParam ? Number(minRatingParam) : 0,
      inStockOnly: inStockParam === "true",
    });

    if (sortParam) {
      setSortBy(sortParam as SortOption);
    }
  }, [searchParams]);

  const updateURL = useCallback(
    (newFilters: Filters, newSort: SortOption) => {
      const params = new URLSearchParams();

      if (newFilters.categories.length > 0) {
        params.set("categories", newFilters.categories.join(","));
      }
      if (newFilters.minPrice > 0) {
        params.set("minPrice", newFilters.minPrice.toString());
      }
      if (newFilters.maxPrice < 1500) {
        params.set("maxPrice", newFilters.maxPrice.toString());
      }
      if (newFilters.minRating > 0) {
        params.set("minRating", newFilters.minRating.toString());
      }
      if (newFilters.inStockOnly) {
        params.set("inStock", "true");
      }
      if (newSort !== "newest") {
        params.set("sort", newSort);
      }

      router.push(`?${params.toString()}`, { scroll: false });
    },
    [router],
  );

  const handleCategoryChange = useCallback(
    (category: Category) => {
      const newCategories = filters.categories.includes(category)
        ? filters.categories.filter((c) => c !== category)
        : [...filters.categories, category];
      const newFilters = { ...filters, categories: newCategories };
      setFilters(newFilters);
      updateURL(newFilters, sortBy);
    },
    [filters, sortBy, updateURL],
  );

  const handlePriceChange = useCallback(
    (min: number, max: number) => {
      const newFilters = { ...filters, minPrice: min, maxPrice: max };
      setFilters(newFilters);
      updateURL(newFilters, sortBy);
    },
    [filters, sortBy, updateURL],
  );

  const handleRatingChange = useCallback(
    (rating: number) => {
      const newFilters = { ...filters, minRating: rating };
      setFilters(newFilters);
      updateURL(newFilters, sortBy);
    },
    [filters, sortBy, updateURL],
  );

  const handleInStockChange = useCallback(() => {
    const newFilters = { ...filters, inStockOnly: !filters.inStockOnly };
    setFilters(newFilters);
    updateURL(newFilters, sortBy);
  }, [filters, sortBy, updateURL]);

  const handleSortChange = useCallback(
    (sort: SortOption) => {
      setSortBy(sort);
      updateURL(filters, sort);
    },
    [filters, updateURL],
  );

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS);
    setSortBy("newest");
    router.push("/task-6-filter-sort");
  }, [router]);

  return {
    filters,
    sortBy,
    handleCategoryChange,
    handlePriceChange,
    handleRatingChange,
    handleInStockChange,
    handleSortChange,
    resetFilters,
  };
}
