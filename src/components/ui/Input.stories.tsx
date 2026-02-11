import type { Meta, StoryObj } from "@storybook/react";
import { Input } from "./Input";

/**
 * Input компонент из Design System
 *
 * Текстовое поле для ввода данных.
 * Поддерживает label, placeholder, ошибки и различные типы.
 */
const meta = {
  title: "UI/Input",
  component: Input,
  parameters: {
    layout: "centered",
  },
  tags: ["autodocs"],
  argTypes: {
    type: {
      control: "select",
      options: ["text", "email", "password", "number", "tel"],
      description: "Тип input",
    },
    disabled: {
      control: "boolean",
      description: "Отключить input",
    },
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Базовый input
 */
export const Default: Story = {
  args: {
    placeholder: "Enter text...",
  },
};

/**
 * Input с label
 */
export const WithLabel: Story = {
  args: {
    label: "Email Address",
    type: "email",
    placeholder: "you@example.com",
  },
};

/**
 * Input с ошибкой
 */
export const WithError: Story = {
  args: {
    label: "Password",
    type: "password",
    placeholder: "Enter password",
    error: "Password must be at least 8 characters",
  },
};

/**
 * Отключенный input
 */
export const Disabled: Story = {
  args: {
    label: "Username",
    placeholder: "johndoe",
    disabled: true,
  },
};

/**
 * Email input
 */
export const Email: Story = {
  args: {
    label: "Email",
    type: "email",
    placeholder: "you@example.com",
  },
};

/**
 * Password input
 */
export const Password: Story = {
  args: {
    label: "Password",
    type: "password",
    placeholder: "Enter your password",
  },
};

/**
 * Search input
 */
export const Search: Story = {
  args: {
    label: "Search",
    type: "text",
    placeholder: "Search users...",
  },
};

/**
 * Форма с несколькими input
 */
export const Form: Story = {
  render: () => (
    <div className="space-y-4">
      <Input label="Full Name" placeholder="John Doe" />
      <Input label="Email" type="email" placeholder="john@example.com" />
      <Input label="Password" type="password" placeholder="••••••••" />
      <Input
        label="Confirm Password"
        type="password"
        placeholder="••••••••"
        error="Passwords do not match"
      />
    </div>
  ),
};
