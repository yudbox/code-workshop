import type { Meta } from "@storybook/react";

const meta = {
  title: "Design System/Introduction",
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
} satisfies Meta;

export default meta;

/**
 * # 🎨 Design System
 *
 * ## Добро пожаловать в Design System!
 *
 * Это коллекция переиспользуемых UI компонентов, построенных с использованием:
 * - **Next.js 16** - React фреймворк
 * - **Tailwind CSS** - Utility-first CSS
 * - **TypeScript** - Типизация
 * - **Storybook** - Документация компонентов
 *
 * ---
 *
 * ## 📚 Компоненты
 *
 * ### UI Kit
 * Базовые строительные блоки для всего приложения:
 *
 * - **Button** - Кнопки с разными вариантами (primary, secondary, ghost, danger)
 * - **Card** - Карточки для группировки контента
 * - **Input** - Поля ввода с поддержкой label и ошибок
 *
 * ---
 *
 * ## 🎨 Design Tokens
 *
 * ### Цвета
 *
 * **Primary (Синий)** - основной цвет бренда
 * ```
 * primary-500: #0066FF
 * ```
 *
 * **Secondary (Фиолетовый)** - вторичный цвет
 * ```
 * secondary-500: #7C3AED
 * ```
 *
 * **Semantic** - семантические цвета
 * ```
 * success: #10B981
 * error: #EF4444
 * warning: #F59E0B
 * ```
 *
 * ### Spacing
 * ```
 * xs: 4px
 * sm: 8px
 * md: 16px
 * lg: 24px
 * xl: 32px
 * ```
 *
 * ---
 *
 * ## 💡 Использование
 *
 * ```tsx
 * import { Button, Card, Input } from '@/components/ui';
 *
 * function MyComponent() {
 *   return (
 *     <Card>
 *       <Input label="Email" type="email" />
 *       <Button variant="primary">Submit</Button>
 *     </Card>
 *   );
 * }
 * ```
 *
 * ---
 *
 * ## 📁 Структура проекта
 *
 * ```
 * src/
 *   lib/
 *     design-tokens/          ← Токены дизайна
 *       colors.ts
 *       spacing.ts
 *       typography.ts
 *
 *   components/
 *     ui/                     ← UI компоненты + Stories
 *       Button.tsx
 *       Button.stories.tsx    ← Документация
 *       Card.tsx
 *       Card.stories.tsx
 *       Input.tsx
 *       Input.stories.tsx
 * ```
 *
 * ---
 *
 * ## ✅ Best Practices
 *
 * ### DO (Делать):
 * - ✅ Всегда используйте компоненты из системы
 * - ✅ Используйте токены цветов (`primary-500`, не `blue-500`)
 * - ✅ Следуйте spacing системе (`p-md`, не `p-4`)
 *
 * ### DON'T (Не делать):
 * - ❌ Не создавайте голые HTML элементы
 * - ❌ Не используйте стандартные Tailwind цвета
 * - ❌ Не создавайте кастомные варианты без согласования
 *
 * ---
 *
 * ## 🚀 Начало работы
 *
 * 1. Изучите компоненты в левом меню (UI section)
 * 2. Поиграйте с Controls внизу каждого компонента
 * 3. Копируйте код из примеров
 * 4. Используйте в своем проекте!
 */
export const Introduction = {
  render: () => (
    <div className="max-w-4xl mx-auto p-8">
      <div className="text-center mb-12">
        <h1 className="text-5xl font-bold text-gray-900 mb-4">
          🎨 Design System
        </h1>
        <p className="text-xl text-gray-600">
          Коллекция переиспользуемых UI компонентов
        </p>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-12">
        <div className="p-6 bg-primary-50 rounded-lg border-2 border-primary-200">
          <div className="text-4xl mb-3">🧩</div>
          <h3 className="text-lg font-bold text-primary-900 mb-2">
            UI Components
          </h3>
          <p className="text-sm text-primary-700">
            Button, Card, Input и другие базовые компоненты
          </p>
        </div>

        <div className="p-6 bg-secondary-50 rounded-lg border-2 border-secondary-200">
          <div className="text-4xl mb-3">🎨</div>
          <h3 className="text-lg font-bold text-secondary-900 mb-2">
            Design Tokens
          </h3>
          <p className="text-sm text-secondary-700">
            Цвета, spacing, typography для консистентности
          </p>
        </div>

        <div className="p-6 bg-green-50 rounded-lg border-2 border-green-200">
          <div className="text-4xl mb-3">📚</div>
          <h3 className="text-lg font-bold text-green-900 mb-2">
            Documentation
          </h3>
          <p className="text-sm text-green-700">
            Полная документация и примеры использования
          </p>
        </div>
      </div>

      <div className="bg-gray-50 rounded-lg p-8 border-2 border-gray-200">
        <h2 className="text-2xl font-bold mb-4">💡 Quick Start</h2>
        <pre className="bg-gray-900 text-green-400 p-4 rounded-md overflow-x-auto">
          <code>{`import { Button, Card, Input } from '@/components/ui';

function MyComponent() {
  return (
    <Card>
      <Input label="Email" />
      <Button variant="primary">Submit</Button>
    </Card>
  );
}`}</code>
        </pre>
      </div>
    </div>
  ),
};
