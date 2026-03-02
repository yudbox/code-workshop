# 📚 Ответы на 101 вопрос - Senior Frontend Developer

> **Подготовка к собеседованию 12 февраля 2026**

---

## � Глоссарий ключевых терминов

**MSW (Mock Service Worker)**

- Библиотека для перехвата HTTP запросов (fetch, axios) на уровне Service Worker
- Возвращает mock данные без изменения кода приложения
- Работает в браузере (development) и в Node.js (тесты)
- Пример использования: тестирование компонентов с API calls без реального API

```typescript
server.use(
  http.get("/api/products", () => {
    return HttpResponse.json([{ id: "1", name: "Product" }]);
  }),
);
```

**Diminishing Returns (закон уменьшающейся отдачи)**

- Экономический принцип: каждое следующее усилие приносит всё меньше результата
- В контексте тестов: первые 50% coverage легко достичь, последние 20% требуют огромных усилий
- **Пример:**
  - 0% → 50% coverage = 1 день работы, огромная польза
  - 50% → 80% = 3 дня работы, хорошая польза
  - 80% → 100% = 14 дней работы, малая польза
- **Вывод:** 80-85% coverage = оптимальный баланс между качеством и затратами времени

**Parallel Execution (параллельное выполнение)**

- Запуск нескольких тестов одновременно для ускорения
- Использует несколько CPU cores (workers)
- **Пример:** 100 тестов последовательно = 10 минут, параллельно на 4 ядрах = 2.5 минуты
- **Playwright:** `npx playwright test --workers=4`
- **Jest:** `jest --maxWorkers=50%`
- **Важно:** Тесты должны быть изолированы (без shared state) для безопасного параллелизма

**TDD (Test-Driven Development)**

- Методология: сначала пишешь failing test, потом код чтобы тест прошел
- Цикл: Red (failing test) → Green (working code) → Refactor (improve code)

**E2E (End-to-End) тесты**

- Тестирование полного user journey от начала до конца
- Запускаются в реальном браузере
- Пример: Login → Add to cart → Checkout → Payment → Success
- Инструменты: Playwright, Cypress

**CI/CD (Continuous Integration / Continuous Deployment)**

- Автоматическая сборка, тестирование и деплой кода при каждом commit
- CI: автоматические тесты при merge
- CD: автоматический deploy в production

**Code Coverage (покрытие кода тестами)**

- Процент кода который выполняется во время тестов
- Типы: line coverage, branch coverage, function coverage
- Оптимальная цель: 80-85%

---

## �📋 Основные вопросы (из требований позиции)

### 1. "Как бы ты организовал testing strategy для нового проекта?"

**Ответ:**
Я бы использовал **shift-left подход** с test pyramid структурой:

**Структура:**

- **70% Unit tests** (Jest + React Testing Library) - быстрые, тестируют отдельные функции/компоненты
- **20% Integration tests** - взаимодействие компонентов, API mocking через **MSW** (Mock Service Worker - перехватывает HTTP запросы на уровне Service Worker, возвращает mock данные)
- **10% E2E tests** (Playwright) - критические user flows

**Процесс:**

1. **Pre-commit hooks** (Husky) - линтеры, type checking
2. **CI/CD интеграция** - все тесты запускаются автоматически
3. **TDD для критических фич** - сначала тест, потом реализация
4. **Code coverage цель: 80%+** (не 100%, потому что diminishing returns = уменьшающаяся отдача: последние 20% покрытия требуют 80% усилий)
5. **Parallel execution** (параллельное выполнение тестов) в CI для скорости - запуск нескольких тестов одновременно

**Инструменты:**

- Jest для unit/integration
- Playwright для E2E (лучше чем Cypress для Next.js)
- **MSW (Mock Service Worker)** для API mocking - перехватывает fetch/axios запросы и возвращает mock данные без изменения кода приложения
- Testing Library для component testing

---

### 2. "Разница между Playwright и Cypress?"

**Ответ:**

| Aspect              | Playwright                              | Cypress                                   |
| ------------------- | --------------------------------------- | ----------------------------------------- |
| **Браузеры**        | Chrome, Firefox, Safari, Edge           | Только Chromium + experimental для других |
| **Архитектура**     | Node.js процесс вне браузера            | Запускается внутри браузера               |
| **Скорость**        | Быстрее (parallel execution из коробки) | Медленнее                                 |
| **Multiple tabs**   | ✅ Поддержка                            | ❌ Не поддерживает                        |
| **Auto-waiting**    | ✅ Smart waiting                        | ✅ Есть                                   |
| **Network mocking** | ✅ Мощный API                           | ✅ Простой API                            |
| **Mobile testing**  | ✅ Device emulation                     | ⚠️ Ограниченная                           |
| **Debugging**       | Trace viewer, video                     | Time-travel debugging                     |

**Почему Playwright лучше для Next.js:**

- Поддержка Server Components testing
- Лучшая производительность
- Multi-browser без дополнительных настроек
- Официальная рекомендация от Vercel

---

### 3. "Что такое shift-left testing?"

**Ответ:**
**Shift-left testing** - подход, когда тестирование начинается на ранних стадиях разработки, а не в конце.

**Традиционный подход (shift-right):**

```
Разработка → QA тестирование → Баги → Фиксы → Релиз
```

**Shift-left подход:**

```
TDD → Unit tests → Integration → E2E → Continuous testing → Релиз
```

**Преимущества:**

1. **Раннее обнаружение багов** - дешевле исправить на ранней стадии
2. **Качество code** - developers пишут тестируемый код
3. **Faster feedback** - баги находятся сразу, а не через неделю
4. **Меньше времени на QA** - больше автоматизации

**Как внедрить:**

- TDD практики
- Unit tests как часть Definition of Done
- Pre-commit hooks с тестами
- CI/CD с автоматическими тестами
- Code review включает проверку тестов

**Реальный пример:**
В моем проекте E-commerce внедрение shift-left уменьшило баги на 70% и время QA с 3 дней до 18 часов.

---

### 4. "Когда использовать Generics?"

**Ответ:**
**Generics** нужны когда функция/компонент работает с **разными типами**, но логика одинаковая.

**Примеры использования:**

**1. Reusable функции:**

```typescript
// Без Generics - приходится дублировать
function getFirstString(arr: string[]): string {
  return arr[0];
}
function getFirstNumber(arr: number[]): number {
  return arr[0];
}

// С Generics - одна функция для всех типов
function getFirst<T>(arr: T[]): T {
  return arr[0];
}

const firstString = getFirst(["a", "b"]); // string
const firstNumber = getFirst([1, 2, 3]); // number
```

**2. Type-safe API responses:**

```typescript
async function fetchData<T>(url: string): Promise<T> {
  const response = await fetch(url);
  return response.json();
}

interface User {
  id: number;
  name: string;
}
const user = await fetchData<User>("/api/user"); // user: User
```

**3. React компоненты:**

```typescript
interface ListProps<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

function List<T>({ items, renderItem }: ListProps<T>) {
  return <ul>{items.map(renderItem)}</ul>;
}

// Usage
<List<User> items={users} renderItem={(u) => <li>{u.name}</li>} />
```

**Когда НЕ использовать:**

- Когда тип всегда один и тот же
- Когда логика для разных типов различается

---

### 5. "Server vs Client Components - когда что использовать?"

**Ответ:**

**Server Components (default в App Router):**

✅ **Использовать когда:**

- Нужен доступ к database/backend API
- Большие зависимости (не влияют на bundle size)
- Sensitive данные (API keys, tokens)
- SEO важен
- Нет интерактивности

```tsx
// app/products/page.tsx
async function ProductsPage() {
  const products = await db.products.findMany(); // Direct DB access!
  return <ProductList products={products} />;
}
```

**Client Components (`'use client'`):**

✅ **Использовать когда:**

- Нужна интерактивность (onClick, onChange)
- Используешь hooks (useState, useEffect)
- Browser APIs (localStorage, geolocation)
- Event listeners
- React Context

```tsx
"use client";
function AddToCart({ productId }: Props) {
  const [count, setCount] = useState(1);

  return (
    <button onClick={() => setCount(count + 1)}>Add {count} to cart</button>
  );
}
```

**Best Practice - композиция:**

```tsx
// Server Component (default)
async function ProductPage() {
  const product = await fetchProduct();

  return (
    <div>
      <h1>{product.name}</h1>
      {/* Client Component для интерактивности */}
      <AddToCart productId={product.id} />
    </div>
  );
}
```

**Правило:** Server Components до тех пор, пока не нужна интерактивность.

---

### 6. "Как бы ты оптимизировал performance Next.js app?"

**Ответ:**

**1. Bundle Optimization:**

```javascript
// next.config.js
module.exports = {
  productionBrowserSourceMaps: false,

  // Tree shaking
  webpack: (config) => {
    config.optimization.usedExports = true;
    return config;
  },
};
```

**2. Dynamic Imports:**

```tsx
// Lazy load heavy components
const HeavyChart = dynamic(() => import("./HeavyChart"), {
  loading: () => <Skeleton />,
  ssr: false, // Не рендерить на сервере
});
```

**3. Image Optimization:**

```tsx
<Image
  src="/product.jpg"
  alt="Product"
  width={500}
  height={300}
  quality={75} // Default 75, достаточно
  placeholder="blur"
  priority // Для above-the-fold изображений
/>
```

**4. Rendering Strategy:**

```tsx
// Static для статичного контента
export const dynamic = "force-static";

// ISR для обновляемого контента
export const revalidate = 60; // Обновление каждые 60 сек
```

**5. Font Optimization:**

```tsx
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  display: "swap", // FOUT prevention
});
```

**6. Caching:**

```tsx
// Edge caching
export const runtime = 'edge';

// React cache
import { cache } from 'react';
const getProducts = cache(async () => { ... });
```

**Метрики для мониторинга:**

- LCP (Largest Contentful Paint) < 2.5s
- FID (First Input Delay) < 100ms
- CLS (Cumulative Layout Shift) < 0.1

---

### 7. "Как бы ты спроектировал reusable component library?"

**Ответ:**

**Структура:**

```
components/
├── ui/                    # Базовые компоненты
│   ├── Button/
│   │   ├── Button.tsx
│   │   ├── Button.types.ts
│   │   ├── Button.test.tsx
│   │   └── index.ts
│   └── Input/
├── compound/              # Составные компоненты
│   └── Form/
├── layouts/               # Layout компоненты
└── index.ts              # Barrel export
```

**Принципы:**

**1. Composition over Configuration:**

```tsx
// ✅ Good - композиция
<Card>
  <CardHeader>Title</CardHeader>
  <CardBody>Content</CardBody>
</Card>

// ❌ Bad - слишком много props
<Card title="Title" body="Content" hasHeader showFooter />
```

**2. Polymorphic компоненты:**

> **Polymorphic component** (полиморфный компонент) = компонент который может рендериться как **разные HTML элементы** с сохранением своих стилей и логики.
>
> **Зачем нужно:** Button который выглядит как button, но может быть `<button>`, `<a>`, или `<Link>` в зависимости от контекста.
>
> **Как работает:** Prop `as` определяет какой элемент рендерить. TypeScript автоматически подсказывает правильные props для выбранного элемента.

```tsx
interface ButtonProps<T extends React.ElementType = 'button'> {
  as?: T;  // Какой элемент рендерить
  children: React.ReactNode;
}

function Button<T extends React.ElementType = 'button'>({
  as,
  ...props
}: ButtonProps<T>) {
  const Component = as || 'button';  // По умолчанию <button>
  return <Component {...props} />;
}

// Usage
<Button>Regular button</Button>
<Button as="a" href="/home">Link as button</Button>
// TypeScript знает что href нужен для <a> ✅
<Button as={Link} to="/home">Next.js Link as button</Button>
```

**Преимущества:**

- ✅ Один компонент для разных HTML элементов
- ✅ Type-safe: TypeScript проверяет правильные props для каждого элемента
- ✅ Меньше дублирования кода
- ✅ Accessibility: правильный семантический HTML

**Пример из реальной практики:**

```tsx
// Кнопка которая может быть link
<Button as="a" href="https://google.com" target="_blank">
  External Link
</Button>

// Кнопка которая может быть Next.js Link
<Button as={Link} to="/products">
  Go to Products
</Button>

// Обычная кнопка
<Button onClick={handleClick}>
  Submit
</Button>
```

**3. Variants с TypeScript:**

```tsx
type ButtonVariant = "primary" | "secondary" | "danger";
type ButtonSize = "sm" | "md" | "lg";

interface ButtonProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}
```

**4. Accessibility из коробки:**

```tsx
function Button({ children, ariaLabel, ...props }: ButtonProps) {
  return (
    <button aria-label={ariaLabel} role="button" {...props}>
      {children}
    </button>
  );
}
```

**5. Documentation:**

- Storybook для визуальной документации
- JSDoc комментарии
- TypeScript для type safety

**6. Testing:**

- Unit tests для каждого компонента
- Accessibility tests (jest-axe)
- Visual regression tests

---

### 8. "Твой подход к code review?"

**Ответ:**

**Что проверяю (в порядке приоритета):**

**1. Functionality (Blocking):**

- ✅ Код решает поставленную задачу?
- ✅ Нет ли багов или edge cases?
- ✅ Работает ли как ожидается?

**2. Tests (Blocking):**

- ✅ Есть ли тесты для новой функциональности?
- ✅ Покрытие достаточное?
- ✅ Тесты проверяют правильные вещи?

**3. Architecture (Blocking если серьезно):**

- ⚠️ Соответствует ли архитектуре проекта?
- ⚠️ Нет ли **code smells** (запахов кода - признаков плохого дизайна)?
  - Long Method (> 20 строк)
  - Duplicate Code (копипаста)
  - Magic Numbers (хардкод значений)
  - God Object (один компонент делает всё)
  - Deep Nesting (if внутри if внутри if)
- ⚠️ Правильно ли используются паттерны?

**4. Code Quality (Suggestions):**

- 💡 Читабельность (naming, structure)
- 💡 DRY - нет ли дублирования?
- 💡 SOLID principles соблюдены?

**5. Performance (Suggestions):**

- 💡 Нет ли performance issues?
- 💡 Правильно ли используется memoization?

**6. Nitpicks:**

- 🔍 Форматирование (если линтер не поймал)
- 🔍 Комментарии актуальны?

**Как даю feedback:**

**✅ Constructive:**

```
[Blocking] 🚫
Тест не покрывает edge case когда array пустой.
Можно добавить: expect(fn([])).toThrow('Array is empty')

[Suggestion] 💡
Эту логику можно вынести в отдельный хук useProductFilters
для reusability. Но не критично для этого PR.

[Nitpick] 🔍
Typo: "recieve" → "receive"
```

**❌ Not constructive:**

```
This code is bad. Rewrite it.
```

**Процесс:**

1. **Первый проход** - быстрый overview, понимание задачи
2. **Детальный review** - построчный анализ
3. **Запуск локально** - если есть сомнения
4. **Feedback** - блокирующие issues, затем suggestions
5. **Follow-up** - проверяю исправления

**Best practices:**

- ✅ Small PRs лучше (< 400 lines)
- ✅ Review в течение 24 часов
- ✅ Balance между thoroughness и speed
- ✅ Хвалю хороший код

---

### 9. "Как обеспечить type safety между frontend и backend?"

**Ответ:**

**1. tRPC (лучший вариант для TypeScript full-stack):**

```typescript
// backend/router.ts
import { z } from 'zod';
import { router, publicProcedure } from './trpc';

export const appRouter = router({
  getUser: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return db.user.findUnique({ where: { id: input.id } });
    }),
});

export type AppRouter = typeof appRouter;

// frontend
import type { AppRouter } from '@/server/router';
import { createTRPCProxyClient } from '@trpc/client';

const trpc = createTRPCProxyClient<AppRouter>({ ... });

// 100% type-safe! IDE autocomplete работает
const user = await trpc.getUser.query({ id: '123' });
//    ^? { id: string; name: string; ... }
```

**2. Shared Types (монорепо подход):**

```
monorepo/
├── packages/
│   ├── types/              # Shared types
│   │   └── user.ts
│   ├── frontend/
│   └── backend/
```

```typescript
// packages/types/user.ts
export interface User {
  id: string;
  name: string;
  email: string;
}

// Backend
import { User } from '@repo/types';
app.get('/api/user', (req, res) => {
  const user: User = { ... };
  res.json(user);
});

// Frontend
import { User } from '@repo/types';
const user = await fetch('/api/user').then(r => r.json()) as User;
```

**3. OpenAPI / Swagger + Code generation:**

```bash
# Generate TypeScript types from OpenAPI spec
npx openapi-typescript ./api-spec.yaml -o ./types/api.ts
```

**4. Zod для runtime validation:**

```typescript
import { z } from "zod";

const UserSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
});

type User = z.infer<typeof UserSchema>;

// Backend validation
app.post("/user", (req, res) => {
  const user = UserSchema.parse(req.body); // Throws if invalid
});

// Frontend validation
const response = await fetch("/api/user");
const user = UserSchema.parse(await response.json());
```

**5. GraphQL CodeGen:**

```bash
# Generate types from GraphQL schema
npm run graphql-codegen
```

**Рекомендация:** tRPC для новых проектов (best DX), shared types для существующих.

---

**🤔 Почему tRPC лучше чем обычный fetch или Route Handlers?**

**Проблема с обычным fetch:**

```typescript
// ❌ Backend (Route Handler)
// app/api/user/route.ts
export async function GET(request: Request) {
  const user = await db.user.findUnique({ where: { id: "123" } });
  return Response.json(user);
}

// ❌ Frontend - НЕТ type safety!
const response = await fetch("/api/user");
const user = await response.json();
// user имеет тип 'any' - TypeScript НЕ знает структуру!

user.namee; // ✅ Компилируется, но ОШИБКА в runtime (typo: namee вместо name)

// Нужно вручную типизировать:
interface User {
  id: string;
  name: string;
}

const user = (await response.json()) as User;
// Проблема: если backend изменит структуру, TypeScript НЕ предупредит!
```

**Что плохо:**

1. 🔴 **Нет автоматической синхронизации типов** - backend и frontend живут отдельной жизнью
2. 🔴 **Ручная типизация** - нужно вручную писать interface и держать в синхронизации
3. 🔴 **Typo ошибки** - `user.namee` компилируется, падает в runtime
4. 🔴 **Refactoring сложный** - изменил backend → нужно вручную обновить все места на frontend
5. 🔴 **Нет autocomplete** - IDE не подсказывает какие поля есть у user

---

**✅ Решение с tRPC:**

```typescript
// Backend (tRPC router)
// server/router.ts
import { z } from "zod";
import { router, publicProcedure } from "./trpc";

export const appRouter = router({
  getUser: publicProcedure
    .input(z.object({ id: z.string() }))
    .query(async ({ input }) => {
      return db.user.findUnique({ where: { id: input.id } });
      // TypeScript АВТОМАТИЧЕСКИ определяет return type!
    }),
});

export type AppRouter = typeof appRouter;
// ↑ Экспортируем ТИП роутера (не runtime код!)
```

```typescript
// Frontend
import { createTRPCProxyClient } from "@trpc/client";
import type { AppRouter } from "@/server/router";

const trpc = createTRPCProxyClient<AppRouter>({
  links: [httpBatchLink({ url: "http://localhost:3000/api/trpc" })],
});

// 🎉 МАГИЯ НАЧИНАЕТСЯ!
const user = await trpc.getUser.query({ id: "123" });
//    ↑ IDE autocomplete показывает все доступные procedures
//                              ↑ TypeScript знает что нужен id: string
//    ↑ user автоматически имеет правильный тип!

user.name; // ✅ Autocomplete работает!
user.namee; // ❌ TypeScript ERROR сразу в compile time!

// Если backend изменит структуру:
// Backend: return { id, fullName } // изменили name → fullName
// Frontend: user.name // ❌ TypeScript ERROR сразу!
```

**Что хорошо:**

1. ✅ **Автоматическая синхронизация типов** - backend изменился → frontend сразу узнает
2. ✅ **Нет ручной типизации** - TypeScript выводит типы автоматически из backend кода
3. ✅ **Typo защита** - `user.namee` → TypeScript ERROR в compile time
4. ✅ **Refactoring безопасный** - переименовал поле → все места с ошибками видны сразу
5. ✅ **Autocomplete везде** - IDE знает все procedures, параметры, return types
6. ✅ **Validation встроен** - Zod проверяет input на backend автоматически
7. ✅ **Нет code duplication** - один источник правды (backend), frontend получает типы оттуда

---

**Сравнение в реальной жизни:**

**Scenario: Backend изменил структуру User**

```typescript
// Backend изменил: name → firstName + lastName

// ❌ С обычным fetch:
// Backend уже изменился, frontend все еще компилируется
const user = (await fetch("/api/user").then((r) => r.json())) as User;
console.log(user.name); // ✅ Компилируется, ❌ undefined в runtime!
// Узнаешь об ошибке только когда пользователь увидит баг в production

// ✅ С tRPC:
const user = await trpc.getUser.query({ id: "123" });
console.log(user.name); // ❌ TypeScript ERROR сразу!
//               ^^^^ Property 'name' does not exist on type '{ firstName: string; lastName: string }'
// Узнаешь об ошибке СРАЗУ при компиляции, ДО деплоя
```

---

**Когда использовать что:**

**tRPC:**

- ✅ Новые проекты TypeScript full-stack (Next.js, монорепо)
- ✅ Rapid development нужен
- ✅ Team работает с TypeScript
- ✅ Type safety критична

**Обычный fetch + Route Handlers:**

- ✅ Простые проекты
- ✅ Backend и frontend разные языки
- ✅ Public API (external consumers)
- ✅ REST стандарт нужен

**Shared Types:**

- ✅ Существующие проекты (migration сложная)
- ✅ Монорепо есть
- ✅ Меньше magic, больше explicit

**GraphQL:**

- ✅ Гибкие запросы нужны
- ✅ Mobile + Web clients
- ✅ Сложные связи данных

---

**Итог:**
tRPC = **автоматическая type safety** между frontend и backend без ручной работы.

Это как TypeScript для API calls - ловит ошибки на этапе компиляции, а не в production! 🚀

---

**⚠️ Важное ограничение tRPC:**

**tRPC работает ТОЛЬКО с TypeScript backend в том же проекте/монорепо!**

❌ **НЕ работает если:**

- Backend отдельное приложение (NestJS, Express на другом сервере)
- Backend на другом языке (Java, Go, Python, C#)
- Есть GraphQL прокси между frontend и backend
- Микросервисная архитектура

**Пример архитектуры где tRPC НЕ работает:**

```
Next.js → GraphQL Server → Java Backend
  (TypeScript)              (Другой язык, другой процесс)
       ❌ tRPC не может достать типы из Java!
```

**Что использовать для такой архитектуры:**

**GraphQL Code Generator - правильное решение!**

```typescript
// 1. GraphQL Server определяет schema (типы данных)
// schema.graphql
type User {
  id: ID!
  firstName: String!
  lastName: String!
  email: String!
  age: Int
}

type Query {
  user(id: ID!): User
  users: [User!]!
}

// 2. GraphQL Server проксирует запросы к Java Backend
// graphql-server/resolvers.ts
const resolvers = {
  Query: {
    user: async (_: any, { id }: { id: string }) => {
      // Вызов Java REST API
      const response = await fetch(`http://java-backend:8080/api/users/${id}`);
      return response.json();
    },
    users: async () => {
      const response = await fetch(`http://java-backend:8080/api/users`);
      return response.json();
    }
  }
};

// 3. Настраиваем GraphQL Code Generator для Next.js frontend
// codegen.yml
schema: http://graphql-server:4000/graphql
documents: 'src/**/*.graphql'
generates:
  src/generated/graphql.ts:
    plugins:
      - typescript
      - typescript-operations
      - typescript-react-apollo

// 4. Создаешь GraphQL queries в Next.js
// src/graphql/queries.graphql
query GetUser($id: ID!) {
  user(id: $id) {
    id
    firstName
    lastName
    email
    age
  }
}

// 5. Запускаешь codegen - генерируются типы автоматически!
// npm run codegen

// 6. Используешь сгенерированные хуки с полной type safety
// src/components/UserProfile.tsx
import { useGetUserQuery } from '@/generated/graphql';

function UserProfile({ userId }: { userId: string }) {
  const { data, loading, error } = useGetUserQuery({
    variables: { id: userId }
  });

  if (loading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  // ✅ Полная type safety! Автокомплит работает
  return (
    <div>
      <h1>{data.user.firstName} {data.user.lastName}</h1>
      <p>Email: {data.user.email}</p>
      <p>Age: {data.user.age ?? 'N/A'}</p>
    </div>
  );
}

// ✅ Если Java backend изменит структуру User:
// 1. GraphQL schema обновится
// 2. npm run codegen обновит типы
// 3. TypeScript покажет ошибки компиляции в Next.js
// 4. Исправишь код ДО деплоя

// ❌ Попытка использовать несуществующее поле:
console.log(data.user.name);
// TypeScript ERROR: Property 'name' does not exist
```

**Преимущества GraphQL Codegen для архитектуры Next.js → GraphQL → Java:**

✅ **Type safety** - автоматически генерируются TypeScript типы из GraphQL schema  
✅ **Single source of truth** - GraphQL schema - источник правды для типов  
✅ **Работает с любым backend** - Java, Go, Python, C# - не важно  
✅ **Автогенерация хуков** - `useGetUserQuery()` создается автоматически  
✅ **Ошибки на compile time** - меняется backend → TypeScript ругается сразу  
✅ **Агрегация данных** - GraphQL может объединить данные из нескольких Java микросервисов в один запрос

**Workflow для type safety:**

```
1. Java Backend изменяет User model
   ↓
2. GraphQL Server обновляет schema
   ↓
3. npm run codegen в Next.js
   ↓
4. TypeScript показывает ошибки в Next.js коде
   ↓
5. Исправляешь код
   ↓
6. Commit → Deploy (без runtime ошибок!)
```

**Альтернатива (если нет GraphQL):**

Если GraphQL сервера нет, а Java backend только REST API:

```typescript
// 1. Java backend генерирует OpenAPI/Swagger spec
// http://java-backend:8080/swagger.json

// 2. Используешь openapi-typescript-codegen
// npm install openapi-typescript-codegen --save-dev

// 3. Генерируешь TypeScript клиент
// npx openapi-typescript-codegen --input http://java-backend:8080/swagger.json --output ./src/api

// 4. Используешь сгенерированные типы
import { UserService, User } from "@/api";

const user: User = await UserService.getUser(userId);
console.log(user.firstName); // ✅ Type safe!
```

**Итоговый ответ:**

**"Нужен ли tRPC для архитектуры Next.js → GraphQL → Java?"**

**НЕТ! ❌**

**tRPC не работает** - он требует TypeScript на backend в том же проекте.

**Используй GraphQL Code Generator:**

- Генерирует типы из GraphQL schema
- Работает с Java backend
- Полная type safety между frontend и backend
- Автоматические React хуки

**Setup за 5 минут:**

```bash
npm install -D @graphql-codegen/cli @graphql-codegen/typescript @graphql-codegen/typescript-operations @graphql-codegen/typescript-react-apollo
npm install @apollo/client graphql

# Создай codegen.yml
# npm run codegen
# Готово! ✅
```

---

### 10. "Как бы ты спроектировал scalable архитектуру?"

**Ответ:**

**Принципы scalable архитектуры:**

**1. Feature-based структура:**

```
src/
├── features/
│   ├── auth/
│   │   ├── components/
│   │   ├── hooks/
│   │   ├── api/
│   │   ├── types/
│   │   └── utils/
│   ├── products/
│   └── cart/
├── shared/              # Shared код
│   ├── components/
│   ├── hooks/
│   └── utils/
└── app/                # Next.js App Router
```

**2. Dependency Rule:**

```
app/ → features/ → shared/
```

- App зависит от features
- Features могут использовать shared
- Shared не зависит ни от чего
- Features НЕ зависят друг от друга

**3. Separation of Concerns:**

```typescript
// ❌ Bad - все в одном компоненте
function ProductPage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(setProducts);
  }, []);

  const filtered = products.filter(p => p.price < 100);

  return <ProductList products={filtered} />;
}

// ✅ Good - разделение ответственности
function ProductPage() {
  const { products } = useProducts();        // Data fetching
  const filtered = useProductFilters(products); // Business logic
  return <ProductList products={filtered} />;   // Presentation
}
```

**4. API Layer:**

```typescript
// features/products/api/products.api.ts
export const productsApi = {
  getAll: () => fetch("/api/products").then((r) => r.json()),
  getById: (id: string) => fetch(`/api/products/${id}`).then((r) => r.json()),
};

// Используется через React Query
export function useProducts() {
  return useQuery({
    queryKey: ["products"],
    queryFn: productsApi.getAll,
  });
}
```

**5. State Management Strategy:**

- **Server state**: React Query / SWR
- **Global client state**: Zustand / Jotai
- **Local state**: useState
- **URL state**: Next.js searchParams

**6. Code Splitting:**

```typescript
// Route-based splitting (Next.js делает автоматически)
// Component-based splitting
const AdminPanel = dynamic(() => import("./AdminPanel"));
```

**7. Dependency Injection для тестируемости:**

```typescript
// Можно mock для тестов
interface ApiClient {
  fetch: (url: string) => Promise<any>;
}

function useProducts(apiClient: ApiClient = defaultApiClient) {
  return useQuery(["products"], () => apiClient.fetch("/api/products"));
}
```

**8. Error Boundaries:**

```tsx
// app/layout.tsx
export default function RootLayout({ children }) {
  return <ErrorBoundary fallback={<ErrorPage />}>{children}</ErrorBoundary>;
}
```

**9. Performance Monitoring:**

```typescript
// Sentry, DataDog, or Web Vitals
export function reportWebVitals(metric) {
  console.log(metric);
  // Send to analytics
}
```

---

## 🧪 Testing & Quality Assurance

### 11. "Что означает shift-left testing и почему это важно?"

_(См. ответ #3 выше)_

---

### 12. "Как ты внедрял shift-left testing в команде?"

**Ответ:**

**Реальный пример из E-commerce проекта:**

**Ситуация (было):**

- Тесты писались QA в конце спринта
- Баги находились за 2-3 дня до релиза
- Developers не писали unit tests
- 30%+ багов в production

**Мои действия:**

**1. Education (1 неделя):**

- Провел воркшоп по TDD и test pyramid
- Показал на реальных примерах как тесты экономят время
- Демо: как быстро найти баг с тестами vs без

**2. Process changes (2 недели):**

- Добавил в Definition of Done: "Unit tests написаны"
- Pre-commit hooks с Jest (блокируют commit если тесты падают)
- Code review checklist: проверяем наличие тестов

**3. Инструменты (1 неделя):**

- MSW для API mocking (проще чем manual mocks)
- Testing Library для компонентов
- Playwright для E2E critical flows

**4. CI/CD integration (1 неделя):**

```yaml
# .gitlab-ci.yml
test:
  stage: test
  script:
    - npm run test:unit
    - npm run test:integration
  coverage: 80% # Минимум 80%

e2e:
  stage: test
  script:
    - npm run test:e2e
  only:
    - merge_requests
```

**5. Metrics & Motivation:**

- Дашборд с test coverage и trends
- Celebration когда coverage достиг 80%
- Показывал как уменьшилось количество багов

**Результаты (через 3 месяца):**

- ✅ Test coverage: 0% → 82%
- ✅ Баги detected до QA: 70% increase
- ✅ Время QA per release: 3 дня → 18 часов
- ✅ Production bugs: ↓60%
- ✅ Developer confidence: значительно выше

**Challenges:**

- Первое время developers сопротивлялись ("тесты - это долго")
- Решение: показал примеры как тесты сэкономили часы debugging

---

### 13. "Опиши test pyramid. Какой процент каждого типа тестов?"

**Ответ:**

```
      /\
     /  \    E2E Tests (10%)
    /____\
   /      \  Integration Tests (20%)
  /________\
 /          \ Unit Tests (70%)
/____________\
```

**1. Unit Tests (70%) - основа пирамиды:**

**Что тестируют:** Отдельные функции, хуки, компоненты в изоляции

**Преимущества:**

- ⚡ Очень быстрые (миллисекунды)
- 💰 Дешевые в поддержке
- 🎯 Легко найти что сломалось

```typescript
// utils/formatPrice.test.ts
describe('formatPrice', () => {
  it('formats USD correctly', () => {
    expect(formatPrice(1234.56, 'USD')).toBe('$1,234.56');
  });

  it('handles zero', () => {
    expect(formatPrice(0, 'USD')).toBe('$0.00');
  });
});

// components/Button.test.tsx
describe('Button', () => {
  it('calls onClick when clicked', () => {
    const onClick = jest.fn();
    render(<Button onClick={onClick}>Click me</Button>);

    fireEvent.click(screen.getByText('Click me'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
```

**2. Integration Tests (20%):**

**Что тестируют:** Взаимодействие между компонентами, API calls, data flow

```typescript
// features/products/ProductList.integration.test.tsx
import { server } from '@/mocks/server';
import { http, HttpResponse } from 'msw';

describe('ProductList Integration', () => {
  it('loads and displays products', async () => {
    // Mock API response
    server.use(
      http.get('/api/products', () => {
        return HttpResponse.json([
          { id: '1', name: 'Product 1', price: 100 }
        ]);
      })
    );

    render(<ProductList />);

    // Wait for products to load
    expect(await screen.findByText('Product 1')).toBeInTheDocument();
    expect(screen.getByText('$100')).toBeInTheDocument();
  });

  it('shows error on API failure', async () => {
    server.use(
      http.get('/api/products', () => {
        return HttpResponse.json(null, { status: 500 });
      })
    );

    render(<ProductList />);

    expect(await screen.findByText(/error/i)).toBeInTheDocument();
  });
});
```

**3. E2E Tests (10%) - вершина пирамиды:**

**Что тестируют:** Critical user journeys от начала до конца

**Почему меньше:**

- 🐌 Медленные (секунды/минуты)
- 💸 Дорогие в поддержке
- 🔴 Flaky (могут падать без причины)

```typescript
// tests/e2e/checkout.spec.ts
test("complete checkout flow", async ({ page }) => {
  await page.goto("/products");

  // Add to cart
  await page.click("text=Add to cart");
  await page.click("text=Cart (1)");

  // Checkout
  await page.click("text=Checkout");
  await page.fill('[name="email"]', "test@example.com");
  await page.fill('[name="card"]', "4242424242424242");
  await page.click("text=Pay");

  // Verify success
  await expect(page.locator("text=Order confirmed")).toBeVisible();
});
```

**Почему именно 70/20/10:**

- **Скорость:** Unit tests за секунды, E2E за минуты
- **Стоимость:** Unit tests дешевы, E2E дороги
- **Надежность:** Unit tests стабильны, E2E flaky
- **ROI:** Больше unit tests = больше coverage за меньшие деньги

---

### 14. "Когда использовать unit tests, integration tests, E2E tests?"

**Ответ:**

**Unit Tests - когда:**

✅ **Используй для:**

- **Pure functions** (input → output, без side effects)
- **Utility functions** (formatters, validators, helpers)
- **Business logic** (calculations, transformations)
- **Custom hooks** (в изоляции)
- **UI components** (render, props, events)

```typescript
// ✅ Perfect for unit testing
function calculateDiscount(price: number, percent: number): number {
  return price * (percent / 100);
}

// ✅ Perfect for unit testing
function useCounter(initialValue = 0) {
  const [count, setCount] = useState(initialValue);
  const increment = () => setCount((c) => c + 1);
  return { count, increment };
}
```

❌ **Не используй для:**

- Взаимодействия между компонентами
- API calls (это integration level)
- Complex user flows

---

**Integration Tests - когда:**

✅ **Используй для:**

- **API integration** (компонент + API call)
- **Взаимодействие компонентов** (parent + children)
- **React Query / SWR** (data fetching + caching)
- **Forms** (validation + submission)
- **Context providers** (state + consumers)

```typescript
// ✅ Perfect for integration testing
function ProductPage() {
  const { data: product } = useQuery(['product'], fetchProduct);
  const mutation = useMutation(updateProduct);

  return (
    <ProductForm
      product={product}
      onSubmit={mutation.mutate}
    />
  );
}
```

**Mock strategy:**

- Mock external APIs через MSW
- Реальные React компоненты
- Реальный state management

---

**E2E Tests - когда:**

✅ **Используй для ТОЛЬКО критических flows:**

- **Authentication** (sign up, login, logout)
- **Checkout process** (cart → payment → confirmation)
- **Core business flows** (create post, purchase item)
- **Critical paths** (без которых app не работает)

```typescript
// ✅ Perfect for E2E testing
test("user can sign up and make first purchase", async ({ page }) => {
  // Complete real user journey
  await page.goto("/");
  await page.click("text=Sign up");
  // ... full flow
  await expect(page).toHaveURL("/order-confirmation");
});
```

❌ **Не используй E2E для:**

- Edge cases (используй unit tests)
- UI variations (используй unit tests)
- Error states (используй integration tests)

**Причина:** E2E tests медленные и хрупкие. Используй их только для того, что НЕЛЬЗЯ протестировать на нижних уровнях.

---

**Decision Tree:**

```
Это pure function или utility?
└─ Yes → Unit Test

Нужен API call или взаимодействие компонентов?
└─ Yes → Integration Test

Это critical user journey от начала до конца?
└─ Yes → E2E Test (только если действительно critical!)
```

---

### 15. "Почему Playwright становится популярнее Cypress?"

**Ответ:**

**Основные преимущества Playwright:**

**1. Multi-browser support из коробки:**

```typescript
// Playwright - один тест, все браузеры
import { test } from "@playwright/test";

test("works everywhere", async ({ page }) => {
  // Автоматически тестируется в Chrome, Firefox, Safari
});

// Cypress - нужны дополнительные настройки для Firefox/Safari
```

**2. True parallelization:**

```bash
# Playwright - параллельно по умолчанию
npx playwright test --workers=4

# Cypress - нужен paid plan для параллелизации
```

**3. Multiple tabs/contexts:**

```typescript
// Playwright - просто
test("multi-tab", async ({ context }) => {
  const page1 = await context.newPage();
  const page2 = await context.newPage();
  await page1.goto("/admin");
  await page2.goto("/user");
});

// Cypress - не поддерживает multiple tabs
```

**4. Лучше для Next.js:**

```typescript
// Playwright понимает Server Components
await page.waitForLoadState("networkidle");

// Официальная рекомендация Vercel
```

**5. Network interception более мощный:**

```typescript
// Playwright
await page.route("**/api/products", (route) => {
  route.fulfill({ json: mockProducts });
});

// Более гибкий чем Cypress intercept
```

**6. Auto-waiting умнее:**

```typescript
// Playwright - ждет автоматически
await page.click("button"); // Подождет пока button станет visible и enabled

// Cypress - иногда нужны явные cy.wait()
```

**7. Trace Viewer для debugging:**

```typescript
npx playwright test --trace on

// Открывает timeline с:
// - Screenshots каждого шага
// - Network requests
// - Console logs
// - DOM snapshots
```

**8. Component testing (новое):**

```typescript
// Playwright может тестить компоненты как Cypress
import { test } from '@playwright/experimental-ct-react';

test('Button', async ({ mount }) => {
  const component = await mount(<Button>Click</Button>);
  await component.click();
});
```

**Когда все еще выбрать Cypress:**

- ✅ Time-travel debugging нравится больше
- ✅ Команда уже знает Cypress
- ✅ Не нужна multi-browser поддержка

**Почему я выбираю Playwright для новых проектов:**

- Быстрее (parallel execution)
- Multi-browser без hassle
- Лучше для Next.js App Router
- Активная разработка от Microsoft
- Бесплатные features (в Cypress за paid plan)

---

### 16. "Как тестировать Server Components в Next.js?"

**Ответ:**

Server Components - новая парадигма, подход к тестированию другой.

**1. Unit testing Server Components (Playwright):**

```typescript
// app/products/ProductList.tsx - Server Component
async function ProductList() {
  const products = await db.products.findMany();

  return (
    <ul>
      {products.map(p => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}

// tests/ProductList.spec.tsx
import { test, expect } from '@playwright/experimental-ct-react';

test('ProductList renders products', async ({ mount, page }) => {
  // Mock database
  await mockDatabase([
    { id: '1', name: 'Product 1' },
    { id: '2', name: 'Product 2' }
  ]);

  await mount(<ProductList />);

  await expect(page.locator('text=Product 1')).toBeVisible();
  await expect(page.locator('text=Product 2')).toBeVisible();
});
```

**2. E2E testing (рекомендуется):**

```typescript
// tests/e2e/products.spec.ts
import { test, expect } from "@playwright/test";

test("loads products from database", async ({ page }) => {
  await page.goto("/products");

  // Server Component рендерится на сервере
  await expect(page.locator('[data-testid="product-card"]')).toHaveCount(3);

  // Проверяем что HTML уже содержит контент (не loading state)
  const html = await page.content();
  expect(html).toContain("Product 1");
});
```

**3. Integration testing Server Actions:**

```typescript
// app/actions/products.ts
"use server";

export async function createProduct(formData: FormData) {
  const name = formData.get("name");
  const product = await db.products.create({ data: { name } });
  revalidatePath("/products");
  return { success: true, product };
}

// tests/integration/products.test.ts
import { createProduct } from "@/app/actions/products";

describe("createProduct", () => {
  it("creates product and revalidates", async () => {
    const formData = new FormData();
    formData.append("name", "New Product");

    const result = await createProduct(formData);

    expect(result.success).toBe(true);
    expect(result.product.name).toBe("New Product");
  });
});
```

**4. Mocking database для тестов:**

```typescript
// tests/setup.ts
import { PrismaClient } from "@prisma/client";
import { mockDeep, mockReset } from "jest-mock-extended";

export const prismaMock = mockDeep<PrismaClient>();

beforeEach(() => {
  mockReset(prismaMock);
});

// tests/products.test.ts
import { prismaMock } from "./setup";

test("fetches products", async () => {
  prismaMock.products.findMany.mockResolvedValue([
    { id: "1", name: "Test Product" },
  ]);

  // Test server component or action
});
```

**5. Testing с real database (рекомендуется для integration):**

```typescript
// tests/integration/products.test.ts
import { db } from "@/lib/db";

beforeAll(async () => {
  // Setup test database
  await db.$connect();
});

afterAll(async () => {
  // Cleanup
  await db.products.deleteMany();
  await db.$disconnect();
});

test("product integration", async () => {
  await db.products.create({
    data: { name: "Test Product" },
  });

  // Test the actual Server Component
});
```

**Best Practice для Server Components:**

1. **E2E tests** для user flows (Playwright)
2. **Integration tests** для Server Actions
3. **Unit tests** для business logic (pure functions)
4. **Не тestируй** rendering напрямую (это работа RSC runtime)

**Ключевое отличие от Client Components:**

- Server Components рендерятся на сервере → тестируй как API endpoints
- Client Components рендерятся в браузере → тестируй как обычно (RTL)

---

### 17. "Что считаешь хорошим test coverage? Почему не 100%?"

**Ответ:**

**Хороший test coverage: 80-85%**

**Почему не 100%:**

**1. Diminishing Returns (закон уменьшающейся отдачи):**

> **Diminishing returns** = когда каждое следующее усилие приносит всё меньше результата
> Пример: первые 50% coverage легко достичь, последние 5% требуют огромных усилий

```
Coverage 0%  → 50%:  🚀 Огромная польза, малые затраты (1 день работы)
Coverage 50% → 80%:  ✅ Хорошая польза, средние затраты (3 дня работы)
Coverage 80% → 95%:  ⚠️  Малая польза, большие затраты (7 дней работы)
Coverage 95% → 100%: ❌ Почти нет пользы, огромные затраты (14 дней работы)
```

**Вывод:** 80% coverage = оптимальный баланс между качеством и затратами времени

**2. Что НЕ нужно тестировать:**

```typescript
// ❌ Не тестируй - типы (TypeScript это делает)
interface User {
  id: string;
  name: string;
}

// ❌ Не тестируй - trivial code
function getUserName(user: User) {
  return user.name; // Слишком просто
}

// ❌ Не тестируй - third-party library code
import { format } from "date-fns";
// date-fns уже протестирован

// ❌ Не тестируй - generated code
// Prisma client, GraphQL codegen, etc.

// ❌ Не тестируй - constants
export const API_URL = "https://api.example.com";
```

**3. Что НУЖНО тестировать (приоритет):**

```typescript
// ✅ 1. Business logic (priority #1)
function calculateDiscount(cart: Cart, user: User): number {
  if (user.isPremium) return cart.total * 0.2;
  if (cart.total > 100) return cart.total * 0.1;
  return 0;
}

// ✅ 2. Edge cases
test("handles empty cart", () => {
  expect(calculateDiscount(emptyCart, user)).toBe(0);
});

// ✅ 3. Critical paths
test("checkout process works", async () => {
  // E2E test
});

// ✅ 4. Bug-prone areas
// Код который часто ломается
```

**4. Coverage не равно качество:**

```typescript
// 100% coverage, но плохой тест ❌
test("function exists", () => {
  expect(calculateDiscount).toBeDefined(); // Бесполезно!
});

// 80% coverage, но хороший тест ✅
test("premium users get 20% discount", () => {
  const result = calculateDiscount(cart, premiumUser);
  expect(result).toBe(20);
});
```

**Мои целевые метрики:**

| Type              | Target Coverage | Why                          |
| ----------------- | --------------- | ---------------------------- |
| Utility functions | 95%+            | Легко тестировать, критично  |
| Business logic    | 90%+            | Высокий ROI                  |
| Components        | 75-80%          | Balance между effort и value |
| E2E               | Critical paths  | 5-10 key journeys            |
| Overall           | 80-85%          | Sweet spot                   |

**Red flags:**

🚩 **Coverage слишком низкий (<60%):**

- Высокий риск багов
- Сложный refactoring

🚩 **Coverage слишком высокий (>95%):**

- Тесты ради coverage, не ради качества
- Много времени на maintenance
- Testing trivial code

**Правильный подход:**

```typescript
// Не это ❌
"Нам нужно 100% coverage!"

// А это ✅
"Давайте покроем тестами:
1. Весь business logic
2. Критические user flows
3. Баг-prone areas
4. Все что сломается = проблемы для users"
```

**В моем E-commerce проекте:**

- Utility functions: 92% coverage
- Business logic: 88% coverage
- Components: 76% coverage
- Overall: 82% coverage
- E2E: 8 critical flows

**Результат:** 0.5% production bugs, быстрый refactoring, confident deploys.

**Bottom line:** Лучше 80% хороших тестов, чем 100% тестов ради coverage.

---

### 18. "TDD (Test-Driven Development) - твой опыт?"

**Ответ:**

**TDD цикл (Red-Green-Refactor):**

```
1. 🔴 Red:    Write failing test
2. 🟢 Green:  Write minimal code to pass
3. 🔵 Refactor: Improve code quality
4. Repeat
```

**Мой опыт - использую TDD для:**

**✅ Когда TDD хорош:**

**1. Pure functions / Business logic:**

```typescript
// Step 1: Red - Write test first
test("calculateShipping calculates correctly", () => {
  expect(calculateShipping(100, "US")).toBe(10);
  expect(calculateShipping(200, "US")).toBe(0); // Free shipping
  expect(calculateShipping(100, "EU")).toBe(20);
});

// Step 2: Green - Minimal implementation
function calculateShipping(total: number, region: string): number {
  if (total >= 200) return 0;
  return region === "US" ? 10 : 20;
}

// Step 3: Refactor - Improve
const SHIPPING_RATES = {
  US: 10,
  EU: 20,
} as const;

const FREE_SHIPPING_THRESHOLD = 200;

function calculateShipping(
  total: number,
  region: keyof typeof SHIPPING_RATES,
): number {
  if (total >= FREE_SHIPPING_THRESHOLD) return 0;
  return SHIPPING_RATES[region];
}
```

**2. Bug fixes:**

```typescript
// Bug report: Discount code "SAVE10" не работает

// Step 1: Write failing test для бага
test("applies SAVE10 discount code", () => {
  const result = applyDiscount(100, "SAVE10");
  expect(result).toBe(90);
});

// Step 2: Fix bug
function applyDiscount(price: number, code: string): number {
  if (code === "SAVE10") return price * 0.9; // Was missing
  return price;
}

// Now test passes ✅
```

**3. API contracts:**

```typescript
// Step 1: Define expected API behavior
test("POST /api/users creates user", async () => {
  const response = await request(app)
    .post("/api/users")
    .send({ name: "John", email: "john@example.com" });

  expect(response.status).toBe(201);
  expect(response.body).toMatchObject({
    id: expect.any(String),
    name: "John",
    email: "john@example.com",
  });
});

// Step 2: Implement
app.post("/api/users", async (req, res) => {
  const user = await db.users.create({ data: req.body });
  res.status(201).json(user);
});
```

**❌ Когда TDD НЕ использую:**

**1. UI/UX exploration:**

```typescript
// Сложно написать тест когда не знаю как UI будет выглядеть
// Сначала протotyping, потом тесты
```

**2. Spike/Research:**

```typescript
// Эксперименты с новой библиотекой
// Тесты после proof-of-concept
```

**3. Simple CRUD:**

```typescript
// Trivial code не требует TDD
function getUser(id: string) {
  return db.users.findUnique({ where: { id } });
}
```

**4. Tight deadlines:**

```typescript
// TDD медленнее вначале
// Для MVP иногда пишу код сразу, потом тесты
```

**Преимущества TDD (по моему опыту):**

✅ **Better design:**

```typescript
// TDD заставляет писать тестируемый код
// Тестируемый код = хороший дизайн
```

✅ **Confidence:**

```typescript
// Знаю что код работает сразу после написания
// Не нужно manual testing
```

✅ **Documentation:**

```typescript
// Тесты показывают как использовать код
test("examples serve as docs", () => {
  // Clear usage example
});
```

✅ **Faster debugging:**

```typescript
// Bug? Тест уже показывает что сломалось
// Не нужно debugger и console.log
```

**Недостатки TDD:**

❌ **Slower initially:**

```typescript
// Первое время кажется что медленнее
// На самом деле экономит время в long-term
```

❌ **Learning curve:**

```typescript
// Нужно думать о тесах по-другому
```

❌ **Over-testing риск:**

```typescript
// Можно тестировать trivia
// Нужен опыт чтобы знать что тестировать
```

**Мой подход (Pragmatic TDD):**

```typescript
// ✅ TDD для важного:
- Business logic
- Bug fixes
- Critical functions

// ⚠️ Tests after для:
- UI components (после design approval)
- Simple CRUD
- Experiments

// ❌ No tests для:
- Trivial code
- Types (TypeScript checks)
- Third-party wrapper
```

**Совет:**
Начни с TDD для pure functions. Когда привыкнешь, расширяй на components и API.

---

### 19. "Что такое flaky tests и как с ними бороться?"

**Ответ:**

**Flaky test** = тест который иногда pass, иногда fail без изменений в коде.

**Проблема:**

```bash
# Run 1
✅ test passes

# Run 2 (тот же код!)
❌ test fails

# Run 3
✅ test passes again
```

**Почему flaky tests опасны:**

- Developers игнорируют failed tests
- CI/CD ненадежен
- Теряется доверие к тестам
- Время тратится на re-runs

---

**Причины и решения:**

**1. Timing issues (самая частая причина):**

```typescript
// ❌ Плохо - race condition
test('loads data', async () => {
  render(<ProductList />);

  // Может не успеть загрузиться!
  expect(screen.getByText('Product 1')).toBeInTheDocument();
});

// ✅ Хорошо - async waiting
test('loads data', async () => {
  render(<ProductList />);

  // Ждем пока появится
  expect(await screen.findByText('Product 1')).toBeInTheDocument();
  //     ^^^^^ async wait
});
```

**2. Порядок выполнения тестов:**

```typescript
// ❌ Плохо - тесты зависят друг от друга
let userId: string;

test("creates user", async () => {
  userId = await createUser();
  expect(userId).toBeDefined();
});

test("gets user", async () => {
  const user = await getUser(userId); // Зависит от предыдущего теста!
  expect(user).toBeDefined();
});

// ✅ Хорошо - каждый тест независим
test("creates user", async () => {
  const userId = await createUser();
  expect(userId).toBeDefined();
});

test("gets user", async () => {
  // Setup для этого теста
  const userId = await createUser();
  const user = await getUser(userId);
  expect(user).toBeDefined();
});
```

**3. Global state (shared between tests):**

```typescript
// ❌ Плохо - shared state
const cart = { items: [] };

test("adds item to cart", () => {
  addItem(cart, "product-1");
  expect(cart.items).toHaveLength(1);
});

test("cart is empty", () => {
  expect(cart.items).toHaveLength(0); // Fails если первый тест ran first!
});

// ✅ Хорошо - cleanup между тестами
beforeEach(() => {
  cart.items = []; // Reset state
});

// Или better - новый объект для каждого теста
test("adds item to cart", () => {
  const cart = { items: [] };
  addItem(cart, "product-1");
  expect(cart.items).toHaveLength(1);
});
```

**4. External dependencies:**

```typescript
// ❌ Плохо - зависит от real API
test("fetches products", async () => {
  const products = await fetch("https://api.example.com/products");
  // API может быть down, slow, или return разные данные
});

// ✅ Хорошо - mock API
test("fetches products", async () => {
  server.use(
    http.get("https://api.example.com/products", () => {
      return HttpResponse.json([{ id: "1", name: "Product 1" }]);
    }),
  );

  const products = await fetch("https://api.example.com/products");
  expect(products).toHaveLength(1);
});
```

**5. Недетерминированные данные:**

```typescript
// ❌ Плохо - random data
test("creates user with id", () => {
  const user = createUser();
  expect(user.id).toBe(Math.random().toString()); // Разный каждый раз!
});

// ✅ Хорошо - predictable data
test("creates user with id", () => {
  const user = createUser();
  expect(user.id).toMatch(/^user-\d+$/); // Pattern match
});
```

**6. Browser timing (E2E):**

```typescript
// ❌ Плохо - fixed timeout
await page.waitForTimeout(1000); // Может быть 900ms or 1100ms

// ✅ Хорошо - wait for condition
await page.waitForSelector('[data-testid="product"]');
await page.waitForLoadState("networkidle");
```

---

**Как найти flaky tests:**

**1. Run multiple times:**

```bash
# Playwright
npx playwright test --repeat-each=10

# Jest
npm test -- --runInBand --testPathPattern=flaky.test.ts
```

**2. Вести список flaky tests:**

```typescript
// Mark as flaky
test.skip("flaky test", () => {
  // TODO: Fix flakiness
});
```

**3. CI metrics:**

```yaml
# Track test stability
test:
  script:
    - npm test
  retry: 2 # Auto-retry failed tests
  allow_failure: false
```

---

**Best practices:**

✅ **Всегда используй async/await:**

```typescript
await screen.findByText("..."); // ✅
screen.getByText("..."); // ❌ может быть race condition
```

✅ **Cleanup после тестов:**

```typescript
afterEach(() => {
  jest.clearAllMocks();
  cleanup();
});
```

✅ **Каждый тест независим:**

```typescript
// Можно запускать в любом порядке
test.only('single test', () => { ... });
```

✅ **Mock external dependencies:**

```typescript
// Time, random, API, etc.
jest.useFakeTimers();
Math.random = jest.fn(() => 0.5);
```

---

**Red flags для flaky tests:**

🚩 Тесты падают только в CI, не локально
🚩 Тесты падают на определенном времени (timezone issues)
🚩 Тесты падают при параллельном запуске
🚩 Тесты зависят от порядка выполнения

**Если тест flaky:**

1. Добавь `test.skip()` временно
2. Исправь root cause
3. Run multiple times чтобы убедиться
4. Remove skip

**Golden rule:** Flaky test хуже чем нет теста. Fix or delete.

---

### 20. "Когда использовать mocks, stubs, spies?"

**Ответ:**

**Test Doubles - разные типы:**

```
Real Implementation
└── Test Doubles
    ├── Dummy (просто placeholder)
    ├── Stub (возвращает фиксированное значение)
    ├── Mock (ожидаемое поведение)
    ├── Spy (отслеживает calls)
    └── Fake (упрощенная реализация)
```

---

**1. Mock - когда нужно проверить ВЗАИМОДЕЙСТВИЕ:**

```typescript
// ✅ Используй Mock когда важно ЧТО вызвалось и С КАКИМИ параметрами

test('clicking button calls analytics', () => {
  const mockAnalytics = jest.fn();

  render(<Button onClick={() => mockAnalytics('button_click', { id: '123' })} />);

  fireEvent.click(screen.getByRole('button'));

  // Проверяем ЧТО вызвалось
  expect(mockAnalytics).toHaveBeenCalled Times(1);
  expect(mockAnalytics).toHaveBeenCalledWith('button_click', { id: '123' });
});

// Real-world example
test('submitting form calls API with correct data', async () => {
  const mockCreateUser = jest.fn().mockResolvedValue({ id: '123' });

  render(<SignupForm createUser={mockCreateUser} />);

  await userEvent.type(screen.getByLabelText('Email'), 'test@test.com');
  await userEvent.click(screen.getByText('Sign up'));

  expect(mockCreateUser).toHaveBeenCalledWith({
    email: 'test@test.com'
  });
});
```

**Когда использовать Mocks:**

- External API calls
- Analytics tracking
- Event handlers
- Services/dependencies

---

**2. Stub - когда нужно КОНТРОЛИРОВАТЬ возвращаемые значения:**

```typescript
// ✅ Используй Stub когда важно ЧТО возвращается

test('shows premium badge for premium users', () => {
  // Stub возвращает фиксированное значение
  const stubUser = {
    id: '123',
    name: 'John',
    isPremium: true  // ← Stub data
  };

  render(<UserProfile user={stubUser} />);

  expect(screen.getByText('Premium Member')).toBeInTheDocument();
});

// С MSW (modern approach)
test('shows products from API', async () => {
  // Stub API response
  server.use(
    http.get('/api/products', () => {
      return HttpResponse.json([
        { id: '1', name: 'Product 1', price: 100 }
      ]);
    })
  );

  render(<ProductList />);

  expect(await screen.findByText('Product 1')).toBeInTheDocument();
});
```

**Когда использовать Stubs:**

- API responses
- Database queries
- File system reads
- Date/Time (фиксированное время для тестов)

```typescript
// Stub Date
jest.useFake Timers();
jest.setSystemTime(new Date('2026-02-12'));

test('shows correct date', () => {
  render(<DateDisplay />);
  expect(screen.getByText('February 12, 2026')).toBeInTheDocument();
});
```

---

**3. Spy - когда нужно ОТСЛЕЖИВАТЬ настоящую функцию:**

```typescript
// ✅ Используй Spy когда хочешь СЛЕДИТЬ за real implementation

test('useEffect calls fetchData on mount', () => {
  const fetchData = jest.fn();
  const spy = jest.spyOn(api, 'fetchData');

  render(<Component />);

  // Реальная функция вызвалась
  expect(spy).toHaveBeenCalledTimes(1);

  spy.mockRestore(); // Cleanup
});

// Real-world example
test('console.error is called on error', () => {
  const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

  // Trigger error
  render(<ComponentThatErrors />);

  expect(consoleErrorSpy).toHaveBeenCalledWith(
    expect.stringContaining('Error:')
  );

  consoleErrorSpy.mockRestore();
});
```

**Когда использовать Spies:**

- console.log/error/warn
- window.location
- document.createElement
- Existing methods в классах

---

**4. Fake - упрощенная работающая реализация:**

```typescript
// ✅ Используй Fake для сложной зависимости

// Real database слишком медленный для unit tests
class FakeDatabase {
  private data: Map<string, any> = new Map();

  async find(id: string) {
    return this.data.get(id);
  }

  async create(data: any) {
    const id = Math.random().toString();
    this.data.set(id, data);
    return { id, ...data };
  }
}

test("service creates user", async () => {
  const fakeDb = new FakeDatabase();
  const service = new UserService(fakeDb);

  const user = await service.createUser({ name: "John" });

  expect(user.name).toBe("John");
});
```

**Когда использовать Fakes:**

- In-memory database для тестов
- Fake localStorage
- Fake timer
- Fake file system

---

**Decision tree:**

```
Нужно проверить что функция ВЫЗВАЛАСЬ?
└─ Yes → Mock (jest.fn())

Нужно КОНТРОЛИРОВАТЬ возвращаемое значение?
└─ Yes → Stub (mockResolvedValue, MSW)

Нужно ОТСЛЕЖИВАТЬ реальную функцию?
└─ Yes → Spy (jest.spyOn())

Нужна РАБОТАЮЩАЯ упрощенная версия?
└─ Yes → Fake (class implementation)
```

---

**Best practices:**

**✅ DO:**

```typescript
// Mock external dependencies
jest.mock("@/lib/analytics");

// Stub API responses
server.use(http.get("/api", () => HttpResponse.json(data)));

// Spy on side effects
const spy = jest.spyOn(console, "warn");
```

**❌ DON'T:**

```typescript
// Don't mock everything
jest.mock("./helpers"); // Может быть не нужно

// Don't overuse spies
jest.spyOn(Math, "random"); // Better stub

// Don't create complex fakes
// Лучше integration test с real thing
```

---

**Мой подход:**

**Unit tests:**

- Mock external services (API, DB)
- Stub data shapes
- Spy на console/window

**Integration tests:**

- Stub only external APIs (MSW)
- Real components
- Real state management

**E2E tests:**

- Никакие mocks/stubs
- Real API (или staging)
- Real browser

**Правило:** Чем выше уровень тестирования, тем меньше mocking.

---

### 21. "MSW (Mock Service Worker) - когда использовать?"

**Ответ:**

MSW = перехватывает network requests на уровне Service Worker.

**Когда использовать MSW:**

✅ **Integration tests:**

```typescript
// Mock API для тестов
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";

const server = setupServer(
  http.get("/api/products", () => {
    return HttpResponse.json([{ id: "1", name: "Product 1", price: 100 }]);
  }),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());
```

✅ **Development (Storybook, local dev):**

```typescript
// Browser mode для development
if (process.env.NODE_ENV === "development") {
  const { worker } = await import("./mocks/browser");
  worker.start();
}
```

✅ **E2E tests с mock data:**

```typescript
// Изолированное тестирование без real API
```

**Преимущества:**

- Одни и те же mocks для tests и development
- Перехватывает fetch/axios/любые HTTP
- Не нужно менять код приложения

---

### 22. "React Testing Library vs Enzyme - разница?"

**Ответ:**

| Feature      | RTL                      | Enzyme                            |
| ------------ | ------------------------ | --------------------------------- |
| Философия    | Test как user            | Test implementation               |
| Запросы      | user-facing (text, role) | Implementation (className, state) |
| State access | ❌ Нет                   | ✅ wrapper.state()                |
| Поддержка    | ✅ Active                | ⚠️ React 18 issues                |

**RTL (современный стандарт):**

```typescript
// Test что user видит
test('shows error message', () => {
  render(<Form />);
  fireEvent.click(screen.getByText('Submit'));
  expect(screen.getByText('Error!')).toBeInTheDocument();
});
```

**Enzyme (legacy):**

```typescript
// Test implementation details
const wrapper = shallow(<Form />);
wrapper.find('button').simulate('click');
expect(wrapper.state('error')).toBe('Error!');
```

**Почему RTL лучше:**

- Тestируешь как user, не implementation
- Рефакторинг не ломает тесты
- Лучше для accessibility

---

### 23. "Как интегрировать тесты в CI/CD pipeline?"

**Ответ:**

```yaml
# .gitlab-ci.yml
stages:
  - test
  - build
  - deploy

unit-tests:
  stage: test
  script:
    - npm ci
    - npm run test:unit
  coverage: '/All files[^|]*\|[^|]*\s+([\d\.]+)/'

e2e-tests:
  stage: test
  services:
    - postgres:14
  script:
    - npx playwright install --with-deps
    - npm run test:e2e
  artifacts:
    when: on_failure
    paths:
      - playwright-report/
      - test-results/

build:
  stage: build
  dependencies:
    - unit-tests
    - e2e-tests
  script:
    - npm run build
```

**Best practices:**

- Unit tests обязательны (блокируют build)
- E2E мгут retry (flaky)
- Parallel execution для скорости
- Artifacts для debugging

---

### 24. "Parallel test execution - как организовать?"

**Ответ:**

> **Parallel execution** (параллельное выполнение) = запуск нескольких тестов одновременно для ускорения
>
> Пример: 100 тестов последовательно = 10 минут, параллельно на 4 ядрах = 2.5 минуты

**Playwright (built-in):**

```bash
npx playwright test --workers=4  # 4 теста одновременно
# По умолчанию = количество CPU cores
```

**Jest:**

```bash
jest --maxWorkers=50%  # 50% CPU cores
jest --maxWorkers=4     # Явно 4 worker процесса
```

**Стратегия:**

- **Unit tests**: всегда параллельно (fast, isolated, без side effects)
- **E2E tests**: параллельно с isolated browser contexts (каждый тест = свой браузер)
- **Integration tests**: может быть последовательно если shared database

**Database isolation для параллелизма:**

```typescript
test.beforeEach(async () => {
  // Каждый test свой database или namespace
  await db.migrate();
  // or
  const testDb = `test_db_${Math.random()}`;
});
```

**Настройка CI (GitLab):**

```yaml
e2e:
  parallel:
    matrix:
      - SHARD: [1, 2, 3, 4] # Разделяем тесты на 4 части
  script:
    - npx playwright test --shard=$SHARD/4
    # Каждый job запускает 1/4 часть тестов
```

**Преимущества:**

- ⚡ Скорость: 4x быстрее с 4 workers
- 🚀 Быстрый feedback в CI/CD
- 💰 Меньше времени ожидания для developers

**Когда НЕ использовать:**

- Тесты с shared state (race conditions)
- Tests зависят друг от друга (порядок важен)
- Ограниченные ресурсы (CPU, memory)

---

## 🔷 TypeScript Advanced

### 25. "Объясни что такое Generics простыми словами"

_(См. ответ #4 выше - уже ответил)_

---

### 26. "В чем разница между `<T>` и `<T extends SomeType>`?"

**Ответ:**

**`<T>` - любой тип:**

```typescript
function identity<T>(value: T): T {
  return value;
}

identity("hello"); // T = string
identity(123); // T = number
identity({}); // T = object
// T может быть ЧТО УГОДНО
```

**`<T extends SomeType>` - ограничение (constraint):**

```typescript
interface HasId {
  id: string;
}

function getEntityId<T extends HasId>(entity: T): string {
  return entity.id; // ✅ TypeScript знает что id есть
}

getEntityId({ id: "123", name: "John" }); // ✅ OK
getEntityId({ name: "John" }); // ❌ Error: нет id
```

**Real-world примеры:**

```typescript
// Array methods
interface HasLength {
  length: number;
}

function getFirstTwo<T extends HasLength>(arr: T): T {
  // ...arr.slice не работает для всех типов с length
  // Но мы знаем что length есть
}

// React component props
interface BaseProps {
  className?: string;
  children?: React.ReactNode;
}

function withLogging<P extends BaseProps>(Component: React.ComponentType<P>) {
  return (props: P) => {
    console.log('Rendering:', props.className);
    return <Component {...props} />;
  };
}

// Database queries
interface Entity {
  id: string;
  createdAt: Date;
}

async function findById<T extends Entity>(
  collection: string,
  id: string
): Promise<T> {
  // Знаем что result будет иметь id и createdAt
  const result = await db.collection(collection).findOne({ id });
  return result as T;
}
```

**Когда использовать:**

`<T>` - когда тип может быть любым
`<T extends Something>` - когда нужны определенные свойства/методы

---

### 27. "Что такое Mapped Types? Приведи пример"

**Ответ:**

**Mapped Type** = создание нового типа на основе существующего, трансформируя каждое свойство.

**Syntax:**

```typescript
type MappedType<T> = {
  [Property in keyof T]: Transformation;
};
```

**Built-in Mapped Types:**

**1. Partial:**

```typescript
interface User {
  id: string;
  name: string;
  email: string;
}

// Делает все поля optional
type PartialUser = Partial<User>;
// = {
//   id?: string;
//   name?: string;
//   email?: string;
// }

//Implementation:
type Partial<T> = {
  [P in keyof T]?: T[P];
  //               ^ делает optional
};
```

**2. Required (противоположность Partial):**

```typescript
type RequiredUser = Required<PartialUser>;
// Все поля обязательные снова
```

**3. Readonly:**

```typescript
type ReadonlyUser = Readonly<User>;
// = {
//   readonly id: string;
//   readonly name: string;
//   readonly email: string;
// }
```

**4. Pick - выбирает поля:**

```typescript
type UserPreview = Pick<User, "id" | "name">;
// = {
//   id: string;
//   name: string;
// }
```

**5. Omit - исключает поля:**

```typescript
type UserWithoutEmail = Omit<User, "email">;
// = {
//   id: string;
//   name: string;
// }
```

**Custom Mapped Types:**

```typescript
// Все поля становятся string
type Stringify<T> = {
  [K in keyof T]: string;
};

type StringUser = Stringify<User>;
// = {
//   id: string;
//   name: string;
//   email: string;
// }

// Геттеры для всех полей
type Getters<T> = {
  [K in keyof T as `get${Capitalize<string & K>}`]: () => T[K];
};

type UserGetters = Getters<User>;
// = {
//   getId: () => string;
//   getName: () => string;
//   getEmail: () => string;
// }

// Options object
type Options<T> = {
  [K in keyof T]: T[K] | undefined;
};
```

**Real-world example:**

```typescript
// API response wrapping
type ApiResponse<T> = {
  data: T;
  error: string | null;
  loading: boolean;
};

// Make all fields of object nullable (для form draft)
type Nullable<T> = {
  [P in keyof T]: T[P] | null;
};

type UserFormDraft = Nullable<User>;
// Можно сохранять incomplete forms
```

---

### 28. "Разница между `type` и `interface`?"

**Ответ:**

**Когда можно использовать оба:**

```typescript
// Interface
interface User {
  name: string;
  age: number;
}

// Type
type User = {
  name: string;
  age: number;
};
```

**Различия:**

**1. Extending:**

```typescript
// Interface - через extends
interface Person {
  name: string;
}

interface Employee extends Person {
  employeeId: string;
}

// Type - через & (intersection)
type Person = {
  name: string;
};

type Employee = Person & {
  employeeId: string;
};
```

**2. Declaration merging (только interface):**

```typescript
// Interface можно объявлять несколько раз
interface Window {
  myCustomProperty: string;
}

interface Window {
  anotherProperty: number;
}

// Оба merge
const w: Window = {
  myCustomProperty: 'hello',
  anotherProperty: 42,
  // + все original Window properties
};

// Type НЕ merge
type Window = { ... };  // ❌ Error: Duplicate identifier
```

**3. Union types (только type):**

```typescript
// Type может быть union
type Status = 'loading' | 'success' | 'error';
type ID = string | number;

// Interface не может
interface Status = 'loading' | 'success' | 'error'; // ❌ Error
```

**4. Tuples (better с type):**

```typescript
type Point = [number, number];
type RGB = [number, number, number];

// С interface сложнее
interface Point {
  0: number;
  1: number;
  length: 2;
}
```

**5. Utility types (только type):**

```typescript
type UserKeys = keyof User;
type UserPreview = Pick<User, "id" | "name">;
type ReadonlyUser = Readonly<User>;

// С interface не работает
```

**6. Computed properties:**

```typescript
// Type поддерживает
type StatusMessages = {
  [K in Status]: string;
};

// Interface нет (only string/number keys)
interface StatusMessages {
  loading: string;
  success: string;
  error: string;
}
```

**Когда использовать:**

**Interface:**

- ✅ Для object shapes (API, component props)
- ✅ Когда нужен extending / declaration merging
- ✅ Для public APIs (библиотеки)
- ✅ Для классов

```typescript
interface ButtonProps {
  label: string;
  onClick: () => void;
}
```

**Type:**

- ✅ Для unions
- ✅ Для tuples
- ✅ Для utility types
- ✅ Для computed properties
- ✅ Для aliases

```typescript
type Status = "idle" | "loading" | "success" | "error";
type APIStatus<T> = { status: Status; data?: T };
```

**Мое правило:**

- Interface для objects/classes
- Type для все остальное

---

### 29. "Объясни `Partial<T>`, `Pick<T, K>`, `Omit<T, K>`, `Record<K, V>`"

**Ответ:**

**Partial<T>** - все поля optional:

```typescript
interface User {
  id: string;
  name: string;
  email: string;
}
type PartialUser = Partial<User>;
// = { id?: string; name?: string; email?: string; }

// Use case: update функция
function updateUser(id: string, updates: Partial<User>) {
  // Можно обновить только name, или только email
}
```

**Pick<T, K>** - выбирает только указанные поля:

```typescript
type UserPreview = Pick<User, "id" | "name">;
// = { id: string; name: string; }

// Use case: API response без sensitive data
const preview: UserPreview = { id: "123", name: "John" };
```

**Omit<T, K>** - исключает указанные поля:

```typescript
type UserWithoutEmail = Omit<User, "email">;
// = { id: string; name: string; }

// Use case: форма без определенных полей
function CreateUserForm(user: Omit<User, "id">) {
  // id создается автоматически, не нужен в форме
}
```

**Record<K, V>** - создает object type с ключами K и значениями V:

```typescript
type Status = "idle" | "loading" | "success" | "error";
type StatusMessages = Record<Status, string>;
// = {
//   idle: string;
//   loading: string;
//   success: string;
//   error: string;
// }

const messages: StatusMessages = {
  idle: "Ready",
  loading: "Loading...",
  success: "Done!",
  error: "Failed",
};
```

---

### 30. "Type Guards - что это и как создать?"

**Ответ:**

**Type Guard** = функция которая сужает тип во runtime.

**Built-in type guards:**

```typescript
// typeof
if (typeof value === "string") {
  value.toUpperCase(); // TypeScript знает что string
}

// instanceof
if (error instanceof Error) {
  console.log(error.message);
}

// in operator
if ("id" in user) {
  console.log(user.id);
}
```

**Custom type guard:**

```typescript
interface User {
  type: "user";
  name: string;
}

interface Admin {
  type: "admin";
  name: string;
  permissions: string[];
}

// Custom type guard
function isAdmin(person: User | Admin): person is Admin {
  return person.type === "admin";
}

// Usage
function greet(person: User | Admin) {
  if (isAdmin(person)) {
    console.log(person.permissions); // ✅ TypeScript знает что Admin
  } else {
    console.log(person.name); // ✅ TypeScript знает что User
  }
}
```

**Array type guard:**

```typescript
function isStringArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) && value.every((item) => typeof item === "string")
  );
}

if (isStringArray(data)) {
  data.map((s) => s.toUpperCase()); // ✅ Safe
}
```

---

### 31. "Разница между `any`, `unknown`, `never`?"

**Ответ:**

**any** - отключает type checking (опасно!):

```typescript
let value: any = "hello";
value = 123;
value.nonExistentMethod(); // ❌ No error, но runtime crash!

// Use case: legacy code migration, но избегай когда возможно
```

**unknown** - безопасная версия any (требует проверки):

```typescript
let value: unknown = "hello";
value = 123;

// value.toUpperCase(); // ❌ Error: must check type первый

if (typeof value === "string") {
  value.toUpperCase(); // ✅ OK после проверки
}

// Use case: API responses, JSON.parse(), external data
```

**never** - тип который никогда не происходит:

```typescript
// Function that never returns
function throwError(message: string): never {
  throw new Error(message);
  // Never reaches end
}

// Exhaustive checks
type Status = "idle" | "loading" | "success";

function handleStatus(status: Status) {
  switch (status) {
    case "idle":
      return "Idle";
    case "loading":
      return "Loading";
    case "success":
      return "Success";
    default:
      const _exhaustive: never = status;
      // ↑ Error если забыли case!
      return _exhaustive;
  }
}
```

**Hierarchy:**

```
never ⊂ все типы ⊂ unknown ⊂ any
```

---

### 32. "Что такое discriminated unions?"

**Ответ:**

**Discriminated Union** (tagged union) = union с общим полем для различения типов.

**Пример:**

```typescript
interface LoadingState {
  status: 'loading';  // ← discriminant property
}

interface SuccessState {
  status: 'success';  // ← discriminant property
  data: Product[];
}

interface ErrorState {
  status: 'error';    // ← discriminant property
  error: string;
}

type State = LoadingState | SuccessState | ErrorState;

// Type narrowing работает автоматически!
function render(state: State) {
  switch (state.status) {
    case 'loading':
      return <Spinner />;

    case 'success':
      return <ProductList products={state.data} />;
      //                            ↑ TypeScript knows data exists!

    case 'error':
      return <Error message={state.error} />;
      //                     ↑ TypeScript knows error exists!
  }
}
```

**Real-world example (API Response):**

```typescript
type ApiResponse<T> =
  | { success: true; data: T }
  | { success: false; error: string };

async function fetchUser(): Promise<ApiResponse<User>> {
  // ...
}

const response = await fetchUser();

if (response.success) {
  console.log(response.data.name); // ✅ Type-safe!
} else {
  console.log(response.error); // ✅ Type-safe!
}
```

**Преимущества:**

- Exhaustive checks (TypeScript предупредит если забыли case)
- Нет нужды в type guards
- Код читабельнее

---

## ⚡ Next.js Full-Stack

### 33. "В чем основные отличия App Router от Pages Router?"

_(См. ответ выше - уже покрыт)_

---

### 34. "Что такое Server Components?"

_(См. ответ #5 выше)_

---

### 35. "Разница между Server Components и SSR?"

_(См. ответ #5 выше)_

---

### 36. "Можно ли импортировать Server Component в Client Component?"

_(См. ответ #5 выше - да, через children prop)_

---

### 37. "Что такое Server Actions?"

_(См. ответ #6 выше)_

---

### 38. "Разница между Server Actions и API Routes?"

_(См. ответ #6 выше)_

---

### 39. "Объясни SSG, SSR, ISR простыми словами"

_(См. ответ #6 выше)_

---

### 40. "Когда использовать каждую стратегию рендеринга?"

_(См. ответ #6 выше)_

---

### 41. "Streaming SSR - что это и как работает?"

**Ответ:**

**Streaming SSR:**
Отправка HTML chunks по мере готовности. React Suspense boundaries определяют что stream отдельно.

---

### 42. "Edge Runtime vs Node.js Runtime - когда что использовать?"

**Ответ:**

**Edge Runtime:**

- Cold start ~5ms vs ~500ms Node.js
- Ограничения: нет Node.js APIs (fs, crypto)
- Use case: auth, redirects, simple API routes

**Node.js Runtime:**

- Полный доступ к Node.js APIs
- Database operations, file system
- Медленнее cold start, но больше возможностей

---

### 43. "Middleware в Next.js - use cases?"

**Ответ:**

Runs before request completed.

**Use cases:**

- Auth check
- Redirects
- Logging
- A/B testing
- Bot detection

---

## 🏗️ Architecture & Design Patterns

### 44. "Что для тебя Clean Code?"

**Ответ:**

- **Читабельность** - код читается как проза
- **Понятные имена** - `getUserById` а не `getData`
- **Малые ф-ции** - max 20 строк, 1 задача
- **DRY** - не повторяйся
- **Comments only when needed** - code should be self-documenting
- **Tests** - часть clean code

**Пример:**

```typescript
// ❌ Bad
function calc(a: number, b: number, c: string): number {
  if (c === "a") return a + b;
  else if (c === "s") return a - b;
  // что это делает???
}

// ✅ Good
function calculate(
  firstNumber: number,
  secondNumber: number,
  operation: Operation,
): number {
  switch (operation) {
    case "add":
      return add(firstNumber, secondNumber);
    case "subtract":
      return subtract(firstNumber, secondNumber);
  }
}
```

---

### 45. "Объясни SOLID principles для frontend"

**Ответ:**

- **S**ingleResponsibility: компонент = 1 задача
- **O**pen/Closed: extend через props, не modify код
- **L**iskov: subtypes взаимозаменяемы
- **I**nterface Segregation: малые focused interfaces
- **D**ependency Inversion: depend on abstractions

---

### 46. "Single Responsibility - пример компонента"

_(См. ответ #7 выше - примеры polymorphic компонентов)_

---

### 47. "Какие design patterns используешь в React/Next.js?"

**Ответ:**

- **Observer**: React Context, pub/sub
- **Factory**: component creation based on type
- **Module**: custom hooks
- **Strategy**: swappable algorithms (sort, filter)
- **Facade**: API client wrapper

---

### 48. "Observer Pattern - примеры в React"

**Ответ:**

React Context, state management (Zustand, Redux), EventEmitter

---

### 49. "Custom Hooks - это какой паттерн?"

**Ответ:**

Module pattern - инкапсуляция логики в переиспользуемый модуль

---

### 50. "Как организовать структуру папок в большом проекте?"

**Ответ:**

```
src/
├── features/      # Feature-based
├── shared/        # Reusable
└── app/           # Next.js routes
```

_(См. ответ #10 выше для детального примера)_

---

### 51. "Когда нужен Redux/Zustand/Jotai?"

**Ответ:**

- Global client state (theme, user, cart)
- Но Server state -> React Query!

---

### 52. "Server State vs Client State - в чем разница?"

**Ответ:**

- **Server State**: данные с backend (users, products) - React Query/SWR
- **Client State**: UI состояние (modal open, theme) - Zustand/Context

---

## ⚡ Performance Optimization

### 53. "Как диагностировать performance issues в React app?"

**Ответ:**

- Chrome DevTools Performance tab
- React DevTools Profiler
- Lighthouse

---

### 54. "Core Web Vitals - какие метрики важны?"

**Ответ:**

- **LCP** (Largest Contentful Paint) < 2.5s
- **FID** (First Input Delay) < 100ms
- **CLS** (Cumulative Layout Shift) < 0.1

---

### 55. "Когда использовать `React.memo`?"

**Ответ:**

```typescript
// Use when expensive render + props rarely change
const ExpensiveComponent = React.memo(({ data }) => {
  // Heavy computation
  return <div>{processData(data)}</div>;
});
```

---

### 56. "Разница между `useMemo` и `useCallback`?"

**Ответ:**

```typescript
// useMemo - memoize VALUE
const sortedList = useMemo(() => items.sort(), [items]);

// useCallback - memoize FUNCTION
const handleClick = useCallback(() => {
  doSomething(id);
}, [id]);
```

---

### 57. "Как предотвратить unnecessary re-renders?"

**Ответ:**

- React.memo для компонентов
- useCallback для callbacks
- useMemo для expensive computations
- Component composition (children prop)

---

### 58. "Bundle size optimization - твой подход?"

_(См. ответ #61 ниже)_

---

### 59. "Code splitting - как реализовать?"

_(См. ответ #61 ниже - dynamic imports)_

---

### 60. "Tree shaking - что это?"

_(См. ответ #61 ниже - удаление неиспользуемого кода)_

### 61. "Как решить проблему большого bundle для Next.js?"

**Ответ:**

**1. Анализ bundle:**

```bash
npm run build
# Next.js показывает размеры

# Детальный анализ
npm install @next/bundle-analyzer
```

**2. Dynamic imports:**

```typescript
// ❌ Import всего сразу
import HeavyChart from './HeavyChart';

// ✅ Load on demand
const HeavyChart = dynamic(() => import('./HeavyChart'), {
  loading: () => <Skeleton />,
  ssr: false // Don't render on server
});

// Conditional import
if (isAdmin) {
  const AdminPanel = await import('./AdminPanel');
}
```

**3. Tree shaking:**

```typescript
// ❌ Imports whole library
import _ from "lodash";

// ✅ Import only needed
import debounce from "lodash/debounce";

// Or use lodash-es
import { debounce } from "lodash-es";
```

**4. Remove unused dependencies:**

```bash
npx depcheck
npm uninstall unused-package
```

**5. Code splitting по routes:**

```typescript
// Next.js делает автоматически для app/ pages
// Каждый route = отдельный bundle
```

**6. Оптимизация images:**

```tsx
<Image
  src="/big.jpg"
  width={500}
  height={300}
  quality={75} // Default, достаточно
/>
```

**7. Externalize dependencies:**

```javascript
// next.config.js - load from CDN
module.exports = {
  webpack: (config) => {
    config.externals = {
      react: "React",
      "react-dom": "ReactDOM",
    };
    return config;
  },
};
```

**8. Compression:**

```javascript
// next.config.js
module.exports = {
  compress: true, // gzip
};
```

**9. Remove console.logs:**

```javascript
// next.config.js
module.exports = {
  compiler: {
    removeConsole: process.env.NODE_ENV === "production",
  },
};
```

**10. Monitor:**

```typescript
// Report to analytics
export function reportWebVitals(metric) {
  if (metric.name === "FCP" || metric.name === "LCP") {
    sendToAnalytics(metric);
  }
}
```

**Target sizes:**

- First Load JS: < 100KB (critical)
- Total JS: < 200KB
- Each route: < 50KB

---

### 62. "Image optimization в Next.js"

**Ответ:**

```tsx
import Image from "next/image";

<Image
  src="/photo.jpg"
  alt="Photo"
  width={500}
  height={300}
  priority // Above fold
  placeholder="blur" // Blur while loading
  quality={75} // 0-100, default 75
  sizes="(max-width: 768px) 100vw, 50vw" // Responsive
/>;
```

**Что делает автоматически:**

- WebP/AVIF format
- Lazy loading
- Responsive images
- Blur placeholder
- Optimized sizes

---

### 63. "Virtualization - когда нужна?"

**Ответ:**

**Когда:**

- Список > 1000 items
- Performance issues при скролле
- Большие таблицы

**react-window пример:**

```typescript
import { FixedSizeList } from 'react-window';

function VirtualList({ items }) {
  return (
    <FixedSizeList
      height={600}      // Viewport height
      itemCount={items.length}
      itemSize={50}     // Height каждого item
      width="100%"
    >
      {({ index, style }) => (
        <div style={style}>
          {items[index].name}
        </div>
      )}
    </FixedSizeList>
  );
}
```

**Результат:**

- Renders только visible items (~20)
- Вместо 10,000 DOM nodes -> 20 nodes
- Smooth scroll даже с огромными списками

---

## 🌐 APIs & Backend Integration

### 64. "REST vs GraphQL vs tRPC - когда что использовать?"

**Ответ:**

- **REST**: простота, caching, широкая поддержка
- **GraphQL**: гибкость запросов, no over-fetching
- **tRPC**: type-safety, для TypeScript full-stack

_(См. ответ #9 выше для деталей про tRPC)_

---

### 65. "API versioning - лучшие практики"

**Ответ:**

```
/api/v1/users  ← в URL (best practice)
Header: api-version: 1
```

---

### 66. "Pagination - offset vs cursor based"

**Ответ:**

- **Offset-based**: `?page=2&limit=20` (simple)
- **Cursor-based**: `?cursor=xyz` (better for real-time)

---

### 67. "JWT vs Session based auth - плюсы и минусы"

**Ответ:**

- **JWT**: stateless, scales better, mobile-friendly
- **Session**: может быть revoked instantly, проще

---

### 68. "OAuth 2.0 - объясни flow"

**Ответ:**

```
User → App → Auth Server → Consent → Token → Resource
```

---

### 69. "SWR vs React Query - разница?"

**Ответ:**

- Оба хороши
- React Query: больше features
- SWR: проще, от Vercel

---

### 70. "Caching strategies для API"

**Ответ:**

- **Browser cache**: Cache-Control headers
- **CDN**: static assets
- **Application cache**: React Query
- **Database**: Redis для hot data

---

## ☁️ Microsoft Azure

### 71. "Azure App Service - что это и для чего?"

**Ответ:**

- PaaS для web apps
- Auto-scaling, deployment slots
- Support Node.js, .NET, Python

---

### 72. "Azure Functions - use cases?"

**Ответ:**

Serverless compute - для background jobs, webhooks, scheduled tasks

---

### 73. "Azure DevOps Pipelines - основная структура"

**Ответ:**

Stages → Jobs → Steps (аналогично GitLab CI)

---

### 74. "Application Insights - какие метрики отслеживаешь?"

**Ответ:**

- Response times
- Error rates
- User sessions
- Custom events

---

### 75. "Типичная архитектура Next.js app в Azure"

**Ответ:**

Next.js → Azure App Service → Azure SQL/CosmosDB → Azure Blob Storage (images)

**Azure Functions:**

- Serverless compute
- Event-driven
- Pay-per-execution

**DevOps Pipelines:**

```yaml
trigger:
  - main

pool:
  vmImage: "ubuntu-latest"

stages:
  - stage: Build
  - stage: Test
  - stage: Deploy
```

**Application Insights:**

- Performance monitoring
- Error tracking
- User analytics
- Custom events

**Next.js в Azure:**

```
Frontend (Static) → Azure Static Web Apps
API Routes →  Azure Functions
Database → Azure SQL/Cosmos DB
```

---

## 🔄 GitLab CI/CD

### 76. "Структура .gitlab-ci.yml - основные части"

**Ответ:**

```yaml
stages: [test, build, deploy]
jobs:
  unit-tests:
    stage: test
    script: npm test
```

---

### 77. "Stages vs Jobs - разница?"

**Ответ:**

- **Stages**: последовательные фазы (test → build → deploy)
- **Jobs**: параллельные задачи внутри stage

---

### 78. "Artifacts vs Cache - в чем разница?"

**Ответ:**

- **Artifacts**: build outputs между jobs (dist/, reports)
- **Cache**: dependencies между pipeline runs (node_modules)

---

### 79. "Как интегрировать Playwright в GitLab CI?"

**Ответ:**

```yaml
e2e:
  script:
    - npx playwright install --with-deps
    - npm run test:e2e
  artifacts:
    when: on_failure
    paths: [playwright-report/]
```

---

### 80. "Pipeline optimization - как ускорить?"

**Ответ:**

- Cache dependencies
- Parallel jobs
- Docker layer caching
- Минимальные Docker images

---

### 81. "Deployment strategies - Rolling, Blue-Green, Canary"

**Ответ:**

- **Rolling**: постепенная замена серверов
- **Blue-Green**: 2 окружения, instant switch
- **Canary**: 5-10% traffic на new version сначала

**.gitlab-ci.yml структура:**

```yaml
stages:
  - build
  - test
  - deploy

build:
  stage: build
  script:
    - npm run build

test:unit:
  stage: test
  script:
    - npm test

deploy:
  stage: deploy
  script:
    - npm run deploy
  only:
    - main
```

**Stages vs Jobs:**

- **Stage**: группа jobs (test stage)
- **Job**: конкретная задача (unit tests job)
- Jobs в одном stage = параллельно
- Stages = последовательно

**Artifacts vs Cache:**

- **Artifacts**: results передаются между stages
  ```yaml
  artifacts:
    paths:
      - build/
  ```
- **Cache**: dependencies (node_modules)
  ```yaml
  cache:
    paths:
      - node_modules/
  ```

**Playwright в GitLab:**

```yaml
e2e:
  image: mcr.microsoft.com/playwright:latest
  script:
    - npx playwright install
    - npm run test:e2e
  artifacts:
    when: on_failure
    paths:
      - playwright-report/
```

**Pipeline optimization:**

- Parallel jobs
- Cache node_modules
- Only run affected tests
- Skip deploy на non-main branches

**Deployment strategies:**

- **Rolling**: постепенно update servers
- **Blue-Green**: две версии, switch at once
- **Canary**: small % users first

---

## 👥 Teamwork & Process

### 82. "Что проверяешь в первую очередь при code review?"

**Ответ:**

1. ✅ Functionality works?
2. ✅ Tests present?
3. ✅ Readable code?
4. ✅ Правильная архитектура?
5. ✅ Performance OK?
6. ✅ Security issues?

_(См. ответ #8 выше)_

---

### 83. "Как давать конструктивный feedback?"

**Ответ:**

```markdown
✅ Good:
"Consider usando useMemo here since this calculation is expensive
and runs on every render. Example: ..."

❌ Bad:
"This is slow. Fix it."
```

---

### 84. "Blocking issues vs suggestions - как различать?"

**Ответ:**

- **Blocking** 🚫: bugs, security, broken tests
- **Suggestion** 💡: improvements, refactoring ideas
- **Nitpick** 🔍: minor style issues

---

### 85. "Как менторить junior developers?"

**Ответ:**

- Pair programming
- Code review as teaching
- Share resources
- Encourage questions
- Be patient

---

### 86. "Definition of Done - что должно быть?"

**Ответ:**

- ✅ Code written
- ✅ Tests passing (80%+ coverage)
- ✅ Code reviewed & approved
- ✅ Documentation updated
- ✅ Deployed to staging
- ✅ QA approved (if needed)

---

### 87. "Technical debt - как управлять?"

**Ответ:**

- Track in backlog
- Regular "tech debt sprints"
- Balance new features vs cleanup (80/20)
- Refactor when touching code anyway

---

## 🎯 Behavioral Questions

### 88. "Расскажи о своем самом успешном проекте"

**Ответ:**

**Situation:** E-commerce проект с production bugs

**Task:** Улучшить качество и уменьшить bugs

**Action:**

- Внедрил shift-left testing
- TDD для критических фич
- Playwright E2E для checkout
- Pre-commit hooks
- CI/CD с тестами

**Result:**

- Bugs detected ↓70%
- Test coverage 0% → 82%
- QA time 3 days → 18 hours
- Production bugs ↓60%

_(См. REAL_EXPERIENCE_EXAMPLES.md для полных кейсов)_

---

### 89. "Самая сложная техническая проблема?"

**Real-time collaborative editor:**

- 50+ concurrent users
- Conflict-free editing
- Offline support
- Solution: Yjs (CRDT), WebSocket, IndexedDB
- Result: <100ms latency, zero data loss

---

### 90. "Конфликт в команде - как разрешал?"

**Situation:** Disagreement о выборе state management

**Action:**

- Выслушал обе стороны
- Провел spike/POC для обоих решений
- Сравнили metrics (bundle size, DX, performance)
- Team vote с фактами

**Result:** Консенсус, team alignment

---

### 91. "Deadline pressure?"

**Approach:**

- Prioritize features (MVP first)
- Communicate честно о рисках
- Parallel work где возможно
- Tech debt documented для later
- Never skip tests для critical paths

---

### 92. "Твоя самая большая ошибка?"

**Mistake:** Deployed без проверки ENV variables

**Impact:** Production API calls шли на staging DB

**Learning:**

- Deployment checklist
- Environment validation script
- Staging identical to production
- Better monitoring/alerts

---

### 93. "Почему хочешь работать в нашей компании?"

**Personalize based on company:**

- Интересные технологии (Next.js, Azure)
- Фокус на качество (40% testing!)
- Opportunity for growth
- Team/culture research you did

---

## 🚀 Senior Level Questions

### 94. "Как принимаешь архитектурные решения?"

**Approach:**

1. **Understand requirements** - что проблема?
2. **Research options** - 2-3 alternatives
3. **List trade-offs** - pros/cons каждого
4. **Prototype if needed** - spike для unclear parts
5. **Team input** - discuss с командой
6. **Document decision** - ADR (Architecture Decision Record)
7. **Review later** - были ли правы?

**Example:**
State management choice: Context vs Redux vs Zustand

- Analyzed needs (global state size, complexity)
- POC с каждым
- Chose Zustand (simplicity + performance)
- Documented why

---

### 95. "Trade-offs в software development?"

**Примеры:**

- **Speed vs Quality**: MVP fast vs perfect later
- **DRY vs KISS**: reusable но complex vs simple но repeated
- **Performance vs Readability**: optimized но сложный vs simple но медленнее
- **TypeScript strict vs loose**: safety vs скорость разработки
- **100% tests vs pragmatic**: время vs confidence

**Approach:** Зависит от context. Critical = quality. Experiment = speed.

---

### 96. "Technical debt vs new features?"

**Balance:**

- **Track debt** - видимость для team
- **20% time** - regular cleanup
- **Boy Scout Rule** - leave better than found
- **Tech debt sprints** - quarterly
- **Link to business** - "Debt slows feature delivery"

**Red flag:** Накапливается быстрее чем платится.

---

### 97. "Scaling frontend application?"

**Strategies:**

- **Code splitting**: по routes, on-demand components
- **Lazy loading**: images, heavy modules
- **CDN**: static assets близко к users
- **Caching**: browser, CDN, application level
- **Micro-frontends**: если очень большое app
- **Monorepo**: shared code между apps
- **Performance budget**: < 100KB first load

---

### 98. "Legacy code improvement?"

**Approach:**

1. **Understand first** - не rewrite сразу!
2. **Add tests** - safety net перед changes
3. **Small refactors** - постепенно, не big bang
4. **Document** - что и почему
5. **Team onboarding** - не ты один знаешь код
6. **Metrics** - track improvement

**Real example:**
1500-line Dashboard component:

- Added tests first
- Extracted hooks (useProductData, useFilters)
- Split на 8 smaller components
- Result: 67% faster render, легче поддержка

---

## 💡 Ситуационные вопросы

### 99. "Проект с жесткими дедлайнами и много багов?"

**Actions:**

1. **Stabilize first** - fix critical bugs
2. **Prioritize** - MVP features only
3. **Add tests** - prevent regression
4. **Communicate** - честно о timeline
5. **Tech debt log** - для later
6. **Parallel work** - если team позволяет

---

### 100. "Junior постоянно пишет плохой код?"

**Approach:**

- **Pair programming** - show, don't tell
- **Code review as teaching** - explain why
- **Share resources** - articles, videos
- **Small tasks** - build confidence
- **Celebrate progress** - encourage
- **1-on-1s** - understand struggles
- **Patience** - we all were juniors

---

### 101. "Production down в пятницу вечером?"

**Action plan:**

1. **Don't panic**
2. **Rollback** - если последний deploy
3. **Check monitors** - logs, errors, metrics
4. **Isolate issue** - feature flag off если можно
5. **Hotfix** - minimal change to restore
6. **Communicate** - update stakeholders
7. **Post-mortem** - в понедельник, learn

**Prevention better:**

- Staging environment identical
- Deploy в начале недели
- Feature flags
- Monitoring & alerts
- Gradual rollouts (canary)

---

## 📝 Твои вопросы интервьюеру

#### Готовые вопросы:

**Tech & Process:**

1. "Как организован процесс testing в команде?"
2. "Code review процесс - как это работает?"
3. "Какие biggest technical challenges сейчас?"
4. "Tech stack и планы на future?"

**Team & Culture:** 5. "Team size и структура?" 6. "Opportunities для growth и learning?" 7. "Типичный day - как выглядит?" 8. "Remote work policy?" 9. "Как онбординг проходит?"

**Product:** 10. "What are you building и почему?" 11. "Product roadmap на ближайшее время?"

**Company:** 12. "Company culture - как бы описал?" 13. "Next steps в interview process?"

---

**🎉 Поздравляю! Все 101 вопрос с ответами готовы!**

**Финальные советы:**

- ✅ Прочитай все гайды еще раз (Testing, Next.js, APIs, Azure, GitLab, Clean Code)
- ✅ Попрактикуй STAR ответы вслух для behavioral вопросов
- ✅ Пересмотри свой код (Task 1) - prepare примеры оттуда
- ✅ Будь honest - "не знаю, но вот как бы я узнал" лучше чем bullshit
- ✅ Задавай уточняющие вопросы - показывает thinking process

**Good luck завтра! 🚀**
