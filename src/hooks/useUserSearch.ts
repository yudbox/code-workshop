import { useState, useEffect, useRef } from "react";
import type { User } from "@/app/task-1-autocomplete/_types";
import { filterUsersByQuery } from "@/lib/searchUtils";

const API_ENDPOINT = "https://jsonplaceholder.typicode.com/users";

interface UseUserSearchReturn {
  results: User[];
  isLoading: boolean;
  error: string | null;
}

/**
 * Custom hook for fetching and filtering users
 * @param debouncedQuery - Debounced search query
 * @returns Search results, loading state, and error
 */
export function useUserSearch(debouncedQuery: string): UseUserSearchReturn {
  const [results, setResults] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Кеш: Map<query, results>
  const cache = useRef<Map<string, User[]>>(new Map());

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setError(null);
      return;
    }

    // Проверяем кеш
    if (cache.current.has(debouncedQuery)) {
      console.log("✅ Cache HIT:", debouncedQuery);
      setResults(cache.current.get(debouncedQuery)!);
      return; // Не делаем fetch!
    }

    const fetchUsers = async () => {
      console.log("🌐 Cache MISS - fetching:", debouncedQuery);
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(API_ENDPOINT);

        if (!response.ok) {
          throw new Error("Failed to fetch users");
        }

        const data: User[] = await response.json();
        const filtered = filterUsersByQuery(data, debouncedQuery);

        // Сохраняем в кеш
        cache.current.set(debouncedQuery, filtered);

        setResults(filtered);
      } catch (err) {
        setError(err instanceof Error ? err.message : "An error occurred");
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [debouncedQuery]);

  return { results, isLoading, error };
}
