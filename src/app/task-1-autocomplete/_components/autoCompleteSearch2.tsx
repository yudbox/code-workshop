"use client";

import { useState, useRef, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useUserSearch } from "@/hooks/useUserSearch";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { UserResultItem } from "./UserResultItem";
import type { User } from "../_types";
import { debounce } from "../_utils/debounce";
import { useDebouce } from "../_hooks/useDebounce";
import { UserResultItem2 } from "./UserResultItem2";
import { filterUsersByQuery } from "@/lib/searchUtils";

const DEBOUNCE_DELAY = 300;
const API_ENDPOINT = "https://jsonplaceholder.typicode.com/users";

interface UseUserSearchReturn {
  results: User[];
  isLoading: boolean;
  error: string | null;
}

export function AutoCompleteSearch2() {
  const [query, setQuery] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [userData, setUserData] = useState<User[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [error, setError] = useState<string | null>("");
  //   const [results, setResults] = useState([]);

  //   const handleSearch = (query: string) => {
  //     if (query) {
  //       fetchUsers(query).then(setResults);
  //     } else {
  //       setResults([]);
  //     }
  //   };

  //   const debouncedSearch = useRef(debounce(handleSearch, 300)).current;

  const debouncedQuery = useDebouce(query, DEBOUNCE_DELAY);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!debouncedQuery.trim()) {
        setUserData([]);
        setIsOpen(false);
        setError(null);
        return;
      }
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(API_ENDPOINT);

        if (!res.ok) {
          throw new Error(`HTTP error! status: ${res.status}`);
        }
        const data: User[] = await res.json();
        const filtered = filterUsersByQuery(data, debouncedQuery);
        setUserData(filtered);
        setIsOpen(true);
      } catch (error) {
        setError(
          error instanceof Error ? error.message : "Failed to fetch users",
        );
        setUserData([]);
        setIsOpen(false);
      } finally {
        setIsLoading(false);
      }
    };
    fetchUsers();
  }, [debouncedQuery]);

  // Обработчик изменения input
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    // Если очищаем input - сразу закрываем dropdown
    if (!value.trim()) {
      setIsOpen(false);
      setUserData([]);
    }
  };

  // Обработчик фокуса - открываем если есть результаты
  const handleFocus = () => {
    if (userData.length > 0 && debouncedQuery.trim()) {
      setIsOpen(true);
    }
  };

  // Обработчик blur - закрываем с задержкой (для клика по результату)
  const handleBlur = () => {
    setTimeout(() => {
      setIsOpen(false);
    }, 200);
  };

  console.log("fetched data: --------- ", userData);

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="relative">
        <input
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          value={query}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          //   onChange={(e) => debouncedSearch(e.target.value)}
          type="text"
        />

        {isLoading && (
          <div className="absolute right-3 top-3">
            <div className="animate-spin h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full" />
          </div>
        )}
      </div>
      {isOpen && (
        <div
          // ref={resultsRef}
          id="search-results"
          role="listbox"
          className="mt-2 border border-gray-200 rounded-lg divide-y max-h-96 overflow-y-auto shadow-lg"
        >
          {userData.map((user, index) => (
            <UserResultItem2
              key={user.id}
              user={user}
              // isSelected={selectedIndex === index}
              // onSelect={handleSelectUser}
              query={debouncedQuery}
            />
          ))}
        </div>
      )}
    </div>
  );
}
