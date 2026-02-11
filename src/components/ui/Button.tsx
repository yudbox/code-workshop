import { ButtonHTMLAttributes, ReactNode } from 'react';

/**
 * Design System - Button Component
 * 
 * Варианты:
 * - primary: Основное действие (синий)
 * - secondary: Вторичное действие (фиолетовый)
 * - ghost: Прозрачная кнопка
 * - danger: Опасное действие (красный)
 */

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  children,
  className = '',
  ...props
}: ButtonProps) {
  // Базовые стили для всех кнопок
  const baseStyles =
    'inline-flex items-center justify-center font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed';

  // Варианты стилей
  const variants = {
    primary:
      'bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-500 shadow-md hover:shadow-lg',
    secondary:
      'bg-secondary-600 text-white hover:bg-secondary-700 focus:ring-secondary-500 shadow-md hover:shadow-lg',
    ghost:
      'bg-transparent text-primary-600 hover:bg-primary-50 focus:ring-primary-500',
    danger:
      'bg-error text-white hover:bg-red-600 focus:ring-error shadow-md hover:shadow-lg',
  };

  // Размеры
  const sizes = {
    sm: 'px-3 py-1.5 text-sm rounded-md',
    md: 'px-md py-sm text-base rounded-lg',
    lg: 'px-lg py-md text-lg rounded-xl',
  };

  return (
    <button
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
