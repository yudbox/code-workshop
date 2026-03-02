"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

export default function Header() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen((prev) => !prev);
  };

  useEffect(() => {
    document.body.style.overflow = isMobileMenuOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isMobileMenuOpen]);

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

          {/* Burger Button - visible on mobile only */}
          <button
            type="button"
            onClick={toggleMobileMenu}
            className="lg:hidden z-50 p-2 text-gray-600 hover:text-gray-900 transition-colors"
            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          >
            {isMobileMenuOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>

          {/* Desktop Navigation - hidden on mobile */}
          <div className="hidden lg:flex items-center gap-8">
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

          {/* Mobile Navigation Overlay */}
          {isMobileMenuOpen && (
            <div
              className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
              onClick={toggleMobileMenu}
            />
          )}

          {/* Mobile Navigation Drawer */}
          <div
            className={`fixed top-0 right-0 h-full w-4/5 sm:w-2/3 md:w-1/2 bg-white shadow-xl z-50 transform transition-transform duration-300 ease-in-out lg:hidden ${
              isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
            }`}
          >
            <div className="flex flex-col h-full overflow-y-auto">
              {/* Mobile Menu Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Navigation
                </h2>
                <button
                  type="button"
                  onClick={toggleMobileMenu}
                  className="p-2 text-gray-600 hover:text-gray-900 transition-colors"
                  aria-label="Close menu"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Mobile Menu Content */}
              <div className="flex flex-col p-6 gap-6">
                <Link
                  href="/users"
                  className="text-base text-gray-700 hover:text-gray-900 transition-colors font-medium"
                  onClick={toggleMobileMenu}
                >
                  Users
                </Link>

                <div className="border-t border-gray-200 pt-6">
                  <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                    Tasks
                  </h3>
                  <div className="flex flex-col gap-4">
                    <Link
                      href="/task-1-autocomplete"
                      className="text-base text-gray-600 hover:text-gray-900 transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      Autocomplete
                    </Link>
                    <Link
                      href="/task-2-infinite-scroll"
                      className="text-base text-gray-600 hover:text-gray-900 transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      Infinite Scroll
                    </Link>
                    <Link
                      href="/task-3-complex-form"
                      className="text-base text-gray-600 hover:text-gray-900 transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      Complex Form
                    </Link>
                    <Link
                      href="/task-4-realtime-dashboard"
                      className="text-base text-gray-600 hover:text-gray-900 transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/task-5-custom-hook"
                      className="text-base text-gray-600 hover:text-gray-900 transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      Custom Hook
                    </Link>
                    <Link
                      href="/task-6-filter-sort"
                      className="text-base text-gray-600 hover:text-gray-900 transition-colors"
                      onClick={toggleMobileMenu}
                    >
                      Filter & Sort
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}
