import type { Meta, StoryObj } from "@storybook/react";
import { Card } from "./Card";

/**
 * Card компонент из Design System
 *
 * Универсальный контейнер для контента.
 * Используется для группировки связанной информации.
 */
const meta = {
  title: "UI/Card",
  component: Card,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    hover: {
      control: "boolean",
      description: "Добавить hover эффект",
    },
  },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Базовая карточка
 */
export const Default: Story = {
  args: {
    children: (
      <div>
        <h3 className="text-xl font-bold mb-2">Card Title</h3>
        <p className="text-gray-600">
          This is a basic card with some content inside.
        </p>
      </div>
    ),
  },
};

/**
 * Карточка с hover эффектом
 */
export const WithHover: Story = {
  args: {
    hover: true,
    children: (
      <div>
        <h3 className="text-xl font-bold mb-2">Hover Me!</h3>
        <p className="text-gray-600">
          This card has a hover effect. Try moving your mouse over it.
        </p>
      </div>
    ),
  },
};

/**
 * Карточка с изображением
 */
export const WithImage: Story = {
  args: {
    hover: true,
    children: (
      <div>
        <div className="w-full h-40 bg-gradient-to-r from-primary-400 to-secondary-400 rounded-md mb-4" />
        <h3 className="text-xl font-bold mb-2">Beautiful Card</h3>
        <p className="text-gray-600">Card with a gradient header</p>
      </div>
    ),
  },
};

/**
 * Карточка пользователя (пример)
 */
export const UserCard: Story = {
  args: {
    hover: true,
    children: (
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 bg-primary-500 rounded-full flex items-center justify-center text-white font-bold text-2xl">
          JD
        </div>
        <div>
          <h3 className="text-xl font-bold">John Doe</h3>
          <p className="text-gray-600 text-sm">john.doe@example.com</p>
          <p className="text-gray-500 text-xs mt-2">Software Engineer</p>
        </div>
      </div>
    ),
  },
};

/**
 * Несколько карточек в сетке
 */
export const CardGrid: Story = {
  args: {
    children: "Card content",
  },
  render: () => (
    <div className="grid grid-cols-3 gap-4 max-w-4xl">
      <Card hover>
        <h3 className="font-bold">Card 1</h3>
        <p className="text-sm text-gray-600">Some content</p>
      </Card>
      <Card hover>
        <h3 className="font-bold">Card 2</h3>
        <p className="text-sm text-gray-600">Some content</p>
      </Card>
      <Card hover>
        <h3 className="font-bold">Card 3</h3>
        <p className="text-sm text-gray-600">Some content</p>
      </Card>
    </div>
  ),
};
