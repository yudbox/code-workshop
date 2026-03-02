/**
 * ЗАДАНИЕ 6: Фильтрация, Сортировка и Modal с детальной информацией
 *
 * Время: 50-60 минут
 * Сложность: ⭐⭐⭐⭐⭐
 *
 * Описание:
 * Создать страницу каталога товаров с фильтрацией, сортировкой и модальным окном
 *
 * Требования:
 *
 * 1. LAYOUT:
 *    - Sidebar слева (фильтры) - 25% ширины
 *    - Основной контент справа - 75% ширины
 *    - Карточки товаров в grid (3 колонки на desktop, 2 на tablet, 1 на mobile)
 *    - Responsive design
 *
 * 2. ФИЛЬТРАЦИЯ (Sidebar):
 *    - По категории (checkboxes: Electronics, Clothing, Books, Home)
 *    - По ценовому диапазону (range slider или два input: min/max)
 *    - По рейтингу (radio buttons: 4+ stars, 3+ stars, 2+ stars, All)
 *    - По наличию (checkbox: In Stock)
 *    - Кнопка "Reset Filters"
 *    - Показывать количество найденных товаров
 *
 * 3. СОРТИРОВКА (горизонтальное меню над карточками):
 *    - По цене (возрастание/убывание)
 *    - По рейтингу (возрастание/убывание)
 *    - По названию (A-Z, Z-A)
 *    - По новизне (новые первые)
 *    - Активная сортировка должна быть визуально выделена
 *
 * 4. КАРТОЧКА ТОВАРА (краткая информация):
 *    - Изображение (placeholder или gradient)
 *    - Название товара
 *    - Цена
 *    - Рейтинг (звездочки)
 *    - Кнопка "View Details"
 *    - Hover эффект
 *
 * 5. МОДАЛЬНОЕ ОКНО (при клике на карточку/кнопку):
 *    - Полная информация о товаре:
 *      * Большое изображение
 *      * Название
 *      * Полное описание
 *      * Цена
 *      * Детальный рейтинг (количество отзывов)
 *      * Характеристики (specs)
 *      * Наличие на складе
 *      * Кнопки: "Add to Cart", "Close"
 *    - Закрытие по:
 *      * Клику на backdrop
 *      * Клику на кнопку Close
 *      * Нажатию Escape
 *    - Блокировка scroll body когда modal открыт
 *    - Анимация появления/исчезновения
 *
 * 6. URL SYNC (опционально, но желательно):
 *    - Фильтры и сортировка отражаются в URL query params
 *    - Можно поделиться ссылкой с активными фильтрами
 *    - Back/Forward кнопки браузера работают
 *
 * 7. PERFORMANCE:
 *    - Используйте useMemo для фильтрации/сортировки
 *    - Debounce для price range input
 *    - Lazy loading изображений (опционально)
 *
 * Mock Data структура:
 * {
 *   id: number;
 *   name: string;
 *   category: 'Electronics' | 'Clothing' | 'Books' | 'Home';
 *   price: number;
 *   rating: number; // 1-5
 *   reviewsCount: number;
 *   inStock: boolean;
 *   description: string;
 *   image: string; // URL или gradient
 *   specs: { [key: string]: string };
 *   createdAt: Date;
 * }
 *
 * API endpoint (mock): Создайте 30-50 товаров локально или используйте
 * https://fakestoreapi.com/products (но придется адаптировать структуру)
 *
 * Что проверяется:
 * - Complex state management (фильтры, сортировка, modal)
 * - useMemo, useCallback для оптимизации
 * - URL sync с useSearchParams (Next.js 13+)
 * - Layout skills (Grid, Flexbox, Responsive)
 * - Modal implementation (Portal, focus trap, accessibility)
 * - TypeScript types для сложных структур
 * - CSS Grid и advanced Tailwind
 * - Performance optimization
 * - User experience (плавные переходы, feedback)
 */

"use client";

import { useEffect, useMemo, useState } from "react";
import { FilterSidebar } from "./_componenets/filter-sidebar";
import { ProductTile } from "./_componenets/product-tile";
import ProductModal from "./_componenets/product-modal";
import { mockProducts } from "./_data/mockProducts";
import { Category, Product, SORT_OPTIONS_META, SortOptionEnum } from "./_types";
import { useProductFilters } from "./_hooks/useProductFilter";

export default function Task6FilterSortPage() {
  // TODO: Implement your solution here
  // Hints:
  // 1. Create state for filters (categories, price range, rating, inStock)
  // 2. Create state for sorting (sortBy)
  // 3. Create state for selected product (for modal)
  // 4. Use useMemo to filter and sort products
  // 5. Consider creating custom hooks (useProductFilters, useDebounce)
  // 6. Implement URL sync with useSearchParams (optional but recommended)

  const {
    handleCategoryChange,
    handleResetFilters,
    products,
    selectedCategories,
    sortBy,
    setSortBy,
    minRating,
    handleRatingChange,
  } = useProductFilters({ products: mockProducts });

  // Modal state
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Modal handlers
  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
  };

  const handleCloseModal = () => {
    setSelectedProduct(null);
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
  };

  // Block body scroll when mobile menu is open
  useEffect(() => {
    if (isMobileMenuOpen) {
      // Calculate scrollbar width to prevent layout shift
      const scrollbarWidth =
        window.innerWidth - document.documentElement.clientWidth;

      document.body.style.overflow = "hidden";
      document.body.style.paddingRight = `${scrollbarWidth}px`;
    } else {
      document.body.style.overflow = "unset";
      document.body.style.paddingRight = "0px";
    }
    return () => {
      document.body.style.overflow = "unset";
      document.body.style.paddingRight = "0px";
    };
  }, [isMobileMenuOpen]);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-6">
            Task 6: Product Catalog with Filters & Sort
          </h1>

          {/* Arrow Button - visible only on mobile when sidebar is closed */}
          {!isMobileMenuOpen && (
            <button
              onClick={toggleMobileMenu}
              className="lg:hidden fixed left-0 top-1/2 -translate-y-1/2 z-30 bg-white shadow-lg rounded-r-lg p-2 hover:bg-gray-50 transition-all hover:pr-3"
              aria-label="Open filters"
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
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </button>
          )}

          <div className="flex gap-6">
            {/* Mobile Sidebar Overlay */}
            {isMobileMenuOpen && (
              <div
                className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
                onClick={toggleMobileMenu}
              />
            )}

            {/* Sidebar - sliding on mobile, static on desktop */}
            <div
              className={`fixed lg:static inset-y-0 left-0 z-50 lg:z-0 transform transition-transform duration-300 lg:transform-none ${
                isMobileMenuOpen
                  ? "translate-x-0"
                  : "-translate-x-full lg:translate-x-0"
              } w-4/5 sm:w-2/3 md:w-1/2 lg:w-1/3 xl:w-1/4 shadow-2xl lg:shadow-none`}
            >
              <FilterSidebar
                selectedCategories={selectedCategories}
                onCategoryChange={handleCategoryChange}
                onReset={handleResetFilters}
                minRating={minRating}
                onRatingChange={handleRatingChange}
                onClose={toggleMobileMenu}
              />
            </div>

            <main className="w-full lg:w-2/3 xl:w-3/4 space-y-6">
              <div className="bg-white rounded-lg shadow-md p-4 mb-6">
                <div className="flex items-center justify-between">
                  <p className="text-gray-600">
                    Showing{" "}
                    <span className="font-bold text-blue-600">
                      {products.length}
                    </span>{" "}
                    products
                  </p>

                  {/* Temporary sort select */}
                  <select
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as SortOptionEnum)
                    }
                    className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    {SORT_OPTIONS_META.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.icon} {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {products.map((product) => {
                  return (
                    <ProductTile
                      key={product.id}
                      product={product}
                      onClick={() => handleProductClick(product)}
                    />
                  );
                })}
              </div>
            </main>
          </div>

          <p className="text-sm text-gray-500 mt-2">
            Available products: {products.length}
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8 text-center">
          <p className="text-gray-500 text-lg"></p>
          <p className="text-gray-400 text-sm mt-2">
            Check the comments at the top of this file for detailed requirements
          </p>
        </div>
      </div>

      {/* Product Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          isOpen={!!selectedProduct}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
}
