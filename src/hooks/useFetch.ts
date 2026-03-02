/**
 * ПЛАН СОЗДАНИЯ useFetch: ОТ ПРОСТОГО К СЛОЖНОМУ
 *
 * Уровень 1: Базовый fetch (10 мин)
 *   - useState для data, error, isLoading
 *   - useEffect делает fetch при mount
 *
 * Уровень 2: TypeScript generics (5 мин)
 *   - useFetch<T>(url) для типизации response
 *   - Интерфейсы UseFetchOptions<T>, UseFetchResult<T>
 *
 * Уровень 3: AbortController cleanup (10 мин)
 *   - Создаем AbortController перед запросом
 *   - Отменяем при unmount/смене URL
 *   - Проверка isMounted перед setState
 *
 * Уровень 4: Retry logic (15 мин)
 *   - Цикл с попытками: for (attempt = 0; attempt <= retry; attempt++)
 *   - Exponential backoff: 1s → 2s → 4s → 8s
 *   - Опция retry: number
 *
 * Уровень 5: In-memory cache (20 мин)
 *   - Глобальный Map<string, {data, timestamp}>
 *   - Проверка TTL (time-to-live)
 *   - Опция cacheTime: number
 *
 * Уровень 6: Request deduplication (20 мин)
 *   - Второй Map<string, Promise<T>> для активных запросов
 *   - Если запрос уже идет → ждем его
 *   - 2 компонента = 1 API запрос
 *
 * Уровень 7: Manual refetch (10 мин)
 *   - Функция refetch() очищает кеш
 *   - Делает новый запрос с ignoreCache=true
 *
 * Уровень 8: Auto-refetch interval (15 мин)
 *   - Второй useEffect с setInterval
 *   - Опция refetchInterval: number
 *   - Автообновление каждые N секунд
 *
 * Уровень 9: Enabled flag (5 мин)
 *   - Опция enabled: boolean
 *   - Условный запрос для зависимых данных
 *
 * Уровень 10: Callbacks (10 мин)
 *   - onSuccess(data) и onError(error)
 *   - Side effects: toast, analytics
 *
 * Уровень 11: Cache manager (15 мин)
 *   - Инкапсуляция логики: get, set, clear, getInFlight, setInFlight
 *   - Debug метод для отладки
 *
 * ИТОГОВАЯ СЛОЖНОСТЬ:
 * Junior: Уровень 1-3 (базовый fetch + TypeScript + cleanup)
 * Middle: Уровень 4-6 (retry + cache + deduplication)
 * Middle+: Уровень 7-9 (refetch + intervals + enabled)
 * Senior: Уровень 10-11 (callbacks + architecture)
 *
 * Общее время: ~2.5 часа от нуля до production-ready
 */

import { useState, useEffect, useRef } from "react";

interface UseFetchOptions<T> {
  cacheTime?: number;
  retry?: number;
  retryDelay?: number; // ✅ Базовая задержка в мс (минимум 1000мс). Если undefined - retry выключен
  enabled?: boolean;
  refetchInterval?: number;
}

interface UseFetchResult<T> {
  data: T | null;
  error: Error | null;
  isLoading: boolean;
  refetch: () => Promise<void>;
}

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

export function useFetch<T>(
  url: string,
  options: UseFetchOptions<T> = {},
): UseFetchResult<T> {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<Error | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    controllerRef.current?.abort(); // Отменяем предыдущий
    controllerRef.current = new AbortController();
    const fetchData = async () => {
      const { retry: retryOption = 3, retryDelay } = options;

      // ✅ Проверяем retryDelay:
      // - undefined или < 1000мс → retry выключен (retry = 0)
      // - >= 1000мс → retry включен
      const retry = !retryDelay || retryDelay < 1000 ? 0 : retryOption;

      let lastError: Error | null = null;
      setIsLoading(true);
      setError(null);
      for (let attempt = 0; attempt <= retry; attempt++) {
        try {
          const res = await fetch(url, {
            signal: controllerRef.current?.signal,
          });
          if (!res.ok) {
            throw new Error(`HTTP ${res.status}`);
          }

          const json = (await res.json()) as T;

          setData(json);
          setIsLoading(false);
          return; // ✅ Успех - выходим из loop
        } catch (error) {
          if ((error as Error)?.name === "AbortError") {
            setIsLoading(false);
            return;
          }
          lastError = error as Error;

          // ✅ Retry с exponential backoff (только если retry > 0)
          if (attempt < retry) {
            // ✅ Exponential backoff: retryDelay * 2^attempt, max 30s
            const delay = Math.min(retryDelay! * 2 ** attempt, 30000);
            console.log(`⏳ Retry ${attempt + 1}/${retry} after ${delay}ms...`);
            await new Promise((resolve) => setTimeout(resolve, delay));
          }
        }
      }
      setData(null);
      setError(lastError as Error);
      setIsLoading(false);
    };
    fetchData();

    return () => {
      controllerRef.current?.abort();
    };
  }, [url]); // ✅ Только url в dependencies, options в ref

  return {
    data,
    error,
    isLoading,
    refetch: async () => {},
  };
}
