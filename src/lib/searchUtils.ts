import type { User } from "@/app/task-1-autocomplete/_types";

/**
 * Filters users by search query (case-insensitive)
 * @param users - Array of users to filter
 * @param query - Search query string
 * @returns Filtered array of users
 */
export function filterUsersByQuery(users: User[], query: string): User[] {
  const lowercaseQuery = query.toLowerCase();
  return users.filter((user) =>
    user.name.toLowerCase().includes(lowercaseQuery),
  );
}

/**
 * Highlights matching text in a string
 * @param text - Text to search in
 * @param query - Query to highlight
 * @returns Array of text parts with highlight flag
 */
export function getHighlightedParts(
  text: string,
  query: string,
): Array<{ text: string; highlight: boolean }> {
  if (!query.trim()) return [{ text, highlight: false }];

  const parts: Array<{ text: string; highlight: boolean }> = [];
  const regex = new RegExp(`(${query})`, "gi");
  const splits = text.split(regex);

  splits.forEach((part) => {
    if (part) {
      parts.push({
        text: part,
        highlight: part.toLowerCase() === query.toLowerCase(),
      });
    }
  });

  return parts;
}
