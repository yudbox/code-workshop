# 🎨 Design System - Документация

## 📋 Оглавление

1. [Что изменилось](#что-изменилось)
2. [Design Tokens](#design-tokens)
3. [UI Компоненты](#ui-компоненты)
4. [Примеры использования](#примеры-использования)

---

## ✅ Что изменилось

### ❌ BEFORE (без Design System):

```tsx
// Каждый разработчик пишет по-своему
<button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700">
  Click
</button>

<button className="px-4 py-3 bg-indigo-500 text-white rounded-md hover:bg-indigo-600">
  Submit
</button>

// 😱 Разные оттенки синего, разные отступы, разные border-radius
```

### ✅ AFTER (с Design System):

```tsx
// Все используют одну систему
<Button variant="primary">Click</Button>
<Button variant="primary">Submit</Button>

// ✅ Консистентный вид везде!
```

---

## 🎨 Design Tokens

### Цвета

**Primary (Основной - синий):**

- `primary-500`: #0066FF - основной
- `primary-600`: #0052CC - hover
- `primary-700`: #003D99 - active

**Secondary (Вторичный - фиолетовый):**

- `secondary-500`: #7C3AED
- `secondary-600`: #6D28D9

**Semantic (Семантические):**

- `success`: #10B981 - успех
- `error`: #EF4444 - ошибка
- `warning`: #F59E0B - предупреждение
- `info`: #3B82F6 - информация

### Использование:

```tsx
// ❌ НЕ ИСПОЛЬЗУЙТЕ стандартные Tailwind цвета
<div className="bg-blue-500">...</div>

// ✅ ИСПОЛЬЗУЙТЕ токены из системы
<div className="bg-primary-500">...</div>
```

---

## 🧩 UI Компоненты

### Button

**Варианты:** `primary` | `secondary` | `ghost` | `danger`
**Размеры:** `sm` | `md` | `lg`

```tsx
import { Button } from '@/components/ui';

// Примеры
<Button variant="primary">Save</Button>
<Button variant="secondary">Cancel</Button>
<Button variant="ghost">Edit</Button>
<Button variant="danger">Delete</Button>

// С размерами
<Button size="sm">Small</Button>
<Button size="md">Medium</Button>
<Button size="lg">Large</Button>
```

### Card

Универсальный контейнер для контента

```tsx
import { Card } from '@/components/ui';

<Card>
  <h2>Title</h2>
  <p>Content...</p>
</Card>

// С hover эффектом
<Card hover>...</Card>
```

### Input

Инпут с поддержкой label и ошибок

```tsx
import { Input } from '@/components/ui';

<Input
  label="Email"
  type="email"
  placeholder="Enter your email"
/>

// С ошибкой
<Input
  label="Password"
  type="password"
  error="Password is required"
/>
```

---

## 📝 Примеры использования

### До и После

#### Header Component

**❌ BEFORE:**

```tsx
<Link
  href="/users"
  className="px-6 py-2 bg-blue-600 text-white font-semibold 
             rounded-lg hover:bg-blue-700"
>
  Users Page
</Link>
```

**✅ AFTER:**

```tsx
<Link href="/users">
  <Button variant="primary">Users Page</Button>
</Link>
```

#### User Card

**❌ BEFORE:**

```tsx
<div
  className="bg-white rounded-lg shadow-md hover:shadow-lg 
                transition-shadow duration-200 p-6"
>
  {/* content */}
</div>
```

**✅ AFTER:**

```tsx
<Card hover>{/* content */}</Card>
```

---

## 🎯 Правила использования

### ✅ DO (Делать):

1. **Всегда используйте компоненты из системы**

   ```tsx
   <Button variant="primary">Click</Button>
   ```

2. **Используйте токены цветов**

   ```tsx
   <div className="text-primary-600">...</div>
   ```

3. **Используйте spacing токены**
   ```tsx
   <div className="p-md">...</div>
   ```

### ❌ DON'T (Не делать):

1. **Не пишите голые HTML элементы с Tailwind**

   ```tsx
   // ❌ НЕ ТАК
   <button className="px-6 py-2 bg-blue-600">Click</button>
   ```

2. **Не используйте стандартные Tailwind цвета**

   ```tsx
   // ❌ НЕ ТАК
   <div className="bg-blue-500">...</div>

   // ✅ ТАК
   <div className="bg-primary-500">...</div>
   ```

3. **Не создавайте кастомные варианты без согласования**

   ```tsx
   // ❌ НЕ ТАК
   <button className="px-6 py-2 bg-[#FF1234]">Click</button>

   // ✅ ТАК: Сначала добавьте в Design System
   ```

---

## 🚀 Добавление нового компонента

### Шаг 1: Создайте файл в `components/ui/`

```tsx
// components/ui/Badge.tsx
export function Badge({ children, variant = "default" }) {
  const variants = {
    default: "bg-gray-100 text-gray-800",
    primary: "bg-primary-100 text-primary-800",
    success: "bg-green-100 text-green-800",
  };

  return (
    <span className={`px-2 py-1 rounded-md text-sm ${variants[variant]}`}>
      {children}
    </span>
  );
}
```

### Шаг 2: Экспортируйте в `components/ui/index.ts`

```tsx
export { Badge } from "./Badge";
```

### Шаг 3: Используйте в проекте

```tsx
import { Badge } from "@/components/ui";

<Badge variant="primary">New</Badge>;
```

---

## 📂 Структура файлов

```
src/
  lib/
    design-tokens/          ← Токены дизайна
      colors.ts
      spacing.ts
      typography.ts
      index.ts

  components/
    ui/                     ← UI компоненты
      Button.tsx
      Card.tsx
      Input.tsx
      index.ts

  app/                      ← Использование
    users/
      _components/
        UserListClient.tsx  ← Использует Button, Card, Input
```

---

## 💡 Преимущества

1. **Консистентность** - одинаковый вид везде
2. **Скорость разработки** - не нужно каждый раз писать стили
3. **Легко менять** - изменили токен = изменился весь проект
4. **Меньше багов** - нет разных оттенков синего
5. **Легко онбордить** - новые разработчики используют готовые компоненты

---

## 🎓 Обучение команды

### Для новых разработчиков:

1. Изучите токены в `lib/design-tokens/`
2. Посмотрите компоненты в `components/ui/`
3. Используйте компоненты вместо голого HTML
4. Если нужного компонента нет - спросите в команде

### Для дизайнеров:

1. Используйте цвета из токенов в Figma
2. Создавайте компоненты в Figma Library
3. Синхронизируйте с разработчиками

---

## 📞 Поддержка

Если вам нужен новый цвет или компонент:

1. Проверьте, есть ли похожий в системе
2. Спросите в команде
3. Добавьте в Design System
4. Используйте везде

**Не создавайте одноразовые решения!**
