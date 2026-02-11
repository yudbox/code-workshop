import Link from "next/link";
import { Button } from "@/components/ui";

/**
 * ✅ AFTER: Используем Design System
 * - Button компонент вместо голого Link
 * - primary-600 вместо blue-600
 * - Консистентные стили
 */

export default function Header() {
  return (
    <header className="bg-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav className="flex items-center justify-between">
          <Link
            href="/"
            className="text-2xl font-bold text-gray-900 hover:text-primary-600 transition-colors"
          >
            My App
          </Link>
          <Link href="/users">
            <Button variant="primary">Users Page</Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
