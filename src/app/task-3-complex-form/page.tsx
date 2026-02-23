/**
 * ЗАДАНИЕ 3: Complex Form с Validation и Nested Fields
 *
 * Время: 40-50 минут
 * Сложность: ⭐⭐⭐⭐
 *
 * Описание:
 * Создать форму заказа с динамическими полями и валидацией
 *
 * Требования:
 * - Динамическое добавление/удаление items (товаров)
 * - Real-time validation:
 *   * Email (формат)
 *   * Phone (формат: +380XXXXXXXXX)
 *   * Card number (16 цифр, форматирование)
 * - Conditional fields:
 *   * Если выбран тип доставки "Курьер" - показать поля адреса
 *   * Если "Самовывоз" - показать список точек выдачи
 * - Auto-save в localStorage каждые 2 секунды
 * - Submit с optimistic updates
 * - Предупреждение о несохраненных изменениях при уходе со страницы
 *
 * Структура формы:
 * {
 *   customerName: string;
 *   email: string;
 *   phone: string;
 *   deliveryType: 'courier' | 'pickup';
 *   address?: { street: string; city: string; zip: string };
 *   pickupPoint?: string;
 *   items: Array<{ name: string; quantity: number; price: number }>;
 *   paymentMethod: 'card' | 'cash';
 *   cardNumber?: string;
 * }
 *
 * Что проверяется:
 * - React Hook Form / Formik или custom form logic
 * - Zod / Yup validation
 * - Complex state management
 * - TypeScript types и generics
 * - UX patterns (dirty state, beforeunload)
 * - localStorage integration
 */

"use client";

export default function Task3ComplexFormPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Task 3: Complex Form</h1>

      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600 mb-4">
          Реализуйте сложную форму заказа с валидацией
        </p>

        {/* Ваш код здесь */}
      </div>
    </div>
  );
}
