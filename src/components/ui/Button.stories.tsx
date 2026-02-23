import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";

/**
 * Button компонент из Design System
 *
 * Базовый UI компонент для всех действий в приложении.
 * Поддерживает разные варианты и размеры.
 */
const meta = {
  title: "UI/Button",
  component: Button,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "ghost", "danger"],
      description: "Вариант отображения кнопки",
    },
    size: {
      control: "select",
      options: ["sm", "md", "lg"],
      description: "Размер кнопки",
    },
    disabled: {
      control: "boolean",
      description: "Отключить кнопку",
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Primary кнопка - основное действие
 */
export const Primary: Story = {
  args: {
    variant: "primary",
    children: "Primary Button",
  },
};

/**
 * Secondary кнопка - вторичное действие
 */
export const Secondary: Story = {
  args: {
    variant: "secondary",
    children: "Secondary Button",
  },
};

/**
 * Ghost кнопка - минимальный стиль
 */
export const Ghost: Story = {
  args: {
    variant: "ghost",
    children: "Ghost Button",
  },
};

/**
 * Danger кнопка - опасное действие
 */
export const Danger: Story = {
  args: {
    variant: "danger",
    children: "Delete",
  },
};

/**
 * Маленький размер
 */
export const Small: Story = {
  args: {
    size: "sm",
    variant: "primary",
    children: "Small Button",
  },
};

/**
 * Средний размер (по умолчанию)
 */
export const Medium: Story = {
  args: {
    size: "md",
    variant: "primary",
    children: "Medium Button",
  },
};

/**
 * Большой размер
 */
export const Large: Story = {
  args: {
    size: "lg",
    variant: "primary",
    children: "Large Button",
  },
};

/**
 * Отключенная кнопка
 */
export const Disabled: Story = {
  args: {
    variant: "primary",
    children: "Disabled Button",
    disabled: true,
  },
};

/**
 * Все варианты вместе
 */
export const AllVariants: Story = {
  args: {
    children: "Button",
  },
  render: () => (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="danger">Danger</Button>
      </div>
      <div className="flex gap-2 items-center">
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </div>
    </div>
  ),
};
