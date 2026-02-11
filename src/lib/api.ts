import { User } from "@/types/user";

/**
 * Fetch users from the API
 * Used in Server Components for SSR
 */
export async function fetchUsers(): Promise<User[]> {
  const response = await fetch("https://jsonplaceholder.typicode.com/users", {
    cache: "no-store", // Equivalent to SSR getServerSideProps
  });

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  return response.json();
}
