import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <nav className="flex items-center justify-between h-16">
          <Link
            href="/"
            className="text-xl font-semibold text-gray-900 hover:text-gray-600 transition-colors"
          >
            LiveCoding Practice
          </Link>
          <div className="flex items-center gap-8">
            <Link
              href="/users"
              className="text-sm text-gray-700 hover:text-gray-900 transition-colors font-medium"
            >
              Users
            </Link>
            <div className="flex items-center gap-6 border-l border-gray-200 pl-8">
              <Link
                href="/task-1-autocomplete"
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Autocomplete
              </Link>
              <Link
                href="/task-2-infinite-scroll"
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Infinite Scroll
              </Link>
              <Link
                href="/task-3-complex-form"
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Complex Form
              </Link>
              <Link
                href="/task-4-realtime-dashboard"
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Dashboard
              </Link>
              <Link
                href="/task-5-custom-hook"
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Custom Hook
              </Link>
              <Link
                href="/task-6-filter-sort"
                className="text-sm text-gray-600 hover:text-gray-900 transition-colors"
              >
                Filter & Sort
              </Link>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
