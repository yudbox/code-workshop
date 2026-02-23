import { useState, useCallback } from "react";
import type { User } from "@/app/task-1-autocomplete/_types";
import { KeyboardKey } from "@/app/task-1-autocomplete/_types";

interface UseKeyboardNavigationProps {
  results: User[];
  isOpen: boolean;
  onSelect: (user: User) => void;
  onClose: () => void;
}

interface UseKeyboardNavigationReturn {
  selectedIndex: number;
  handleKeyDown: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  setSelectedIndex: (index: number) => void;
}

/**
 * Custom hook for keyboard navigation in autocomplete
 * @param props - Configuration object
 * @returns Selected index, keyboard handler, and setter
 */
export function useKeyboardNavigation({
  results,
  isOpen,
  onSelect,
  onClose,
}: UseKeyboardNavigationProps): UseKeyboardNavigationReturn {
  const [selectedIndex, setSelectedIndex] = useState(-1);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (!isOpen || results.length === 0) return;

      switch (e.key) {
        case KeyboardKey.ArrowDown:
          e.preventDefault();
          setSelectedIndex((prev) =>
            prev < results.length - 1 ? prev + 1 : prev,
          );
          break;

        case KeyboardKey.ArrowUp:
          e.preventDefault();
          setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1));
          break;

        case KeyboardKey.Enter:
          e.preventDefault();
          if (selectedIndex >= 0 && selectedIndex < results.length) {
            onSelect(results[selectedIndex]);
          }
          break;

        case KeyboardKey.Escape:
          e.preventDefault();
          onClose();
          setSelectedIndex(-1);
          break;
      }
    },
    [isOpen, results, selectedIndex, onSelect, onClose],
  );

  return { selectedIndex, handleKeyDown, setSelectedIndex };
}
