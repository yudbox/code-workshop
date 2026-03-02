"use client";

import { useState } from "react";
import { useFetch } from "@/hooks";

interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  username: string;
}

const API_URL = "https://jsonplaceholder.typicode.com/users";
const INVALID_URL = "https://jsonplaceholder.typicode.com/invalid-endpoint-404";

/**
 * Test Component: TestRetry
 * Демонстрация работы retry механизма с exponential backoff
 */
function TestRetry() {
  const { error, isLoading } = useFetch<User[]>(INVALID_URL, {
    retry: 3, // 3 попытки
    retryDelay: 1000, // ✅ Базовая задержка 1s (exponential: 1s → 2s → 4s)
  });

  return (
    <div className="bg-orange-50 border border-orange-300 rounded p-3 mb-3">
      <h4 className="font-semibold text-sm mb-2">
        🧪 Test: Retry Logic (3 attempts)
      </h4>
      <p className="text-xs text-gray-600 mb-2">
        💡 Delays: 1s → 2s → 4s (exponential backoff)
      </p>
      {isLoading && (
        <div className="text-sm text-gray-600 animate-pulse">
          ⏳ Retrying... (check console for retry logs)
        </div>
      )}
      {error && (
        <div className="text-sm text-red-600">
          ❌ Failed after 4 attempts: {error.message}
        </div>
      )}
    </div>
  );
}

/**
 * Demo 1: Основной список пользователей
 * Первый запрос - данные загружаются с API
 */
export function UsersList() {
  const [showRetryTest, setShowRetryTest] = useState(false);
  const { data, error, isLoading, refetch } = useFetch<User[]>(API_URL, {
    cacheTime: 60 * 1000, // 1 минута для демо
  });

  return (
    <div className="bg-white rounded-lg shadow p-6 mb-4">
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Demo 1: Users List</h2>
        <div className="flex gap-2">
          <button
            onClick={() => setShowRetryTest(!showRetryTest)}
            className="px-3 py-1 bg-orange-600 text-white rounded hover:bg-orange-700 text-sm"
          >
            {showRetryTest ? "❌ Hide" : "🧪 Test Retry"}
          </button>
          <button
            onClick={refetch}
            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            🔄 Refetch
          </button>
        </div>
      </div>

      {/* TestRetry Component */}
      {showRetryTest && <TestRetry />}

      {isLoading && <div className="text-gray-600">⏳ Loading users...</div>}

      {error && (
        <div className="text-red-600 bg-red-50 p-3 rounded">
          ❌ Error: {error.message}
        </div>
      )}

      {data && (
        <div className="space-y-2">
          <p className="text-gray-600 mb-2">📦 Total users: {data.length}</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-64 overflow-y-auto">
            {data.slice(0, 6).map((user: User) => (
              <div key={user.id} className="border p-2 rounded text-sm">
                <div className="font-semibold">{user.name}</div>
                <div className="text-gray-600">{user.email}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
