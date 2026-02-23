/**
 * ЗАДАНИЕ 1: Autocomplete с Debounce и API Integration
 *
 * Время: 30-40 минут
 * Сложность: ⭐⭐⭐
 *
 * Описание:
 * Создать компонент автодополнения для поиска пользователей с:
 *
 * Требования:
 * - Debounce для запросов (300ms)
 * - Отображение loading состояния
 * - Обработка ошибок
 * - Keyboard navigation (↑↓ Enter, Escape)
 * - Подсветка совпадений в результатах
 * - Кеширование результатов поиска
 *
 * API endpoint: https://jsonplaceholder.typicode.com/users
 *
 * Что проверяется:
 * - React hooks (useMemo, useCallback, useEffect)
 * - Custom hooks (useDebounce)
 * - Performance optimization
 * - Accessibility (ARIA attributes)
 * - TypeScript types
 * - Error handling
 */

import { AutoCompleteSearch } from "./_components/autoCompleteSearch";
import { AutoCompleteSearch2 } from "./_components/autoCompleteSearch2";

export default function Task1AutocompletePage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Task 1: Autocomplete</h1>

      <div className="bg-white rounded-lg shadow-md p-6">
        <AutoCompleteSearch2 />
        {/* <AutoCompleteSearch /> */}
      </div>
    </div>
  );
}
