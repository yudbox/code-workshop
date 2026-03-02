# Жизненный цикл компонентов React

## Содержание

1. [Жизненный цикл классовых компонентов](#жизненный-цикл-классовых-компонентов)
2. [Жизненный цикл функциональных компонентов](#жизненный-цикл-функциональных-компонентов)
3. [useEffect - подробно](#useeffect---подробно)
4. [useMemo - подробно](#usememo---подробно)
5. [useCallback - подробно](#usecallback---подробно)
6. [Best Practices](#best-practices)
7. [Распространенные ошибки](#распространенные-ошибки)

---

## Жизненный цикл классовых компонентов

### Три основные фазы

#### 1. **Mounting (Монтирование)** - компонент создается и вставляется в DOM

```jsx
class MyComponent extends React.Component {
  constructor(props) {
    super(props);
    // 1. Инициализация state
    this.state = { count: 0 };
    console.log("1. Constructor");
  }

  static getDerivedStateFromProps(props, state) {
    // 2. Вызывается перед render
    // Возвращает объект для обновления state или null
    console.log("2. getDerivedStateFromProps");
    return null;
  }

  componentDidMount() {
    // 4. Вызывается после первого render
    // Идеальное место для API запросов, подписок
    console.log("4. componentDidMount");
    this.fetchData();
  }

  render() {
    // 3. Отрисовка JSX
    console.log("3. Render");
    return <div>{this.state.count}</div>;
  }
}
```

**Порядок выполнения при монтировании:**

1. `constructor()`
2. `static getDerivedStateFromProps()`
3. `render()`
4. `componentDidMount()`

#### 2. **Updating (Обновление)** - компонент перерисовывается при изменении props или state

```jsx
class MyComponent extends React.Component {
  static getDerivedStateFromProps(props, state) {
    // 1. Вызывается при каждом обновлении
    return null;
  }

  shouldComponentUpdate(nextProps, nextState) {
    // 2. Оптимизация - можно предотвратить ре-рендер
    // Возвращает true/false
    console.log("2. shouldComponentUpdate");
    return nextState.count !== this.state.count;
  }

  render() {
    // 3. Отрисовка
    console.log("3. Render");
    return <div>{this.state.count}</div>;
  }

  getSnapshotBeforeUpdate(prevProps, prevState) {
    // 4. Вызывается перед применением изменений в DOM
    // Возвращаемое значение передается в componentDidUpdate
    console.log("4. getSnapshotBeforeUpdate");
    return null;
  }

  componentDidUpdate(prevProps, prevState, snapshot) {
    // 5. Вызывается после обновления
    console.log("5. componentDidUpdate");
    if (prevState.count !== this.state.count) {
      // Реакция на изменения
    }
  }
}
```

**Порядок выполнения при обновлении:**

1. `static getDerivedStateFromProps()`
2. `shouldComponentUpdate()`
3. `render()`
4. `getSnapshotBeforeUpdate()`
5. `componentDidUpdate()`

#### 3. **Unmounting (Размонтирование)** - компонент удаляется из DOM

```jsx
class MyComponent extends React.Component {
  componentWillUnmount() {
    // Очистка: отписки, таймеры, отмена запросов
    console.log("componentWillUnmount");
    clearInterval(this.timer);
    this.subscription.unsubscribe();
  }
}
```

### Error Handling (Обработка ошибок)

```jsx
class ErrorBoundary extends React.Component {
  static getDerivedStateFromError(error) {
    // Обновить state, чтобы показать fallback UI
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    // Логирование ошибки
    console.error("Error caught:", error, errorInfo);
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

## Жизненный цикл функциональных компонентов

В функциональных компонентах нет явных методов жизненного цикла, но hooks позволяют достичь того же функционала.

### Основная схема

```jsx
function MyComponent({ userId }) {
  // 1. Каждый render начинается с выполнения всего тела функции
  const [data, setData] = useState(null);
  const [count, setCount] = useState(0);

  // 2. useEffect симулирует разные фазы жизненного цикла

  // componentDidMount + componentDidUpdate (на каждый render)
  useEffect(() => {
    console.log("Выполняется каждый render");
  });

  // componentDidMount (только один раз)
  useEffect(() => {
    console.log("Выполняется только при монтировании");
  }, []);

  // componentDidUpdate (когда меняется userId)
  useEffect(() => {
    console.log("userId изменился:", userId);
    fetchData(userId);
  }, [userId]);

  // componentWillUnmount (очистка)
  useEffect(() => {
    const timer = setInterval(() => {}, 1000);

    return () => {
      console.log("Очистка при размонтировании");
      clearInterval(timer);
    };
  }, []);

  // 3. Render
  return <div>{data}</div>;
}
```

### Соответствие классовым методам

| Классовый компонент          | Функциональный компонент                     |
| ---------------------------- | -------------------------------------------- |
| `constructor()`              | `useState()` для инициализации state         |
| `componentDidMount()`        | `useEffect(() => {}, [])`                    |
| `componentDidUpdate()`       | `useEffect(() => {}, [deps])`                |
| `componentWillUnmount()`     | `useEffect(() => { return cleanup }, [])`    |
| `shouldComponentUpdate()`    | `React.memo()`, `useMemo()`, `useCallback()` |
| `getDerivedStateFromProps()` | Прямое использование props в render          |

---

## useEffect - подробно

`useEffect` - это хук для управления побочными эффектами (side effects) в функциональных компонентах.

### Синтаксис

```jsx
useEffect(
  () => {
    // Код эффекта (side effect)

    return () => {
      // Cleanup функция (опционально)
    };
  },
  [dependencies], // Массив зависимостей (опционально)
);
```

### Варианты использования

#### 1. Без массива зависимостей - выполняется после каждого render

```jsx
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    console.log("Компонент отрендерился");
    // Выполнится после каждого render!
  });

  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

⚠️ **Осторожно**: это может привести к проблемам с производительностью!

#### 2. С пустым массивом зависимостей - выполняется только один раз при монтировании

```jsx
function DataFetcher() {
  const [data, setData] = useState(null);

  useEffect(() => {
    console.log("Компонент смонтирован");

    fetch("/api/data")
      .then((res) => res.json())
      .then((data) => setData(data));

    // Этот код выполнится только один раз
  }, []); // Пустой массив зависимостей

  return <div>{data}</div>;
}
```

#### 3. С массивом зависимостей - выполняется при изменении зависимостей

```jsx
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    console.log("userId изменился на:", userId);

    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => setUser(data));

    // Выполнится когда userId изменится
  }, [userId]); // Зависимость от userId

  return <div>{user?.name}</div>;
}
```

### Cleanup функция (очистка)

Cleanup функция вызывается:

1. Перед выполнением эффекта при повторном вызове (если зависимости изменились)
2. При размонтировании компонента

```jsx
function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    console.log("Запускаем таймер");

    const interval = setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);

    // Cleanup: очищаем таймер
    return () => {
      console.log("Очищаем таймер");
      clearInterval(interval);
    };
  }, []); // Только при монтировании/размонтировании

  return <div>Секунд: {seconds}</div>;
}
```

### Множественные useEffect

Можно использовать несколько `useEffect` для разделения логики:

```jsx
function UserDashboard({ userId }) {
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);

  // Эффект для загрузки пользователя
  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then(setUser);
  }, [userId]);

  // Эффект для загрузки постов
  useEffect(() => {
    fetch(`/api/users/${userId}/posts`)
      .then((res) => res.json())
      .then(setPosts);
  }, [userId]);

  // Эффект для аналитики
  useEffect(() => {
    analytics.track("UserDashboard viewed", { userId });
  }, [userId]);

  return <div>...</div>;
}
```

### Порядок выполнения useEffect

```jsx
function Example() {
  console.log("1. Render начался");

  useEffect(() => {
    console.log("3. useEffect выполнился");

    return () => {
      console.log("X. Cleanup");
    };
  });

  console.log("2. Render закончился");

  return <div>Example</div>;
}

// Порядок вывода:
// 1. Render начался
// 2. Render закончился
// 3. useEffect выполнился
// (при следующем render или unmount)
// X. Cleanup
```

### Async функции в useEffect

❌ **Неправильно** - нельзя делать useEffect async:

```jsx
useEffect(async () => {
  const data = await fetchData(); // ❌ Ошибка!
}, []);
```

✅ **Правильно** - создать async функцию внутри:

```jsx
useEffect(() => {
  const loadData = async () => {
    try {
      const response = await fetch("/api/data");
      const data = await response.json();
      setData(data);
    } catch (error) {
      console.error(error);
    }
  };

  loadData();
}, []);
```

✅ **Или использовать .then()**:

```jsx
useEffect(() => {
  fetch("/api/data")
    .then((res) => res.json())
    .then(setData)
    .catch(console.error);
}, []);
```

### Продвинутые паттерны

#### Отмена запросов с AbortController

```jsx
function UserData({ userId }) {
  const [data, setData] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/users/${userId}`, {
      signal: controller.signal,
    })
      .then((res) => res.json())
      .then(setData)
      .catch((error) => {
        if (error.name !== "AbortError") {
          console.error(error);
        }
      });

    // Отменяем запрос при размонтировании или смене userId
    return () => {
      controller.abort();
    };
  }, [userId]);

  return <div>{data?.name}</div>;
}
```

#### Debounce в useEffect

```jsx
function SearchInput() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);

  useEffect(() => {
    // Debounce: отложить запрос на 500ms
    const timeoutId = setTimeout(() => {
      if (query) {
        fetch(`/api/search?q=${query}`)
          .then((res) => res.json())
          .then(setResults);
      }
    }, 500);

    // Очистка: отменить предыдущий таймер
    return () => {
      clearTimeout(timeoutId);
    };
  }, [query]);

  return (
    <>
      <input value={query} onChange={(e) => setQuery(e.target.value)} />
      <ul>
        {results.map((r) => (
          <li key={r.id}>{r.name}</li>
        ))}
      </ul>
    </>
  );
}
```

---

## useMemo - подробно

`useMemo` - хук для мемоизации вычисленных значений. Он **пересчитывает значение только когда изменяются зависимости**.

### Зачем нужен?

1. **Оптимизация дорогих вычислений** - не пересчитывать при каждом render
2. **Сохранение референсной идентичности** - важно для оптимизации дочерних компонентов

### Синтаксис

```jsx
const memoizedValue = useMemo(
  () => {
    // Дорогое вычисление
    return computeExpensiveValue(a, b);
  },
  [a, b], // Зависимости
);
```

### Пример 1: Оптимизация дорогих вычислений

```jsx
function ProductList({ products, filter }) {
  // ❌ БЕЗ useMemo - фильтрация при каждом render
  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(filter.toLowerCase()),
  );

  // ✅ С useMemo - фильтрация только когда изменились products или filter
  const filteredProducts = useMemo(() => {
    console.log("Фильтруем продукты...");
    return products.filter((p) =>
      p.name.toLowerCase().includes(filter.toLowerCase()),
    );
  }, [products, filter]);

  return (
    <ul>
      {filteredProducts.map((p) => (
        <li key={p.id}>{p.name}</li>
      ))}
    </ul>
  );
}
```

### Пример 2: Сохранение референсной идентичности

```jsx
function TodoList({ todos }) {
  const [filter, setFilter] = useState("all");

  // ❌ БЕЗ useMemo - новый объект при каждом render
  // Это вызовет ре-рендер дочернего компонента, даже если данные не изменились
  const filteredTodos = todos.filter((t) => {
    if (filter === "completed") return t.completed;
    if (filter === "active") return !t.completed;
    return true;
  });

  // ✅ С useMemo - тот же объект если todos и filter не изменились
  const filteredTodos = useMemo(() => {
    return todos.filter((t) => {
      if (filter === "completed") return t.completed;
      if (filter === "active") return !t.completed;
      return true;
    });
  }, [todos, filter]);

  return <MemoizedTodoItems todos={filteredTodos} />;
}

// Компонент обернут в React.memo - не ре-рендерится если props не изменились
const MemoizedTodoItems = React.memo(({ todos }) => {
  console.log("TodoItems render");
  return (
    <ul>
      {todos.map((t) => (
        <li key={t.id}>{t.text}</li>
      ))}
    </ul>
  );
});
```

### Пример 3: Сложные вычисления

```jsx
function DataAnalysis({ data }) {
  // Тяжелые вычисления
  const statistics = useMemo(() => {
    console.log("Вычисляем статистику...");

    const sum = data.reduce((acc, val) => acc + val, 0);
    const average = sum / data.length;
    const max = Math.max(...data);
    const min = Math.min(...data);

    // Сложная обработка
    const sorted = [...data].sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];

    return { sum, average, max, min, median };
  }, [data]); // Пересчитывается только когда data изменился

  return (
    <div>
      <p>Сумма: {statistics.sum}</p>
      <p>Среднее: {statistics.average}</p>
      <p>Медиана: {statistics.median}</p>
    </div>
  );
}
```

### Когда НЕ нужен useMemo?

❌ **Не используйте для простых вычислений** - overhead от useMemo больше, чем выгода:

```jsx
// ❌ Избыточно
const doubled = useMemo(() => count * 2, [count]);

// ✅ Просто используйте прямое вычисление
const doubled = count * 2;
```

❌ **Не используйте везде "на всякий случай"**:

```jsx
// ❌ Преждевременная оптимизация
const name = useMemo(() => user.firstName + " " + user.lastName, [user]);

// ✅ Строковая конкатенация очень быстрая
const name = user.firstName + " " + user.lastName;
```

### Правило: когда использовать useMemo?

✅ **Используйте когда**:

1. Вычисление действительно дорогое (циклы, сложные операции)
2. Объект/массив передается как prop в мемоизированный компонент
3. Зависимость для других хуков (useEffect, useCallback)
4. Профилировщик показывает проблему производительности

### useMemo vs useCallback

```jsx
// useMemo - мемоизирует РЕЗУЛЬТАТ функции
const value = useMemo(() => computeValue(a, b), [a, b]);

// useCallback - мемоизирует САМУ функцию
const callback = useCallback(() => doSomething(a, b), [a, b]);

// useCallback - это сахар для useMemo с функцией
const callback = useMemo(() => () => doSomething(a, b), [a, b]);
```

---

## useCallback - подробно

`useCallback` - хук для мемоизации функций. Возвращает **ту же самую функцию** пока зависимости не изменились.

### Синтаксис

```jsx
const memoizedCallback = useCallback(
  () => {
    // Логика функции
    doSomething(a, b);
  },
  [a, b], // Зависимости
);
```

### Зачем нужен?

1. **Предотвращение ненужных ре-рендеров** дочерних компонентов
2. **Стабильные ссылки на функции** для оптимизации

### Проблема: функции создаются заново при каждом render

```jsx
function Parent() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");

  // ❌ Новая функция при каждом render Parent
  const handleClick = () => {
    console.log("Clicked");
  };

  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <Child onClick={handleClick} />
    </>
  );
}

const Child = React.memo(({ onClick }) => {
  console.log("Child render"); // Будет вызываться при каждом изменении text!
  return <button onClick={onClick}>Click</button>;
});
```

### Решение: useCallback

```jsx
function Parent() {
  const [count, setCount] = useState(0);
  const [text, setText] = useState("");

  // ✅ Та же функция пока зависимости не изменились
  const handleClick = useCallback(() => {
    console.log("Clicked");
  }, []); // Нет зависимостей - функция создается только один раз

  return (
    <>
      <input value={text} onChange={(e) => setText(e.target.value)} />
      <Child onClick={handleClick} />
      {/* Child НЕ ре-рендерится когда text меняется */}
    </>
  );
}

const Child = React.memo(({ onClick }) => {
  console.log("Child render"); // Вызывается только при изменении onClick
  return <button onClick={onClick}>Click</button>;
});
```

### Пример с зависимостями

```jsx
function TodoItem({ todo }) {
  const [count, setCount] = useState(0);

  // handleToggle зависит от todo.id
  const handleToggle = useCallback(() => {
    toggleTodo(todo.id);
  }, [todo.id]); // Функция пересоздается только когда изменится todo.id

  // handleIncrement не зависит от внешних переменных
  const handleIncrement = useCallback(() => {
    setCount((c) => c + 1); // Используем функциональный update
  }, []); // Можно оставить пустой массив

  return (
    <div>
      <input type="checkbox" onChange={handleToggle} />
      <button onClick={handleIncrement}>Count: {count}</button>
    </div>
  );
}
```

### Использование с useEffect

```jsx
function DataFetcher({ userId }) {
  const [data, setData] = useState(null);

  // ❌ БЕЗ useCallback - бесконечный цикл!
  const fetchData = () => {
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then(setData);
  };

  useEffect(() => {
    fetchData(); // useEffect вызывается -> fetchData пересоздается -> useEffect снова вызывается...
  }, [fetchData]); // fetchData меняется при каждом render!

  // ✅ С useCallback - fetchData стабильна
  const fetchData = useCallback(() => {
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then(setData);
  }, [userId]); // Пересоздается только когда userId меняется

  useEffect(() => {
    fetchData();
  }, [fetchData]); // Теперь безопасно

  return <div>{data?.name}</div>;
}
```

### Функциональные updates для избежания зависимостей

```jsx
function Counter() {
  const [count, setCount] = useState(0);

  // ❌ count в зависимостях
  const increment = useCallback(() => {
    setCount(count + 1); // Зависит от count
  }, [count]); // Функция пересоздается при каждом изменении count

  // ✅ Функциональный update - нет зависимостей
  const increment = useCallback(() => {
    setCount((c) => c + 1); // Не зависит от count
  }, []); // Функция создается один раз!

  return <button onClick={increment}>{count}</button>;
}
```

### Сложный пример: форма с валидацией

```jsx
function Form() {
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});

  // Валидация email
  const validateEmail = useCallback((email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  }, []); // Нет зависимостей

  // Обработчик изменения поля
  const handleChange = useCallback(
    (field) => {
      return (e) => {
        const value = e.target.value;
        setValues((prev) => ({ ...prev, [field]: value }));

        // Валидация при вводе
        if (field === "email" && !validateEmail(value)) {
          setErrors((prev) => ({ ...prev, email: "Невалидный email" }));
        } else {
          setErrors((prev) => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
          });
        }
      };
    },
    [validateEmail],
  ); // Зависит только от validateEmail

  // Обработчик отправки
  const handleSubmit = useCallback(
    (e) => {
      e.preventDefault();
      if (!validateEmail(values.email)) {
        setErrors({ email: "Невалидный email" });
        return;
      }
      // Отправка формы
      console.log("Submit:", values);
    },
    [values, validateEmail],
  ); // Зависит от values и validateEmail

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={values.email}
        onChange={handleChange("email")}
      />
      {errors.email && <span>{errors.email}</span>}

      <input
        type="password"
        value={values.password}
        onChange={handleChange("password")}
      />

      <button type="submit">Submit</button>
    </form>
  );
}
```

### Когда НЕ нужен useCallback?

❌ **Не используйте если функция не передается как prop**:

```jsx
function MyComponent() {
  // ❌ Избыточно - функция используется только внутри компонента
  const handleClick = useCallback(() => {
    console.log("Clicked");
  }, []);

  // ✅ Просто объявите функцию
  const handleClick = () => {
    console.log("Clicked");
  };

  return <button onClick={handleClick}>Click</button>;
}
```

❌ **Не используйте с немемоизированными компонентами**:

```jsx
function Parent() {
  // ❌ Child не мемоизирован - useCallback бесполезен
  const handleClick = useCallback(() => {
    console.log("Clicked");
  }, []);

  return <Child onClick={handleClick} />; // Child ре-рендерится всегда
}

function Child({ onClick }) {
  return <button onClick={onClick}>Click</button>;
}
```

---

## Best Practices

### 1. Правило зависимостей

✅ **Всегда указывайте все зависимости**:

```jsx
// ❌ Неправильно
useEffect(() => {
  fetchData(userId);
}, []); // userId отсутствует в зависимостях!

// ✅ Правильно
useEffect(() => {
  fetchData(userId);
}, [userId]);
```

Используйте ESLint плагин `eslint-plugin-react-hooks` - он автоматически проверяет зависимости.

### 2. Разделение эффектов

✅ **Один эффект = одна ответственность**:

```jsx
// ❌ Всё в одном эффекте
useEffect(() => {
  fetchUser(userId);
  fetchPosts(userId);
  subscribeToNotifications(userId);
  analytics.track("Page viewed");
}, [userId]);

// ✅ Разделенные эффекты
useEffect(() => {
  fetchUser(userId);
}, [userId]);

useEffect(() => {
  fetchPosts(userId);
}, [userId]);

useEffect(() => {
  const unsubscribe = subscribeToNotifications(userId);
  return unsubscribe;
}, [userId]);

useEffect(() => {
  analytics.track("Page viewed");
}, []);
```

### 3. Cleanup всегда

✅ **Очищайте подписки, таймеры, запросы**:

```jsx
useEffect(() => {
  const controller = new AbortController();

  fetch("/api/data", { signal: controller.signal })
    .then((res) => res.json())
    .then(setData);

  return () => {
    controller.abort(); // Отменяем запрос
  };
}, []);
```

### 4. Не злоупотребляйте мемоизацией

```jsx
// ❌ Чрезмерная оптимизация
const a = useMemo(() => 1 + 1, []);
const b = useMemo(() => props.value * 2, [props.value]);
const c = useCallback(() => console.log("Hi"), []);

// ✅ Мемоизируйте только дорогие операции
const expensiveResult = useMemo(() => {
  return heavyComputation(data);
}, [data]);
```

### 5. Используйте пользовательские хуки

✅ **Извлекайте логику в custom hooks**:

```jsx
// Custom hook для fetch
function useData(url) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const controller = new AbortController();

    setLoading(true);
    fetch(url, { signal: controller.signal })
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(err);
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, [url]);

  return { data, loading, error };
}

// Использование
function MyComponent() {
  const { data, loading, error } = useData("/api/users");

  if (loading) return <div>Загрузка...</div>;
  if (error) return <div>Ошибка: {error.message}</div>;
  return (
    <div>
      {data.map((u) => (
        <div key={u.id}>{u.name}</div>
      ))}
    </div>
  );
}
```

---

## Распространенные ошибки

### 1. Бесконечный цикл в useEffect

```jsx
// ❌ Бесконечный цикл
function BadComponent() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/api/data")
      .then((res) => res.json())
      .then((result) => setData(result)); // setState вызывает ре-рендер
  }); // НЕТ массива зависимостей -> выполняется после каждого render
}

// ✅ Исправлено
function GoodComponent() {
  const [data, setData] = useState([]);

  useEffect(() => {
    fetch("/api/data")
      .then((res) => res.json())
      .then((result) => setData(result));
  }, []); // Пустой массив -> выполняется один раз
}
```

### 2. Устаревшее замыкание (stale closure)

```jsx
// ❌ Проблема с замыканием
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(count + 1); // count всегда 0!
    }, 1000);

    return () => clearInterval(interval);
  }, []); // count не в зависимостях

  return <div>{count}</div>;
}

// ✅ Решение 1: функциональный update
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount((c) => c + 1); // Используем актуальное значение
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  return <div>{count}</div>;
}

// ✅ Решение 2: добавить в зависимости
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCount(count + 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [count]); // Пересоздаем interval при изменении count

  return <div>{count}</div>;
}
```

### 3. Забытая cleanup функция

```jsx
// ❌ Memory leak - подписка не очищается
function BadComponent() {
  useEffect(() => {
    const subscription = eventEmitter.subscribe((data) => {
      console.log(data);
    });
    // Забыли вернуть cleanup!
  }, []);
}

// ✅ Правильно
function GoodComponent() {
  useEffect(() => {
    const subscription = eventEmitter.subscribe((data) => {
      console.log(data);
    });

    return () => {
      subscription.unsubscribe(); // Очищаем подписку
    };
  }, []);
}
```

### 4. Неправильное использование useMemo/useCallback

```jsx
// ❌ useMemo без зависимостей
const value = useMemo(() => {
  return expensiveCalculation(data);
}, []); // data не в зависимостях!

// ✅ Правильно
const value = useMemo(() => {
  return expensiveCalculation(data);
}, [data]);

// ❌ useCallback с устаревшими зависимостями
const handleClick = useCallback(() => {
  console.log(count); // count всегда старый
}, []); // count не в зависимостях!

// ✅ Правильно
const handleClick = useCallback(() => {
  console.log(count);
}, [count]);
```

### 5. setState в render

```jsx
// ❌ setState в теле компонента - бесконечный цикл!
function BadComponent({ value }) {
  const [state, setState] = useState(0);

  if (value > 10) {
    setState(value); // ❌ НИКОГДА так не делайте!
  }

  return <div>{state}</div>;
}

// ✅ Используйте useEffect
function GoodComponent({ value }) {
  const [state, setState] = useState(0);

  useEffect(() => {
    if (value > 10) {
      setState(value);
    }
  }, [value]);

  return <div>{state}</div>;
}

// ✅ Или производный state
function BetterComponent({ value }) {
  const displayValue = value > 10 ? value : 0;
  return <div>{displayValue}</div>;
}
```

---

## Итоговая шпаргалка

| Хук           | Назначение          | Когда использовать                                                       |
| ------------- | ------------------- | ------------------------------------------------------------------------ |
| `useEffect`   | Побочные эффекты    | API запросы, подписки, таймеры, манипуляции DOM                          |
| `useMemo`     | Мемоизация значений | Дорогие вычисления, сохранение референсов объектов/массивов              |
| `useCallback` | Мемоизация функций  | Передача колбэков в мемоизированные компоненты, зависимости других хуков |

### Контрольный список

✅ **useEffect**:

- [ ] Указаны все зависимости
- [ ] Есть cleanup функция (если нужна)
- [ ] Не вызывается слишком часто
- [ ] Async логика правильно обработана

✅ **useMemo**:

- [ ] Вычисление действительно дорогое
- [ ] Указаны все зависимости
- [ ] Используется там, где нужна референсная идентичность

✅ **useCallback**:

- [ ] Функция передается как prop в мемоизированный компонент
- [ ] Или используется как зависимость другого хука
- [ ] Указаны все зависимости
- [ ] Рассмотрен вариант с функциональным update

---

**Дата создания**: 30 января 2026
