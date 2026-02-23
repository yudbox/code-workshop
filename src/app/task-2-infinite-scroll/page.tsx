/**
 * ЗАДАНИЕ 2: Infinite Scroll с Virtualization
 *
 * Время: 35-45 минут
 * Сложность: ⭐⭐⭐⭐
 *
 * Описание:
 * Реализовать бесконечный скролл для списка из 10,000+ элементов
 *
 * Требования:
 * - Виртуализация (рендерить только видимые элементы)
 * - Загрузка следующей страницы при достижении конца
 * - Loading skeleton для загружаемых элементов
 * - "Scroll to top" кнопка
 * - Сохранение позиции скролла при возврате на страницу
 *
 * API endpoint: https://jsonplaceholder.typicode.com/posts?_page=1&_limit=20
 * (Используйте параметры _page и _limit для пагинации)
 *
 * Что проверяется:
 * - Intersection Observer API
 * - Window virtualization logic
 * - Memory management
 * - Browser performance optimization
 * - State management для большого списка
 * - RequestAnimationFrame (опционально)
 */

"use client";

export default function Task2InfiniteScrollPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Task 2: Infinite Scroll</h1>

      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600 mb-4">
          Реализуйте бесконечный скролл с виртуализацией
        </p>

        {/* Ваш код здесь */}
      </div>
    </div>
  );
}
