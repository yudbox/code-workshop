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

"use client";

export default function Task5CustomHookPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Task 5: Custom useFetch Hook</h1>

      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600 mb-4">
          Создайте универсальный useFetch hook с caching и retry logic
        </p>

        {/* Ваш код здесь */}

        {/* 
          Создайте несколько компонентов-примеров:
          - UsersList (использует useFetch для /users)
          - UserProfile (использует useFetch для /users/1)
          - Покажите deduplication (два компонента, один URL)
        */}
      </div>
    </div>
  );
}
