"use client";

import { useState, useMemo } from "react";
import { User } from "@/types/user";
import { Button, Card, Input } from "@/components/ui";

/**
 * ✅ AFTER: Используем Design System
 * - Input компонент вместо голого input
 * - Card компонент для карточек пользователей
 * - Button компонент для пагинации
 * - primary/secondary цвета вместо blue/indigo
 */

const USERS_PER_PAGE = 5;

interface UserListClientProps {
  users: User[];
}

export default function UserListClient({ users }: UserListClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  // Filter users based on search query
  const filteredUsers = useMemo(() => {
    if (!users) return [];
    if (!searchQuery.trim()) return users;

    return users.filter((user) =>
      user.name.toLowerCase().includes(searchQuery.toLowerCase()),
    );
  }, [users, searchQuery]);

  // Calculate pagination
  const totalPages = Math.ceil(filteredUsers.length / USERS_PER_PAGE);
  const startIndex = (currentPage - 1) * USERS_PER_PAGE;
  const endIndex = startIndex + USERS_PER_PAGE;
  const paginatedUsers = filteredUsers.slice(startIndex, endIndex);

  // Reset to page 1 when search changes
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  // Pagination handlers
  const handlePreviousPage = () => {
    setCurrentPage((prev) => Math.max(prev - 1, 1));
  };

  const handleNextPage = () => {
    setCurrentPage((prev) => Math.min(prev + 1, totalPages));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-secondary-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            User Directory
          </h1>
          <p className="text-lg text-gray-600">
            Browse and search through our user list
          </p>
        </div>

        {/* Search Bar */}
        <div className="mb-8 max-w-xl mx-auto">
          <Input
            type="text"
            placeholder="Search by name..."
            value={searchQuery}
            onChange={handleSearchChange}
          />
          {searchQuery && (
            <p className="text-center text-sm text-gray-600 mt-2">
              Found {filteredUsers.length} user
              {filteredUsers.length !== 1 ? "s" : ""}
            </p>
          )}
        </div>

        {/* User List */}
        {paginatedUsers.length === 0 ? (
          <div className="bg-white rounded-lg shadow-md p-12 text-center">
            <svg
              className="mx-auto h-12 w-12 text-gray-400 mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
              />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-1">
              No users found
            </h3>
            <p className="text-gray-500">Try adjusting your search query</p>
          </div>
        ) : (
          <div className="space-y-4">
            {paginatedUsers.map((user) => (
              <Card key={user.id} hover>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">
                      {user.name}
                    </h2>
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-600">
                        <span className="text-sm">📧 </span>
                        <a
                          href={`mailto:${user.email}`}
                          className="hover:text-primary-600 transition-colors ml-2"
                        >
                          {user.email}
                        </a>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <span className="text-sm">📞 </span>
                        <span className="ml-2">{user.phone}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <span className="text-sm">🏢 </span>
                        <span className="ml-2">{user.company.name}</span>
                      </div>
                      <div className="flex items-center text-gray-600">
                        <span className="text-sm">📍 </span>
                        <span className="ml-2">{user.address.city}</span>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 sm:mt-0 sm:ml-6">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-primary-100 text-primary-800">
                      @{user.username}
                    </span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {filteredUsers.length > 0 && (
          <Card className="mt-8 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{startIndex + 1}</span> to{" "}
              <span className="font-medium">
                {Math.min(endIndex, filteredUsers.length)}
              </span>{" "}
              of <span className="font-medium">{filteredUsers.length}</span>{" "}
              user{filteredUsers.length !== 1 ? "s" : ""}
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={handlePreviousPage}
                disabled={currentPage === 1}
                variant="secondary"
                size="sm"
              >
                Previous
              </Button>
              <span className="text-sm text-gray-700 px-2">
                Page <span className="font-medium">{currentPage}</span> of{" "}
                <span className="font-medium">{totalPages}</span>
              </span>
              <Button
                onClick={handleNextPage}
                disabled={currentPage === totalPages}
                variant="primary"
                size="sm"
              >
                Next
              </Button>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
