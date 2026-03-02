# 📚 Component Library Guide

> **Senior Frontend для Tricentis - Shared Components Architecture**

---

## 🎯 Что такое Component Library?

**Аналогия:** Think of it как IKEA для кода - стандартизированные компоненты которые можно использовать в разных продуктах.

**Для Tricentis:**

- 10+ продуктов (Tosca, qTest, NeoLoad...)
- Каждый product использует одни и те же Button, Modal, Input
- Одна команда (твоя!) поддерживает библиотеку для всех

**Главная цель:** Consistency + Reusability + Maintainability

---

## 🏗️ Architecture

### 1. Design Tokens

**Что:** Переменные для colors, spacing, typography в одном месте

```typescript
// tokens/colors.ts
export const colors = {
  primary: {
    50: "#e3f2fd",
    100: "#bbdefb",
    500: "#2196f3", // Main brand color
    700: "#1976d2",
    900: "#0d47a1",
  },
  neutral: {
    white: "#ffffff",
    black: "#000000",
    gray: {
      100: "#f5f5f5",
      500: "#9e9e9e",
      900: "#212121",
    },
  },
};

// tokens/spacing.ts
export const spacing = {
  xs: "4px",
  sm: "8px",
  md: "16px",
  lg: "24px",
  xl: "32px",
};

// tokens/typography.ts
export const typography = {
  fontFamily: {
    sans: "Inter, system-ui, sans-serif",
    mono: "Fira Code, monospace",
  },
  fontSize: {
    xs: "12px",
    sm: "14px",
    base: "16px",
    lg: "18px",
    xl: "24px",
  },
};
```

**Usage в компонентах:**

```tsx
import { colors, spacing } from "@company/design-tokens";

const Button = styled.button`
  background: ${colors.primary[500]};
  padding: ${spacing.md};
`;
```

---

### 2. Component API Design

**Принцип:** Composition over Configuration

```tsx
// ❌ Плохо - слишком много props
<Modal
  showCloseButton={true}
  closeButtonPosition="top-right"
  closeButtonIcon="X"
  closeButtonColor="red"
  onCloseClick={handleClose}
/>

// ✅ Хорошо - Compound Components
<Modal onClose={handleClose}>
  <Modal.Header>
    <Modal.Title>Delete User</Modal.Title>
    <Modal.CloseButton />
  </Modal.Header>
  <Modal.Body>
    Are you sure?
  </Modal.Body>
  <Modal.Footer>
    <Button onClick={handleClose}>Cancel</Button>
    <Button variant="danger">Delete</Button>
  </Modal.Footer>
</Modal>
```

**Compound Components Pattern:**

```tsx
// Modal.tsx
import { createContext, useContext } from "react";

const ModalContext = createContext<{ onClose: () => void } | null>(null);

export function Modal({ onClose, children }) {
  return (
    <ModalContext.Provider value={{ onClose }}>
      <div className="modal-overlay">
        <div className="modal-container">{children}</div>
      </div>
    </ModalContext.Provider>
  );
}

Modal.CloseButton = function CloseButton() {
  const context = useContext(ModalContext);
  return <button onClick={context?.onClose}>✕</button>;
};

Modal.Header = ({ children }) => <div className="modal-header">{children}</div>;
Modal.Body = ({ children }) => <div className="modal-body">{children}</div>;
Modal.Footer = ({ children }) => <div className="modal-footer">{children}</div>;
```

---

### 3. Variants System

```typescript
// Button.tsx
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  'inline-flex items-center justify-center rounded-md font-medium transition',
  {
    variants: {
      variant: {
        primary: 'bg-blue-600 text-white hover:bg-blue-700',
        secondary: 'bg-gray-200 text-gray-900 hover:bg-gray-300',
        destructive: 'bg-red-600 text-white hover:bg-red-700',
        ghost: 'hover:bg-gray-100',
      },
      size: {
        sm: 'h-8 px-3 text-sm',
        md: 'h-10 px-4',
        lg: 'h-12 px-6 text-lg',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  }
);

interface ButtonProps extends VariantProps<typeof buttonVariants> {
  children: React.ReactNode;
}

export function Button({ variant, size, children }: ButtonProps) {
  return (
    <button className={buttonVariants({ variant, size })}>
      {children}
    </button>
  );
}

// Usage
<Button variant="primary" size="lg">Submit</Button>
<Button variant="destructive">Delete</Button>
```

---

## 📦 Versioning Strategy

### Semantic Versioning (SemVer)

**Format:** MAJOR.MINOR.PATCH (e.g., 2.5.1)

- **MAJOR** (2.0.0) - Breaking changes 💥
- **MINOR** (1.5.0) - New features (backward compatible) ✨
- **PATCH** (1.4.1) - Bug fixes 🐛

**Example scenario:**

```
1.0.0 - Initial release
1.1.0 - Added <Tooltip> component ✅ Safe
1.1.1 - Fixed Button hover state ✅ Safe
2.0.0 - Changed Button API (props renamed) ⚠️ Breaking!
```

---

### Deprecation Strategy

**Не убивай сразу!** Дай время для миграции:

```tsx
// v1.5.0 - Deprecate old API
interface ButtonProps {
  /** @deprecated Use 'variant' instead. Will be removed in v2.0.0 */
  color?: "primary" | "secondary";

  /** Replaces 'color' prop */
  variant?: "primary" | "secondary" | "destructive";
}

export function Button({ color, variant, ...props }: ButtonProps) {
  // Support both APIs temporarily
  const actualVariant = variant || color || "primary";

  if (color) {
    console.warn('Button: "color" prop is deprecated. Use "variant" instead.');
  }

  return (
    <button className={buttonVariants({ variant: actualVariant })} {...props} />
  );
}
```

**Timeline:**

- v1.5.0 - Deprecate old API, add warning
- v1.6.0 - Update docs, migration guide
- v2.0.0 - Remove old API (6 months later)

---

### Changelog Management

Use **Changesets** for automated changelog:

```bash
npx changeset add
```

```markdown
---
"@company/ui": minor
---

Added Tooltip component with customizable placement
```

**Generated CHANGELOG.md:**

```markdown
## 1.5.0 - 2026-02-20

### Minor Changes

- Added Tooltip component with customizable placement

### Patch Changes

- Fixed Button hover state in dark mode
```

---

## 📖 Documentation (Storybook)

### Story Example

```tsx
// Button.stories.tsx
import type { Meta, StoryObj } from "@storybook/react";
import { Button } from "./Button";

const meta: Meta<typeof Button> = {
  title: "Components/Button",
  component: Button,
  tags: ["autodocs"],
  argTypes: {
    variant: {
      control: "select",
      options: ["primary", "secondary", "destructive"],
    },
  },
};

export default meta;
type Story = StoryObj<typeof Button>;

export const Primary: Story = {
  args: {
    children: "Primary Button",
    variant: "primary",
  },
};

export const Destructive: Story = {
  args: {
    children: "Delete",
    variant: "destructive",
  },
};

export const WithIcon: Story = {
  render: () => (
    <Button>
      <TrashIcon /> Delete
    </Button>
  ),
};
```

### MDX Documentation

````mdx
{/* Button.mdx */}
import { Canvas, Meta, Story } from '@storybook/blocks';
import \* as ButtonStories from './Button.stories';

<Meta of={ButtonStories} />

# Button

Buttons trigger actions when clicked.

## Usage

```tsx
import { Button } from "@company/ui";

<Button variant="primary">Click me</Button>;
```
````

## Variants

<Canvas>
  <Story of={ButtonStories.Primary} />
  <Story of={ButtonStories.Destructive} />
</Canvas>

## Best Practices

✅ Use primary for main actions  
✅ Use destructive for dangerous actions  
❌ Don't use more than one primary button per page

````

---

## 🎨 Theming

### CSS Variables Approach

```css
/* themes/light.css */
:root {
  --color-primary: #2196f3;
  --color-bg: #ffffff;
  --color-text: #000000;
}

/* themes/dark.css */
[data-theme='dark'] {
  --color-primary: #90caf9;
  --color-bg: #121212;
  --color-text: #ffffff;
}
````

```tsx
// Button.tsx
const Button = styled.button`
  background: var(--color-primary);
  color: var(--color-bg);
`;

// App.tsx
<div data-theme={theme}>
  <Button>Themed Button</Button>
</div>;
```

---

## 🚀 Publishing Workflow

### 1. Development

```bash
# Create new branch
git checkout -b feat/add-tooltip

# Make changes
# ...

# Add changeset
npx changeset add
# Choose: minor
# Describe: "Added Tooltip component"

# Commit
git commit -m "feat: add Tooltip component"
```

### 2. PR Review

```yaml
# .github/workflows/pr.yml
name: PR Checks
on: pull_request

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci
      - run: npm test
      - run: npm run build
      - run: npx chromatic --project-token=${{ secrets.CHROMATIC_TOKEN }}
```

### 3. Release

```bash
# Merge PR to main

# Changesets creates "Version Packages" PR automatically
# Review generated CHANGELOG.md and version bumps

# Merge Version Packages PR → auto-publish to npm
```

```yaml
# .github/workflows/release.yml
name: Release
on:
  push:
    branches: [main]

jobs:
  release:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci
      - run: npm run build
      - uses: changesets/action@v1
        with:
          publish: npx changeset publish
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
          NPM_TOKEN: ${{ secrets.NPM_TOKEN }}
```

---

## 🧪 Testing Strategy

### 1. Unit Tests

```tsx
// Button.test.tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Button } from "./Button";

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });

  it("calls onClick when clicked", async () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click</Button>);

    await userEvent.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it("applies correct variant styles", () => {
    render(<Button variant="destructive">Delete</Button>);
    expect(screen.getByRole("button")).toHaveClass("bg-red-600");
  });
});
```

### 2. Visual Regression Tests

```tsx
// Button.visual.test.tsx
import { test, expect } from "@playwright/test";

test("Button variants", async ({ page }) => {
  await page.goto(
    "http://localhost:6006/iframe.html?id=components-button--primary",
  );
  await expect(page).toHaveScreenshot("button-primary.png");

  await page.goto(
    "http://localhost:6006/iframe.html?id=components-button--destructive",
  );
  await expect(page).toHaveScreenshot("button-destructive.png");
});
```

**Chromatic (automated):**

```bash
npx chromatic --project-token=<token>
```

### 3. Accessibility Tests

```tsx
import { axe, toHaveNoViolations } from "jest-axe";

expect.extend(toHaveNoViolations);

it("has no a11y violations", async () => {
  const { container } = render(<Button>Click</Button>);
  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

---

## 💡 Interview Answers

**Q: "Как спроектировать shared component library для 10 продуктов?"**

"**1. Design Tokens** - централизованные colors/spacing в JSON  
**2. Compound Components** - гибкий API (Modal.Header, Modal.Body)  
**3. Semantic Versioning** - MAJOR.MINOR.PATCH для безопасных обновлений  
**4. Deprecation Period** - 6 months warning перед breaking changes  
**5. Storybook** - живая документация с примерами  
**6. Automated Publishing** - Changesets + GitHub Actions  
**7. Visual Regression** - Chromatic для предотвращения UI bugs  
**8. Accessibility** - jest-axe в каждом компоненте

**Key:** Balance между flexibility и consistency!"

---

**Q: "Versioning strategy - как не сломать 10 продуктов?"**

"**SemVer:**

- Patch (1.0.1) - bug fixes, всегда safe
- Minor (1.1.0) - new features, backward compatible
- Major (2.0.0) - breaking changes

**Deprecation Flow:**

1. v1.5.0 - Deprecate + console.warn()
2. v1.6.0 - Migration guide в docs
3. v2.0.0 - Remove (6 months later)

**Codemods** для автоматической миграции:

```bash
npx @company/ui-codemod v1-to-v2
```

**Lock versions** в products (`@company/ui@^1.5.0`) - контролируют когда обновляться!"

---

**Q: "Compound Components - зачем?"**

"Flexibility без 100 props!

**Bad:**

```tsx
<Modal
  showCloseButton={true}
  closeButtonPosition="top-right"
  footerButtons={[...]}
/>
```

**Good:**

```tsx
<Modal>
  <Modal.Header>
    <Modal.CloseButton />
  </Modal.Header>
  <Modal.Footer>
    <Button>OK</Button>
  </Modal.Footer>
</Modal>
```

**Benefits:**

- Easier customization
- Less prop drilling
- Better TypeScript inference
- Consumers control composition"

---

## 📚 Best Practices

1. **Design Tokens** - single source of truth
2. **Compound Components** - flexible API
3. **Semantic Versioning** - communicate changes
4. **Deprecation Period** - 6+ months warning
5. **Storybook** - living documentation
6. **Changesets** - automated changelog
7. **Visual Regression** - prevent UI bugs
8. **Accessibility** - WCAG 2.1 AA compliance
9. **TypeScript** - type-safe APIs
10. **Monorepo** - Turborepo/Nx для management

## **Remember:** Component Library = Product! Treat consumers как customers 🎯

## 📝 ШПАРГАЛКА: Component Library

**Design System основы:**

- Design Tokens: colors, spacing, typography, shadows (single source of truth)
- Components: Button, Input, Modal, Dropdown (reusable building blocks)
- Documentation: Storybook (living docs + playground)
- Versioning: Semantic (major.minor.patch) + Changesets

**Compound Components Pattern:**

```tsx
<Modal>
  <Modal.Header>{title}</Modal.Header>
  <Modal.Body>{content}</Modal.Body>
  <Modal.Footer>
    <Button>OK</Button>
  </Modal.Footer>
</Modal>
```

Benefits: flexible, composable, меньше props

**Versioning Strategy:**

- Major: breaking changes (6+ months deprecation)
- Minor: new features (backward compatible)
- Patch: bug fixes

**Testing:**

- Unit: Jest + React Testing Library
- Visual Regression: Chromatic/Percy
- a11y: jest-axe + Storybook addon

**Publishing:**

1. Build (ESM + CJS + UMD)
2. Generate types (.d.ts)
3. npm publish / Lerna / Changesets
4. Document breaking changes

**Maintenance:**

- Deprecation warnings console.warn()
- Migration guides
- Codemods для auto migration
- Changelog + Release notes
