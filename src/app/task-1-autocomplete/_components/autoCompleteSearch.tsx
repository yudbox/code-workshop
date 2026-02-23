"use client";

import { useState, useRef, useEffect } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import { useUserSearch } from "@/hooks/useUserSearch";
import { useKeyboardNavigation } from "@/hooks/useKeyboardNavigation";
import { UserResultItem } from "./UserResultItem";
import type { User } from "../_types";

const DEBOUNCE_DELAY = 300;

export function AutoCompleteSearch() {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  const debouncedQuery = useDebounce(query, DEBOUNCE_DELAY);
  const { results, isLoading, error } = useUserSearch(debouncedQuery);

  const handleSelectUser = (user: User) => {
    setQuery(user.name);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleClose = () => {
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const { selectedIndex, handleKeyDown, setSelectedIndex } =
    useKeyboardNavigation({
      results,
      isOpen,
      onSelect: handleSelectUser,
      onClose: handleClose,
    });

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setIsOpen(false);
      return;
    }
    if (results.length > 0) {
      setIsOpen(true);
      setSelectedIndex(-1);
    }
  }, [debouncedQuery, results, setSelectedIndex]);

  useEffect(() => {
    if (selectedIndex >= 0 && resultsRef.current) {
      const selectedElement = resultsRef.current.children[
        selectedIndex
      ] as HTMLElement;
      selectedElement?.scrollIntoView({
        block: "nearest",
        behavior: "smooth",
      });
    }
  }, [selectedIndex]);

  return (
    <div className="max-w-2xl mx-auto p-4">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setIsOpen(true)}
          placeholder="Search users... (Use ↑↓ to navigate, Enter to select, Esc to close)"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          aria-label="Search users"
          aria-autocomplete="list"
          aria-controls="search-results"
          aria-expanded={isOpen}
        />

        {isLoading && (
          <div className="absolute right-3 top-3">
            <div className="animate-spin h-5 w-5 border-2 border-primary-500 border-t-transparent rounded-full" />
          </div>
        )}
      </div>

      {error && (
        <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded-lg text-red-600">
          {error}
        </div>
      )}

      {isOpen && results.length > 0 && (
        <div
          ref={resultsRef}
          id="search-results"
          role="listbox"
          className="mt-2 border border-gray-200 rounded-lg divide-y max-h-96 overflow-y-auto shadow-lg"
        >
          {results.map((user, index) => (
            <UserResultItem
              key={user.id}
              user={user}
              isSelected={selectedIndex === index}
              onSelect={handleSelectUser}
              query={debouncedQuery}
            />
          ))}
        </div>
      )}

      {!isLoading &&
        isOpen &&
        debouncedQuery &&
        results.length === 0 &&
        !error && (
          <div className="mt-4 p-8 text-center text-gray-500 border border-gray-200 rounded-lg">
            No users found for "{debouncedQuery}"
          </div>
        )}

      <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-2">
          Keyboard Shortcuts:
        </h3>
        <ul className="text-sm text-blue-700 space-y-1">
          <li>
            • <kbd className="px-2 py-1 bg-white rounded">↓</kbd> Navigate down
          </li>
          <li>
            • <kbd className="px-2 py-1 bg-white rounded">↑</kbd> Navigate up
          </li>
          <li>
            • <kbd className="px-2 py-1 bg-white rounded">Enter</kbd> Select
            user
          </li>
          <li>
            • <kbd className="px-2 py-1 bg-white rounded">Esc</kbd> Close
            results
          </li>
        </ul>
      </div>
    </div>
  );
}
