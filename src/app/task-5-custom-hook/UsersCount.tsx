"use client";

import { useFetch } from "@/hooks";

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  username: string;
}

const API_URL = "https://jsonplaceholder.typicode.com/users";

/**
 * Demo 2: Счетчик пользователей (Request Deduplication)
 * Использует тот же URL - должен получить данные из кеша или in-flight request
 */
export function UsersCount() {
  const { data, isLoading } = useFetch<User[]>(API_URL);

  return (
    <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-4">
      <h2 className="text-xl font-bold mb-2">
        Demo 2: Users Count (Cache/Deduplication)
      </h2>
      <p className="text-gray-600 text-sm mb-3">
        💡 Использует тот же URL - должен получить данные из кеша
      </p>

      {isLoading ? (
        <div className="text-gray-600">⏳ Loading...</div>
      ) : data ? (
        <div className="text-3xl font-bold text-green-700">
          👥 {data.length} users
        </div>
      ) : null}
    </div>
  );
}
