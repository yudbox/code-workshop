import { fetchUsers } from "@/lib/api";
import UserListClient from "./_components/UserListClient";

export default async function UsersPage() {
  const users = await fetchUsers();

  return <UserListClient users={users} />;
}
