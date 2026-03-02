# ⚛️ React Hooks & Lifecycle Methods Guide

> **Полный гайд по React Hooks и соответствие с Lifecycle Methods**

---

## 📋 Содержание

1. [Все React Hooks](#все-react-hooks)
2. [Lifecycle Methods (Class Components)](#lifecycle-methods)
3. [Соответствие Hooks ↔️ Lifecycle](#соответствие-hooks--lifecycle)
4. [Что можно заменить, что нет](#что-можно-заменить-что-нет)
5. [Interview Answers](#interview-answers)

---

## 🎣 Все React Hooks

### 1. useState - State Management

**Что делает:** Добавляет локальный state в функциональный компонент

```typescript
const [count, setCount] = useState(0);
const [user, setUser] = useState<User | null>(null);
const [items, setItems] = useState<Item[]>([]);

// Ленивая инициализация (для дорогих вычислений)
const [data, setData] = useState(() => {
  const initial = localStorage.getItem("data");
  return initial ? JSON.parse(initial) : [];
});

// Обновление на основе предыдущего значения
setCount((prev) => prev + 1);
setItems((prev) => [...prev, newItem]);
```

**Когда использовать:**

- ✅ Любой локальный state компонента
- ✅ Form inputs, toggle states, counters
- ✅ Данные которые нужны только этому компоненту

---

### 2. useEffect - Side Effects

**Что делает:** Выполняет side effects после render (fetch, subscriptions, timers, DOM mutations)

```typescript
// Запуск после КАЖДОГО render
useEffect(() => {
  console.log("Component rendered");
});

// Запуск ТОЛЬКО при mount (componentDidMount)
useEffect(() => {
  console.log("Component mounted");
}, []); // Пустой массив зависимостей

// Запуск при изменении dependencies
useEffect(() => {
  fetchUser(userId);
}, [userId]); // Re-run когда userId меняется

// Cleanup function (componentWillUnmount)
useEffect(() => {
  const timer = setInterval(() => console.log("tick"), 1000);

  return () => {
    clearInterval(timer); // Cleanup
  };
}, []);

// Subscription example
useEffect(() => {
  const subscription = dataSource.subscribe(handleData);

  return () => {
    subscription.unsubscribe(); // Cleanup
  };
}, [dataSource]);
```

**Когда использовать:**

- ✅ Fetch данных
- ✅ Subscriptions (WebSocket, events)
- ✅ Timers (setTimeout, setInterval)
- ✅ Манипуляция DOM
- ✅ Логирование, аналитика

---

### 3. useContext - Context API

**Что делает:** Получает значение из React Context без Consumer

```typescript
// Создание Context
const ThemeContext = createContext<'light' | 'dark'>('light');
const UserContext = createContext<User | null>(null);

// Provider
function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');

  return (
    <ThemeContext.Provider value={theme}>
      <Dashboard />
    </ThemeContext.Provider>
  );
}

// ❌ Без useContext (старый способ)
function Dashboard() {
  return (
    <ThemeContext.Consumer>
      {theme => <div>Theme: {theme}</div>}
    </ThemeContext.Consumer>
  );
}

// ✅ С useContext (современный способ)
function Dashboard() {
  const theme = useContext(ThemeContext);
  const user = useContext(UserContext);

  return <div>Theme: {theme}, User: {user?.name}</div>;
}
```

**Когда использовать:**

- ✅ Theme (light/dark)
- ✅ Authenticated user
- ✅ Language/locale
- ✅ Любые данные которые нужны многим компонентам

---

### 4. useReducer - Complex State Logic

**Что делает:** Альтернатива useState для сложной state логики (как Redux)

```typescript
// State и Actions
type State = {
  count: number;
  loading: boolean;
  error: string | null;
};

type Action =
  | { type: 'INCREMENT' }
  | { type: 'DECREMENT' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string };

// Reducer function
function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'INCREMENT':
      return { ...state, count: state.count + 1 };
    case 'DECREMENT':
      return { ...state, count: state.count - 1 };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    default:
      return state;
  }
}

// Использование
function Counter() {
  const [state, dispatch] = useReducer(reducer, {
    count: 0,
    loading: false,
    error: null,
  });

  return (
    <>
      <div>Count: {state.count}</div>
      <button onClick={() => dispatch({ type: 'INCREMENT' })}>+</button>
      <button onClick={() => dispatch({ type: 'DECREMENT' })}>-</button>
    </>
  );
}
```

**Когда использовать:**

- ✅ Сложный state с несколькими sub-values
- ✅ Следующий state зависит от предыдущего
- ✅ Много связанных обновлений state
- ✅ Тестируемая логика (reducer = чистая функция)

**useState vs useReducer:**

```typescript
// ❌ useState - много связанных состояний
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);
const [data, setData] = useState(null);

// ✅ useReducer - single source of truth
const [state, dispatch] = useReducer(reducer, initialState);
```

---

### 5. useCallback - Memoize Functions

**Что делает:** Возвращает мemoized callback (stable function reference)

```typescript
function TodoList({ todos }: { todos: Todo[] }) {
  // ❌ Без useCallback - новая функция на каждый render
  const handleDelete = (id: number) => {
    deleteTodo(id);
  };

  // ✅ С useCallback - stable reference
  const handleDelete = useCallback((id: number) => {
    deleteTodo(id);
  }, []); // Dependencies

  // С зависимостями
  const handleUpdate = useCallback((id: number, text: string) => {
    updateTodo(id, text, userId); // userId из props/state
  }, [userId]); // Re-create когда userId меняется

  return (
    <>
      {todos.map(todo => (
        {/* Без useCallback - TodoItem.memo re-render каждый раз */}
        <TodoItem key={todo.id} todo={todo} onDelete={handleDelete} />
      ))}
    </>
  );
}

const TodoItem = React.memo(({ todo, onDelete }) => {
  console.log('Render TodoItem', todo.id);
  return (
    <div>
      {todo.text}
      <button onClick={() => onDelete(todo.id)}>Delete</button>
    </div>
  );
});
```

**Когда использовать:**

- ✅ Функция передается в memo компонент как prop
- ✅ Функция используется в dependency array другого hook
- ✅ Оптимизация производительности

**Когда НЕ использовать:**

- ❌ Простые event handlers без передачи в props
- ❌ Premature optimization

---

### 6. useMemo - Memoize Calculations

**Что делает:** Возвращает memoized значение (результат вычисления)

```typescript
function ProductsList({ products }: { products: Product[] }) {
  const [sortBy, setSortBy] = useState('name');
  const [filterText, setFilterText] = useState('');

  // ❌ Без useMemo - recalculate каждый render
  const filtered = products.filter(p => p.name.includes(filterText));
  const sorted = filtered.sort((a, b) => a[sortBy] > b[sortBy] ? 1 : -1);

  // ✅ С useMemo - recalculate только когда dependencies меняются
  const sortedProducts = useMemo(() => {
    console.log('Recalculating...');
    const filtered = products.filter(p => p.name.includes(filterText));
    return filtered.sort((a, b) => a[sortBy] > b[sortBy] ? 1 : -1);
  }, [products, sortBy, filterText]);

  return <>{sortedProducts.map(p => <div key={p.id}>{p.name}</div>)}</>;
}

// Мemoize object/array для stable reference
function UserProfile({ userId }: { userId: number }) {
  // ❌ Без useMemo - новый объект каждый render
  const config = { userId, theme: 'dark' };

  // ✅ С useMemo - stable reference
  const config = useMemo(() => ({
    userId,
    theme: 'dark'
  }), [userId]);

  return <UserCard config={config} />;
}
```

**Когда использовать:**

- ✅ Дорогие вычисления (filtering/sorting 1000+ items)
- ✅ Создание объектов/массивов для memo компонентов
- ✅ Избегание ненужных ре-вычислений

**Когда НЕ использовать:**

- ❌ Простые операции (1+1, string concatenation)
- ❌ Overhead больше чем benefit

---

### 7. useRef - Mutable Reference

**Что делает:** Создает mutable объект который сохраняется между renders

```typescript
// 1. DOM reference
function TextInput() {
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFocus = () => {
    inputRef.current?.focus(); // Доступ к DOM элементу
  };

  return (
    <>
      <input ref={inputRef} />
      <button onClick={handleFocus}>Focus Input</button>
    </>
  );
}

// 2. Сохранение значений между renders (БЕЗ re-render)
function Timer() {
  const [count, setCount] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const start = () => {
    if (intervalRef.current) return; // Уже запущен

    intervalRef.current = setInterval(() => {
      setCount(c => c + 1);
    }, 1000);
  };

  const stop = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  useEffect(() => {
    return () => stop(); // Cleanup
  }, []);

  return (
    <>
      <div>Count: {count}</div>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </>
  );
}

// 3. Хранение previous value
function Counter() {
  const [count, setCount] = useState(0);
  const prevCountRef = useRef<number>();

  useEffect(() => {
    prevCountRef.current = count; // Сохраняем после render
  });

  const prevCount = prevCountRef.current;

  return (
    <div>
      Now: {count}, Before: {prevCount}
    </div>
  );
}
```

**useRef vs useState:**

```typescript
// useState - изменение вызывает re-render
const [count, setCount] = useState(0);
setCount(1); // → Re-render

// useRef - изменение НЕ вызывает re-render
const countRef = useRef(0);
countRef.current = 1; // → NO re-render
```

**Когда использовать:**

- ✅ DOM references (focus, scroll, measure)
- ✅ Сохранение mutable values (timers, subscriptions)
- ✅ Previous values
- ✅ Instance variables (как в class components)

---

### 8. useLayoutEffect - Synchronous Effect

**Что делает:** Как useEffect, но запускается СИНХРОННО после DOM mutations и ДО browser paint

```typescript
// useEffect - асинхронный (после paint)
useEffect(() => {
  // Browser уже отрисовал
  console.log('useEffect');
}, []);

// useLayoutEffect - синхронный (до paint)
useLayoutEffect(() => {
  // Browser ЕЩЕ НЕ отрисовал
  console.log('useLayoutEffect');
}, []);

// Пример: измерение DOM элемента
function Tooltip() {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const tooltipRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    if (!tooltipRef.current) return;

    // Измеряем размер tooltip
    const { width, height } = tooltipRef.current.getBoundingClientRect();

    // Позиционируем ПЕРЕД отрисовкой (без "прыжка")
    setPosition({
      x: window.innerWidth - width - 10,
      y: window.innerHeight - height - 10,
    });
  }, []);

  return (
    <div
      ref={tooltipRef}
      style={{ position: 'fixed', left: position.x, top: position.y }}
    >
      Tooltip
    </div>
  );
}
```

**Когда использовать:**

- ✅ Измерение DOM (getBoundingClientRect, scrollHeight)
- ✅ Синхронные DOM mutations перед paint
- ✅ Избегание visual flicker

**Когда НЕ использовать:**

- ❌ Остальные случаи - используй useEffect
- ❌ Блокирует visual updates (плохо для performance)

---

### 9. useImperativeHandle - Customize ref

**Что делает:** Кастомизирует instance value при использовании ref

```typescript
// Child component с custom ref API
import { forwardRef, useImperativeHandle, useRef } from 'react';

type VideoRef = {
  play: () => void;
  pause: () => void;
  seek: (time: number) => void;
};

const VideoPlayer = forwardRef<VideoRef, { src: string }>((props, ref) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  // Expose только specific methods (не весь DOM element)
  useImperativeHandle(ref, () => ({
    play() {
      videoRef.current?.play();
    },
    pause() {
      videoRef.current?.pause();
    },
    seek(time: number) {
      if (videoRef.current) {
        videoRef.current.currentTime = time;
      }
    },
  }));

  return <video ref={videoRef} src={props.src} />;
});

// Parent component
function App() {
  const playerRef = useRef<VideoRef>(null);

  return (
    <>
      <VideoPlayer ref={playerRef} src="video.mp4" />
      <button onClick={() => playerRef.current?.play()}>Play</button>
      <button onClick={() => playerRef.current?.pause()}>Pause</button>
      <button onClick={() => playerRef.current?.seek(10)}>Seek 10s</button>
    </>
  );
}
```

**Когда использовать:**

- ✅ Библиотека компонентов (controlled API)
- ✅ Ограничение доступа к internal implementation
- ✅ Imperative API для декларативного компонента

---

### 10. useDebugValue - DevTools Label

**Что делает:** Отображает label в React DevTools для custom hooks

```typescript
function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Показывается в React DevTools
  useDebugValue(isOnline ? "Online" : "Offline");

  return isOnline;
}

// Ленивое форматирование (для дорогих операций)
function useUser(userId: number) {
  const user = useFetch(`/api/users/${userId}`);

  // Format function вызывается ТОЛЬКО когда DevTools открыты
  useDebugValue(user, (u) => (u ? `${u.name} (${u.email})` : "Loading..."));

  return user;
}
```

**Когда использовать:**

- ✅ Custom hooks в shared libraries
- ✅ Debugging сложных hooks

---

### 11. useId - Unique ID (React 18+)

**Что делает:** Генерирует уникальный ID, стабильный между server и client (SSR)

```typescript
function FormField() {
  const id = useId();

  return (
    <>
      <label htmlFor={id}>Name:</label>
      <input id={id} type="text" />
    </>
  );
}

// ❌ Плохо - не работает с SSR (hydration mismatch)
function FormField() {
  const [id] = useState(() => Math.random().toString(36));
  // Server: id = "abc123"
  // Client:  id = "xyz789" ❌ Mismatch!
}

// ✅ Хорошо - useId identical на server и client
function FormField() {
  const id = useId();
  // Server: id = ":r1:"
  // Client:  id = ":r1:" ✅ Match!
}

// Несколько IDs с общим prefix
function FormGroup() {
  const id = useId();
  const nameId = `${id}-name`;
  const emailId = `${id}-email`;

  return (
    <>
      <label htmlFor={nameId}>Name:</label>
      <input id={nameId} />

      <label htmlFor={emailId}>Email:</label>
      <input id={emailId} />
    </>
  );
}
```

**Когда использовать:**

- ✅ Accessibility (label htmlFor, aria-describedby)
- ✅ SSR applications (Next.js, Remix)

---

### 12. useTransition - Non-Blocking State Updates (React 18+)

**Что делает:** Помечает state updates как non-urgent (не блокируют UI)

```typescript
function SearchResults() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<Item[]>([]);
  const [isPending, startTransition] = useTransition();

  const handleSearch = (text: string) => {
    setQuery(text); // Urgent update (input должен быть responsive)

    // Non-urgent update (можно отложить)
    startTransition(() => {
      // Дорогая операция (filtering 10000+ items)
      const filtered = bigData.filter(item =>
        item.name.toLowerCase().includes(text.toLowerCase())
      );
      setResults(filtered);
    });
  };

  return (
    <>
      <input value={query} onChange={e => handleSearch(e.target.value)} />
      {isPending && <Spinner />}
      <ResultsList results={results} />
    </>
  );
}
```

**Без useTransition:**

```typescript
// Input "замораживается" во время filtering
const handleSearch = (text: string) => {
  setQuery(text);
  const filtered = bigData.filter(...); // Блокирует UI 🐌
  setResults(filtered);
};
```

**С useTransition:**

```typescript
// Input остается responsive, filtering в фоне
const handleSearch = (text: string) => {
  setQuery(text); // Instant
  startTransition(() => {
    setResults(filtered); // Deferred ⚡
  });
};
```

**Когда использовать:**

- ✅ Дорогие state updates (heavy filtering, calculations)
- ✅ UI должен оставаться responsive
- ✅ Search, filtering, sorting больших списков

---

### 13. useDeferredValue - Defer Value Updates (React 18+)

**Что делает:** Возвращает "отложенную" версию value

```typescript
function SearchResults({ query }: { query: string }) {
  // Deferred version of query
  const deferredQuery = useDeferredValue(query);
  const results = useMemo(() => {
    // Используем deferred value для expensive operation
    return bigData.filter(item =>
      item.name.toLowerCase().includes(deferredQuery.toLowerCase())
    );
  }, [deferredQuery]);

  return (
    <>
      {/* Show old results во время typing с opacity */}
      <div style={{ opacity: query !== deferredQuery ? 0.5 : 1 }}>
        <ResultsList results={results} />
      </div>
    </>
  );
}

// Parent
function App() {
  const [query, setQuery] = useState('');

  return (
    <>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      {/* SearchResults получает deferred query */}
      <SearchResults query={query} />
    </>
  );
}
```

**useTransition vs useDeferredValue:**

```typescript
// useTransition - контролируешь timing state update
const [isPending, startTransition] = useTransition();
startTransition(() => setResults(newResults));

// useDeferredValue - React контролирует timing
const deferredQuery = useDeferredValue(query);
```

**Когда использовать:**

- ✅ Не можешь обернуть state update в startTransition
- ✅ Value приходит из props
- ✅ Оптимизация expensive renders

---

### 14. useSyncExternalStore - External Store Subscription (React 18+)

**Что делает:** Подписка на external store (Redux, Zustand, browser APIs)

```typescript
// Пример: подписка на window size
function useWindowWidth() {
  return useSyncExternalStore(
    // subscribe function
    (callback) => {
      window.addEventListener('resize', callback);
      return () => window.removeEventListener('resize', callback);
    },
    // getSnapshot function (current value)
    () => window.innerWidth,
    // getServerSnapshot (для SSR)
    () => 0
  );
}

function App() {
  const width = useWindowWidth();
  return <div>Window width: {width}px</div>;
}

// Пример: Custom store
function createStore<T>(initialState: T) {
  let state = initialState;
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    setState: (newState: T) => {
      state = newState;
      listeners.forEach(listener => listener());
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}

const store = createStore({ count: 0 });

function useStore() {
  return useSyncExternalStore(
    store.subscribe,
    store.getState,
    store.getState
  );
}
```

**Когда использовать:**

- ✅ Интеграция с external stores (Redux, Zustand, MobX)
- ✅ Browser APIs (matchMedia, localStorage changes)
- ✅ Custom store implementation

---

### 15. useInsertionEffect - CSS-in-JS (React 18+)

**Что делает:** Как useLayoutEffect, но запускается ДО DOM mutations

```typescript
// Порядок выполнения:
// 1. useInsertionEffect  ← CSS-in-JS libraries
// 2. useLayoutEffect     ← DOM measurements
// 3. useEffect           ← Side effects

// Используется в CSS-in-JS libraries (styled-components, emotion)
function useCSS(css: string) {
  useInsertionEffect(() => {
    // Inject <style> tag ПЕРЕД тем как React updates DOM
    const style = document.createElement('style');
    style.textContent = css;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, [css]);
}

function Button() {
  useCSS('.btn { color: red; }');
  return <button className="btn">Click</button>;
}
```

**Когда использовать:**

- ⚠️ **ТОЛЬКО для CSS-in-JS library авторов**
- ❌ НЕ используй в application code

---

## 📚 Lifecycle Methods (Class Components)

### Mounting (компонент создается и вставляется в DOM)

```typescript
class MyComponent extends React.Component {
  // 1. constructor() - инициализация state
  constructor(props) {
    super(props);
    this.state = { count: 0 };
  }

  // 2. static getDerivedStateFromProps() - sync state с props
  static getDerivedStateFromProps(props, state) {
    if (props.initialCount !== state.count) {
      return { count: props.initialCount };
    }
    return null;
  }

  // 3. render() - return JSX
  render() {
    return <div>{this.state.count}</div>;
  }

  // 4. componentDidMount() - после первого render
  componentDidMount() {
    // Fetch data, subscriptions, timers
    this.fetchData();
  }
}
```

---

### Updating (props или state меняются)

```typescript
class MyComponent extends React.Component {
  // 1. static getDerivedStateFromProps()
  static getDerivedStateFromProps(props, state) {
    // Вызывается при каждом update
    return null;
  }

  // 2. shouldComponentUpdate() - optimization
  shouldComponentUpdate(nextProps, nextState) {
    // Return false = skip render
    return nextProps.count !== this.props.count;
  }

  // 3. render()
  render() {
    return <div>{this.props.count}</div>;
  }

  // 4. getSnapshotBeforeUpdate() - перед DOM update
  getSnapshotBeforeUpdate(prevProps, prevState) {
    // Например, сохранить scroll position
    return { scrollTop: this.listRef.scrollTop };
  }

  // 5. componentDidUpdate() - после render
  componentDidUpdate(prevProps, prevState, snapshot) {
    // Fetch если props изменились
    if (prevProps.userId !== this.props.userId) {
      this.fetchUser(this.props.userId);
    }

    // Restore scroll position
    if (snapshot) {
      this.listRef.scrollTop = snapshot.scrollTop;
    }
  }
}
```

---

### Unmounting (компонент удаляется из DOM)

```typescript
class MyComponent extends React.Component {
  componentWillUnmount() {
    // Cleanup: unsubscribe, clear timers, cancel requests
    clearInterval(this.timer);
    this.subscription.unsubscribe();
  }
}
```

---

### Error Handling

```typescript
class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  // Catch errors during rendering
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  // Log errors
  componentDidCatch(error, errorInfo) {
    console.error('Error:', error, errorInfo);
    // Send to error tracking service
  }

  render() {
    if (this.state.hasError) {
      return <div>Something went wrong.</div>;
    }
    return this.props.children;
  }
}
```

---

## 🔄 Соответствие Hooks ↔️ Lifecycle

### 1. componentDidMount

```typescript
// Class
componentDidMount() {
  fetchData();
}

// Hooks
useEffect(() => {
  fetchData();
}, []); // Пустой array = только при mount
```

---

### 2. componentDidUpdate

```typescript
// Class
componentDidUpdate(prevProps) {
  if (prevProps.userId !== this.props.userId) {
    fetchUser(this.props.userId);
  }
}

// Hooks
useEffect(() => {
  fetchUser(userId);
}, [userId]); // Re-run когда userId меняется
```

---

### 3. componentWillUnmount

```typescript
// Class
componentWillUnmount() {
  subscription.unsubscribe();
}

// Hooks
useEffect(() => {
  const sub = subscribe();

  return () => {
    sub.unsubscribe(); // Cleanup function
  };
}, []);
```

---

### 4. componentDidMount + componentDidUpdate + componentWillUnmount

```typescript
// Class - 3 метода
componentDidMount() {
  this.subscribe();
}

componentDidUpdate(prevProps) {
  if (prevProps.id !== this.props.id) {
    this.unsubscribe();
    this.subscribe();
  }
}

componentWillUnmount() {
  this.unsubscribe();
}

// Hooks - 1 useEffect
useEffect(() => {
  const sub = subscribe(id);

  return () => sub.unsubscribe();
}, [id]); // Автоматически re-subscribe при изменении id
```

---

### 5. shouldComponentUpdate

```typescript
// Class
shouldComponentUpdate(nextProps) {
  return nextProps.count !== this.props.count;
}

// Hooks - React.memo
const MyComponent = React.memo(
  ({ count }) => <div>{count}</div>,
  (prevProps, nextProps) => prevProps.count === nextProps.count
);

// или React.memo с default shallow comparison
const MyComponent = React.memo(({ count }) => <div>{count}</div>);
```

---

### 6. getDerivedStateFromProps

```typescript
// Class
static getDerivedStateFromProps(props, state) {
  if (props.value !== state.value) {
    return { value: props.value };
  }
  return null;
}

// Hooks - обычно НЕ нужен, используй props напрямую
function MyComponent({ value }) {
  // Просто используй value из props
  return <div>{value}</div>;
}

// Если ДЕЙСТВИТЕЛЬНО нужен derived state
function MyComponent({ value }) {
  const [internalValue, setInternalValue] = useState(value);

  useEffect(() => {
    setInternalValue(value);
  }, [value]);

  return <div>{internalValue}</div>;
}
```

---

### 7. getSnapshotBeforeUpdate

```typescript
// Class
getSnapshotBeforeUpdate(prevProps, prevState) {
  return { scrollTop: this.listRef.scrollTop };
}

componentDidUpdate(prevProps, prevState, snapshot) {
  this.listRef.scrollTop = snapshot.scrollTop;
}

// Hooks - useLayoutEffect (до browser paint)
useLayoutEffect(() => {
  const scrollTop = listRef.current.scrollTop;

  return () => {
    listRef.current.scrollTop = scrollTop;
  };
});
```

---

### 8. componentDidCatch / getDerivedStateFromError

```typescript
// ❌ Hooks - НЕТ эквивалента!
// Error Boundaries ТОЛЬКО в class components

class ErrorBoundary extends React.Component {
  state = { hasError: false };

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    logError(error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return <div>Error!</div>;
    }
    return this.props.children;
  }
}

// Используй готовую библиотеку для Hooks
import { ErrorBoundary } from 'react-error-boundary';

<ErrorBoundary fallback={<div>Error!</div>}>
  <MyComponent />
</ErrorBoundary>
```

---

## ✅ Что можно заменить, что нет

### ✅ Можно полностью заменить Hooks:

| Lifecycle Method             | Hook Equivalent                           |
| ---------------------------- | ----------------------------------------- |
| `constructor()`              | `useState()`                              |
| `componentDidMount()`        | `useEffect(() => {}, [])`                 |
| `componentDidUpdate()`       | `useEffect(() => {}, [deps])`             |
| `componentWillUnmount()`     | `useEffect(() => { return cleanup }, [])` |
| `shouldComponentUpdate()`    | `React.memo()`                            |
| `getDerivedStateFromProps()` | `useEffect()` или props напрямую          |
| `getSnapshotBeforeUpdate()`  | `useLayoutEffect()`                       |

---

### ❌ НЕ МОГУТ быть заменены Hooks:

1. **Error Boundaries**
   - `componentDidCatch()`
   - `getDerivedStateFromError()`

   **Решение:** Используй class component для Error Boundary или библиотеку `react-error-boundary`

```typescript
// ❌ Нет Hook для Error Boundary
// ✅ Используй class
class ErrorBoundary extends React.Component {
  // ...
}
```

---

### 🤔 Редко используемые (есть Hooks, но сложнее):

1. **getSnapshotBeforeUpdate()** → `useLayoutEffect()` (но не 100% эквивалент)
2. **Refs to class instance** → `useRef()` + `useImperativeHandle()`

---

## 💡 Interview Answers

**Q: "В чем разница между useEffect и useLayoutEffect?"**

"**useEffect** - асинхронный, запускается **после browser paint**. Подходит для большинства cases (fetch, subscriptions, logging).

**useLayoutEffect** - синхронный, запускается **до browser paint**. Используется для:

- DOM measurements (getBoundingClientRect)
- Синхронные DOM mutations
- Избегание visual flicker

Пример: tooltip positioning - useLayoutEffect измеряет размер и позиционирует БЕЗ "прыжка".

**Rule:** Always use **useEffect** unless you have visual problems."

---

**Q: "Когда использовать useMemo и useCallback?"**

"**useMemo** - memoize результат вычисления:

- Дорогие операции (filtering 1000+ items)
- Создание objects/arrays для memo components

**useCallback** - memoize функцию:

- Callback передается в React.memo component
- Function в dependency array другого hook

**Rule:** Don't optimize prematurely! Используй только когда:

1. React DevTools Profiler показывает проблему
2. Передаешь в memo component"

---

**Q: "Как Error Boundary работает с Hooks?"**

"Error Boundaries пока **НЕ МОГУТ** быть написаны как function component. `componentDidCatch()` и `getDerivedStateFromError()` доступны **ТОЛЬКО в class components**.

**Решение:**

1. Создать class component для Error Boundary
2. Использовать библиотеку `react-error-boundary`

```typescript
// Class component
class ErrorBoundary extends React.Component {
  componentDidCatch(error) {
    /* ... */
  }
}

// или библиотека
import { ErrorBoundary } from "react-error-boundary";
```

React team планирует добавить Hook для error handling в будущем."

---

**Q: "Как заменить componentDidMount с cleanup в Hooks?"**

"Используй **useEffect** с cleanup function:

```typescript
// Class
componentDidMount() {
  this.timer = setInterval(() => {}, 1000);
}
componentWillUnmount() {
  clearInterval(this.timer);
}

// Hooks - оба в одном useEffect
useEffect(() => {
  const timer = setInterval(() => {}, 1000);

  return () => clearInterval(timer); // cleanup
}, []);
```

Cleanup function вызывается:

1. Перед re-running effect (если dependencies изменились)
2. При unmount компонента"

---

**Q: "useTransition vs useDeferredValue - в чем разница?"**

"Обе помогают с performance для дорогих updates:

**useTransition** - контролируешь КОГДА state updates:

```typescript
const [isPending, startTransition] = useTransition();
startTransition(() => setResults(newData)); // Deferred
```

**useDeferredValue** - получаешь deferred версию value:

```typescript
const deferredQuery = useDeferredValue(query);
// React решает КОГДА обновить
```

**Используй:**

- useTransition - если контролируешь state update
- useDeferredValue - если value из props/не можешь обернуть setState"

---

## 📚 Best Practices

1. **useState** - для простого local state
2. **useReducer** - для сложного state с логикой
3. **useEffect** - для side effects (fetch, subscriptions)
4. **useLayoutEffect** - ТОЛЬКО для DOM measurements
5. **useMemo/useCallback** - ПОСЛЕ profiling (не premature optimization)
6. **useRef** - для DOM refs и mutable values
7. **useContext** - для shared data, избегай prop drilling
8. **React.memo** - для expensive components
9. **Error Boundaries** - только class components
10. **Custom Hooks** - извлекай reusable logic

**Golden Rule:** Function components + Hooks = default choice. Classes ТОЛЬКО для Error Boundaries. 🎯

---

## 📝 ШПАРГАЛКА: React Hooks

**Основні Hooks:**

- **useState**: локальний state, setCount(prev => prev + 1)
- **useEffect**: side effects (fetch, subscriptions, timers), cleanup function
- **useContext**: читати context без Consumer
- **useReducer**: складний state, як Redux
- **useRef**: DOM refs, mutable values (БЕЗ re-render)

**Оптимізація:**

- **useMemo**: memoize результат вичислень (дорогі calculations)
- **useCallback**: memoize функції (для memo components)
- **React.memo**: пропускати re-render якщо props не змінилися

**React 18+ Hooks:**

- **useTransition**: non-blocking state updates (startTransition)
- **useDeferredValue**: deferred version of value
- **useId**: unique ID for SSR (accessibility)
- **useSyncExternalStore**: для external stores (Redux, Zustand)

**Advanced:**

- **useLayoutEffect**: ДО paint (для DOM measurements)
- **useImperativeHandle**: custom ref API (forwardRef)
- **useDebugValue**: label в DevTools
- **useInsertionEffect**: для CSS-in-JS libraries

**Lifecycle відповідність:**

- componentDidMount: useEffect(() => {}, [])
- componentDidUpdate: useEffect(() => {}, [deps])
- componentWillUnmount: useEffect(() => { return () => cleanup }, [])
- shouldComponentUpdate: React.memo()
- getDerivedStateFromProps: просто вичислити під час render

**Коли використовувати:**

- useMemo/useCallback: ПІСЛЯ profiling, не зарані!
- useReducer: коли state logic складна (багато setState)
- useLayoutEffect: ТІЛЬКИ DOM measurements, інакше useEffect
- useTransition: дорогі updates що не повинні блокувати UI
