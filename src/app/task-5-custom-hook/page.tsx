/**
 * ЗАДАНИЕ 5: Custom Hook для API с Caching и Retry Logic
 *
 * Время: 30-40 минут
 * Сложность: ⭐⭐⭐⭐
 *
 * Описание:
 * Создать универсальный useFetch hook с продвинутыми возможностями
 *
 * Требования:
 * - Caching результатов (in-memory или localStorage)
 * - Cache invalidation по TTL (time to live)
 * - Retry logic (3 попытки с exponential backoff: 1s, 2s, 4s)
 * - Request deduplication:
 *   * Если два компонента одновременно запрашивают один и тот же URL
 *   * Должен выполниться только один запрос
 * - TypeScript generics для типизации response
 * - AbortController для отмены запросов при unmount
 * - Options:
 *   * enabled: boolean (выполнять запрос или нет)
 *   * refetchInterval: number (auto-refetch каждые N ms)
 *   * onSuccess, onError callbacks
 *
 * Signature:
 * ```typescript
 * const { data, error, isLoading, refetch } = useFetch<User[]>(
 *   '/api/users',
 *   {
 *     cacheTime: 5 * 60 * 1000, // 5 минут
 *     retry: 3,
 *     retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
 *     enabled: true,
 *     refetchInterval: 0,
 *     onSuccess: (data) => console.log('Success!', data),
 *     onError: (error) => console.error('Error!', error),
 *   }
 * );
 * ```
 *
 * Демонстрация:
 * - Создайте 2-3 компонента, использующих useFetch с одним URL
 * - Покажите, что запрос выполняется только один раз
 * - Покажите работу cache (второй компонент получает данные из кеша)
 * - Покажите retry при ошибке (используйте неверный URL)
 *
 * Что проверяется:
 * - Advanced React patterns
 * - TypeScript generics и conditional types
 * - AbortController и cleanup
 * - Cache strategies и data structures
 * - Error handling и retry patterns
 * - Может сравниваться с TanStack Query/SWR
 */

/**
 * ЗАДАНИЕ 5: Custom Hook для API с Caching и Retry Logic ✅
 *
 * Реализация: useFetch hook - все в одном файле!
 *
 * Features (все в useFetch.ts):
 * ✅ In-memory caching с TTL
 * ✅ Request deduplication
 * ✅ Retry logic с exponential backoff
 * ✅ AbortController для cleanup
 * ✅ Auto-refetch по интервалу
 * ✅ TypeScript generics
 * ✅ onSuccess/onError callbacks
 *
 * Демонстрация:
 * 1. UsersList - основной список (первый запрос)
 * 2. UsersCount - получает данные из кеша (deduplication)
 * 3. UsersWithError - демонстрирует retry logic
 * 4. UsersAutoRefetch - авто-обновление каждые 10 секунд
 */

import { UsersList } from "./UsersList";
import { UsersCount } from "./UsersCount";
import { UsersWithError } from "./UsersWithError";
import { UsersAutoRefetch } from "./UsersAutoRefetch";

/**
 * Главная страница с демонстрациями
 */
export default function Task5CustomHookPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">
          Task 5: Custom useFetch Hook ✅
        </h1>
        <p className="text-gray-600 mb-4">
          Универсальный hook для API запросов -{" "}
          <strong>все в одном файле!</strong>
        </p>

        {/* Features */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <h3 className="font-bold mb-2">✨ Features (все в useFetch.ts):</h3>
          <ul className="grid grid-cols-2 gap-2 text-sm">
            <li>✅ In-memory caching с TTL</li>
            <li>✅ Request deduplication</li>
            <li>✅ Retry с exponential backoff</li>
            <li>✅ AbortController cleanup</li>
            <li>✅ Auto-refetch интервал</li>
            <li>✅ TypeScript generics</li>
          </ul>
        </div>
      </div>

      {/* Demos */}
      <div className="space-y-4">
        <UsersList />
        {/* <UsersCount />
        <UsersWithError />
        <UsersAutoRefetch /> */}
      </div>

      {/* Instructions */}
      <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="font-bold mb-2">🧪 Testing Instructions:</h3>
        <ol className="list-decimal list-inside space-y-2 text-sm text-gray-700">
          <li>
            <strong>Cache & Deduplication:</strong> Обрати внимание на console -
            Demo 1 делает запрос, Demo 2 получает данные из кеша
          </li>
          <li>
            <strong>Retry Logic:</strong> Нажми кнопку в Demo 3 - увидишь 3
            retry попытки с задержкой 1s, 2s, 4s
          </li>
          <li>
            <strong>Auto Refetch:</strong> Запусти Demo 4 - данные будут
            обновляться каждые 10 секунд
          </li>
          <li>
            <strong>Manual Refetch:</strong> Нажми "🔄 Refetch" в Demo 1 - кеш
            очистится и запрос выполнится заново
          </li>
        </ol>
      </div>
    </div>
  );
}
