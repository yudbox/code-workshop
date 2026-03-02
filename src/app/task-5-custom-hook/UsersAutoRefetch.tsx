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

/**
 * Demo 4: Auto Refetch
 * Автоматическое обновление каждые 10 секунд
 */
export function UsersAutoRefetch() {
  const [enabled, setEnabled] = useState(false);
  const { data, isLoading } = useFetch<User[]>(API_URL, {
    enabled,
    refetchInterval: enabled ? 10000 : 0, // 10 секунд
  });

  return (
    <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-4">
      <h2 className="text-xl font-bold mb-2">Demo 4: Auto Refetch</h2>
      <p className="text-gray-600 text-sm mb-3">
        💡 Автоматическое обновление каждые 10 секунд (check console)
      </p>

      <button
        onClick={() => setEnabled(!enabled)}
        className={`px-4 py-2 rounded text-white mb-3 ${
          enabled
            ? "bg-red-600 hover:bg-red-700"
            : "bg-purple-600 hover:bg-purple-700"
        }`}
      >
        {enabled ? "⏸️ Stop Auto-Refetch" : "▶️ Start Auto-Refetch"}
      </button>

      {enabled && (
        <div className="text-sm text-gray-600">
          ⏰ Refetching every 10 seconds...
        </div>
      )}

      {isLoading && <div className="text-gray-600">⏳ Loading...</div>}

      {data && (
        <div className="text-lg font-semibold text-purple-700">
          👥 {data.length} users (Last updated:{" "}
          {new Date().toLocaleTimeString()})
        </div>
      )}
    </div>
  );
}
