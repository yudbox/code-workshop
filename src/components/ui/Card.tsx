import { ReactNode } from 'react';

/**
 * Design System - Card Component
 * 
 * Универсальный контейнер для контента
 */

interface CardProps {
  children: ReactNode;
  className?: string;
  hover?: boolean;
}

export function Card({ children, className = '', hover = false }: CardProps) {
  const hoverStyles = hover
    ? 'hover:shadow-lg transition-shadow duration-200'
    : '';

  return (
    <div
      className={`bg-white rounded-lg shadow-md p-6 ${hoverStyles} ${className}`}
    >
      {children}
    </div>
  );
}
