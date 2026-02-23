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

import { useState, useMemo } from "react";
import { mockProducts } from "@/data/products";
import { Product } from "@/types/product";
import { useProductFilters } from "@/hooks/useProductFilters";
import { filterAndSortProducts } from "@/lib/productHelpers";
import ProductModal from "@/components/ProductModal";
import FilterSidebar from "@/components/task-6/FilterSidebar";
import SortBar from "@/components/task-6/SortBar";
import ProductGrid from "@/components/task-6/ProductGrid";

export default function Task6FilterSortPage() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Custom hook for managing filters and URL sync
  const {
    filters,
    sortBy,
    handleCategoryChange,
    handlePriceChange,
    handleRatingChange,
    handleInStockChange,
    handleSortChange,
    resetFilters,
  } = useProductFilters();

  // Memoized filtered and sorted products
  const filteredAndSortedProducts = useMemo(
    () => filterAndSortProducts(mockProducts, filters, sortBy),
    [filters, sortBy],
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            Product Catalog
          </h1>
          <p className="text-gray-600">
            Browse our collection of {mockProducts.length} products
          </p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar with Filters */}
          <FilterSidebar
            filters={filters}
            productsCount={filteredAndSortedProducts.length}
            onCategoryChange={handleCategoryChange}
            onPriceChange={handlePriceChange}
            onRatingChange={handleRatingChange}
            onInStockChange={handleInStockChange}
            onReset={resetFilters}
          />

          {/* Main Content */}
          <main className="lg:w-3/4 space-y-6">
            {/* Sort Bar */}
            <SortBar sortBy={sortBy} onSortChange={handleSortChange} />

            {/* Products Grid */}
            <ProductGrid
              products={filteredAndSortedProducts}
              onProductClick={setSelectedProduct}
              onResetFilters={resetFilters}
            />
          </main>
        </div>
      </div>

      {/* Product Details Modal */}
      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          isOpen={!!selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </div>
  );
}
