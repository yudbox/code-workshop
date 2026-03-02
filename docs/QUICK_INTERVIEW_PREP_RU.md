# Краткая шпаргалка для собеседования - React Developer

## 1. Опыт с React (3+ года)

**Что делал:**

- Разрабатывал SPA приложения с React 16/17/18
- Работал с функциональными компонентами и хуками
- Оптимизировал производительность (React.memo, useMemo, useCallback)
- Разрабатывал переиспользуемые компоненты
- Code review, менторинг джуниоров

**Типовые задачи:**

- Создание сложных форм с валидацией
- Интеграция с REST API и GraphQL
- Работа с таблицами, фильтрами, пагинацией
- Реализация real-time обновлений (WebSockets)

---

## 2. Архитектура React приложения с нуля

**Структура проекта:**

```
src/
  components/     # Переиспользуемые UI компоненты
  features/       # Бизнес-логика по фичам
  pages/          # Страницы/роуты
  hooks/          # Кастомные хуки
  utils/          # Утилиты
  services/       # API сервисы
  store/          # State management (Redux)
  types/          # TypeScript типы
  constants/      # Константы
```

**Ключевые решения:**

- **Routing**: React Router v6 - декларативная навигация
- **State Management**: Redux Toolkit - для глобального стейта
- **API**: Axios + React Query - кеширование, ретраи
- **Forms**: React Hook Form + Zod - валидация
- **Styling**: CSS Modules / Styled Components / Tailwind
- **Bundle**: Vite - быстрая сборка

**Паттерны:**

- Compound Components - для сложных UI
- Render Props / Children as Function
- HOC для переиспользования логики
- Custom Hooks - инкапсуляция логики
- Container/Presentational разделение

---

## 3. HTML5 & CSS3

**HTML5:**

- Семантические теги: `<header>`, `<nav>`, `<main>`, `<article>`, `<section>`, `<aside>`, `<footer>`
- Формы: `<input type="email|tel|date|number">`, атрибуты `required`, `pattern`
- Media: `<video>`, `<audio>`, `<canvas>`, `<svg>`
- Accessibility: `role`, `aria-label`, `aria-describedby`

**CSS3:**

- Flexbox - одномерные раскладки, `justify-content`, `align-items`
- Grid - двумерные раскладки, `grid-template-columns`, `grid-gap`
- Media Queries - адаптивность: `@media (min-width: 768px)`
- Animations: `@keyframes`, `transition`, `transform`
- Modern features: `clamp()`, `calc()`, `var()`, `grid-template-areas`

**Респонсивность:**

- Mobile-first подход
- Breakpoints: 320px, 768px, 1024px, 1440px
- `rem/em` вместо `px`
- `max-width`, `min-width` для адаптивности

---

## 4. Redux

**Основные концепции:**

```typescript
// Store - единственный источник правды
const store = configureStore({
  reducer: {
    users: usersReducer,
    auth: authReducer,
  },
});

// Action - что произошло
const addUser = (user: User) => ({
  type: "users/add",
  payload: user,
});

// Reducer - как изменить state
const usersReducer = (state = [], action) => {
  switch (action.type) {
    case "users/add":
      return [...state, action.payload];
    default:
      return state;
  }
};
```

**Redux Toolkit (современный подход):**

```typescript
const usersSlice = createSlice({
  name: "users",
  initialState: [],
  reducers: {
    addUser: (state, action) => {
      state.push(action.payload); // Immer под капотом
    },
  },
});

// Async thunks
const fetchUsers = createAsyncThunk("users/fetch", async () => {
  const response = await api.getUsers();
  return response.data;
});
```

**Когда использовать:**

- Глобальный стейт (user, auth, settings)
- Стейт между несвязанными компонентами
- Сложная логика обновлений
- Time-travel debugging нужен

**Альтернативы:**

- Context API - для простых случаев
- Zustand - легковесная альтернатива
- Jotai/Recoil - атомарный стейт

---

## 5. TypeScript

**Зачем использовать:**

- Отловить ошибки на этапе разработки
- Автокомплит и IntelliSense
- Рефакторинг без страха
- Документация через типы

**Основные типы:**

```typescript
// Базовые
let name: string = "John";
let age: number = 30;
let isActive: boolean = true;
let items: string[] = ["a", "b"];

// Interfaces
interface User {
  id: number;
  name: string;
  email?: string; // опциональное
  readonly created: Date; // только чтение
}

// Types
type Status = "pending" | "success" | "error"; // Union
type UserOrNull = User | null;

// Generics
function identity<T>(arg: T): T {
  return arg;
}

// React типы
const Button: React.FC<{ onClick: () => void }> = ({ onClick }) => {
  return <button onClick={onClick}>Click</button>;
};

// Props
interface ButtonProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

// Hooks
const [count, setCount] = useState<number>(0);
const inputRef = useRef<HTMLInputElement>(null);
```

**Полезные утилиты:**

- `Partial<T>` - все поля опциональные
- `Required<T>` - все поля обязательные
- `Pick<T, K>` - выбрать поля
- `Omit<T, K>` - исключить поля
- `Record<K, T>` - объект с ключами типа K

---

## 6. Vite

**Преимущества:**

- ⚡ Мгновенный cold start (ESM)
- 🔥 HMR - изменения без перезагрузки
- 📦 Optimized build (Rollup)
- 🔌 Плагины из коробки

**Основные файлы:**

```typescript
// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      "/api": "http://localhost:5000",
    },
  },
  build: {
    outDir: "dist",
    sourcemap: true,
  },
});
```

**Отличия от Create React App:**

- Быстрее в 10-100 раз
- Меньше конфигурации
- Native ESM в dev mode
- Меньше размер бандла

---

## 7. Семантический, валидный, кроссбраузерный код

**Семантический:**

```html
<!-- ❌ Плохо -->
<div class="header">
  <div class="nav">...</div>
</div>

<!-- ✅ Хорошо -->
<header>
  <nav>...</nav>
</header>
```

**Валидный:**

- HTML валидатор W3C
- ESLint для JS/TS
- Prettier для форматирования
- Pre-commit hooks (husky + lint-staged)

**Кроссбраузерность:**

```json
// package.json
{
  "browserslist": ["> 1%", "last 2 versions", "not dead"]
}
```

**Инструменты:**

- Autoprefixer - автоматические вендорные префиксы
- Babel - транспиляция для старых браузеров
- Polyfills - добавление недостающих API
- Can I Use - проверка поддержки

**Тестирование:**

- Chrome DevTools - эмуляция устройств
- BrowserStack - реальные браузеры
- Jest + React Testing Library

---

## Частые вопросы на собеседовании

### React

**Q: Virtual DOM - как работает?**
A: React создает легковесную копию DOM в памяти. При изменениях сравнивает старое и новое дерево (diffing), находит минимальные изменения и обновляет только их в реальном DOM. Это быстрее полной перерисовки.

**Q: useEffect vs useLayoutEffect?**
A:

- `useEffect` - выполняется асинхронно после рендера и paint
- `useLayoutEffect` - выполняется синхронно после рендера, но до paint
- Использовать `useLayoutEffect` для DOM измерений и синхронных изменений

**Q: Как оптимизировать React приложение?**
A:

1. React.memo - мемоизация компонентов
2. useMemo - мемоизация вычислений
3. useCallback - мемоизация функций
4. Code splitting - React.lazy + Suspense
5. Virtualization - react-window для длинных списков
6. Debounce/throttle для событий
7. Правильная структура стейта

**Q: Controlled vs Uncontrolled components?**
A:

- **Controlled**: значение контролируется React стейтом (`value + onChange`)
- **Uncontrolled**: значение хранится в DOM, доступ через ref
- Предпочтительнее controlled для валидации и согласованности

### TypeScript

**Q: any vs unknown?**
A:

- `any` - отключает type checking, небезопасно
- `unknown` - безопасная альтернатива, требует проверки типа перед использованием

```typescript
let a: any = 10;
a.toUpperCase(); // Ошибка в runtime

let b: unknown = 10;
// b.toUpperCase(); // ❌ Ошибка в compile time
if (typeof b === "string") {
  b.toUpperCase(); // ✅ ОК
}
```

**Q: interface vs type?**
A:

- Interface - для объектов, может расширяться, может быть merged
- Type - более гибкий, union types, пересечения
- Предпочтительнее interface для публичных API

### Redux

**Q: Redux vs Context API?**
A:

- **Redux**: для сложного стейта, middleware, DevTools, time-travel
- **Context**: для простых случаев, но ре-рендеры всех потребителей
- Часто использую оба: Redux для данных, Context для темы/локализации

**Q: Redux Thunk vs Redux Saga?**
A:

- **Thunk**: простые async действия, возвращает функцию
- **Saga**: сложные async потоки, generators, лучше для тестирования
- В 90% случаев достаточно Thunk или RTK Query

---

## Примеры из практики

**Задача 1: Оптимизация списка с 10000 элементов**

```typescript
import { FixedSizeList } from 'react-window';

const VirtualList = ({ items }) => (
  <FixedSizeList
    height={600}
    itemCount={items.length}
    itemSize={50}
    width="100%"
  >
    {({ index, style }) => (
      <div style={style}>{items[index].name}</div>
    )}
  </FixedSizeList>
);
```

**Задача 2: Debounce поиска**

```typescript
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

// Использование
const SearchInput = () => {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  useEffect(() => {
    // API call с debouncedSearch
  }, [debouncedSearch]);
};
```

**Задача 3: Error Boundary**

```typescript
class ErrorBoundary extends React.Component<Props, State> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Error:', error, errorInfo);
    // Отправить в Sentry/LogRocket
  }

  render() {
    if (this.state.hasError) {
      return <h1>Что-то пошло не так.</h1>;
    }
    return this.props.children;
  }
}
```

---

## Ключевые моменты для ответов

✅ **Говорить о конкретном опыте:**

- "В последнем проекте я разрабатывал..."
- "Столкнулся с проблемой... решил через..."
- "Оптимизировал производительность с X до Y"

✅ **Показывать понимание trade-offs:**

- "Redux избыточен для маленьких приложений, лучше Context API"
- "TypeScript замедляет разработку вначале, но окупается в долгосрочной"

✅ **Демонстрировать Best Practices:**

- Тестирование (Jest, RTL)
- Code review
- Документация
- Accessibility

✅ **Быть в курсе современных тенденций:**

- React 18 (Concurrent Rendering, Suspense)
- Server Components
- React Query / SWR
- Vite вместо Webpack

---

## Вопросы работодателю

1. Какой stack технологий используется?
2. Какая структура команды? Code review процесс?
3. Есть ли legacy код? Планы по рефакторингу?
4. Какие инструменты CI/CD?
5. Покрытие тестами? Практики тестирования?
6. Как организован дизайн-система?
7. Возможности для роста и обучения?

---

**Удачи на собеседовании! 🚀**
