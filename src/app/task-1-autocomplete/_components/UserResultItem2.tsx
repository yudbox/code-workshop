import type { User } from "../_types";
import { getHighlightedParts } from "@/lib/searchUtils";

interface UserResultItemProps {
  user: User;
  // isSelected: boolean;
  // onSelect: (user: User) => void;
  query: string;
}

/**
 * Individual user result item with highlighting
 */
export function UserResultItem2({
  user,
  // isSelected,
  // onSelect,
  query,
}: UserResultItemProps) {
  // const nameParts = getHighlightedParts(user.name, query);

  return (
    <div
      role="option"
      // aria-selected={isSelected}
      // onClick={() => onSelect(user)}
      // className={`p-4 cursor-pointer transition-colors ${
      //   isSelected
      //     ? "bg-primary-100 border-l-4 border-primary-500"
      //     : "hover:bg-gray-50"
      // }`}
      className={`p-4 cursor-pointer transition-colors ${"hover:bg-gray-50"}`}
    >
      <div className="font-semibold text-gray-900">{user.name}</div>
      {/* <div className="font-semibold text-gray-900">
        {nameParts.map((part, index) =>
          part.highlight ? (
            <mark key={index} className="bg-yellow-200 text-gray-900 font-bold">
              {part.text}
            </mark>
          ) : (
            <span key={index}>{part.text}</span>
          ),
        )}
      </div> */}
      <div className="text-sm text-gray-600">{user.email}</div>
      <div className="text-xs text-gray-400">@{user.username}</div>
    </div>
  );
}
