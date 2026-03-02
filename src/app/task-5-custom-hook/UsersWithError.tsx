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

/**
 * Demo 3: Ошибка с Retry Logic
 * Неверный URL для демонстрации retry с exponential backoff
 */
export function UsersWithError() {
  const [enabled, setEnabled] = useState(false);
  const { error, isLoading } = useFetch<User[]>(
    "https://jsonplaceholder.typicode.com/invalid-endpoint",
    {
      enabled,
      retry: 3,
      retryDelay: 1000, // ✅ Базовая задержка 1s (exponential: 1s → 2s → 4s)
    },
  );

  return (
    <div className="bg-orange-50 border border-orange-200 rounded-lg p-6 mb-4">
      <h2 className="text-xl font-bold mb-2">Demo 3: Error Handling & Retry</h2>
      <p className="text-gray-600 text-sm mb-3">
        💡 Неверный URL → 3 retry попытки с exponential backoff
      </p>

      <button
        onClick={() => setEnabled(!enabled)}
        className="px-4 py-2 bg-orange-600 text-white rounded hover:bg-orange-700 mb-3"
      >
        {enabled ? "⏸️ Stop" : "▶️ Trigger Error (check console)"}
      </button>

      {isLoading && (
        <div className="text-gray-600">
          ⏳ Retrying... (check console for retry attempts)
        </div>
      )}

      {error && (
        <div className="text-red-600 bg-red-100 p-3 rounded">
          ❌ Final Error: {error.message}
        </div>
      )}
    </div>
  );
}
