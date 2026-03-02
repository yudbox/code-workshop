# Virtual DOM: Подробное объяснение работы в React и Next.js

## Содержание

1. [Что такое Virtual DOM](#что-такое-virtual-dom)
2. [Почему Virtual DOM быстрее реального DOM](#почему-virtual-dom-быстрее-реального-dom)
3. [Как работает сравнение (Reconciliation)](#как-работает-сравнение-reconciliation)
4. [Алгоритм Diffing](#алгоритм-diffing)
5. [Fiber Architecture в React](#fiber-architecture-в-react)
6. [Практические примеры](#практические-примеры)
7. [Next.js и Server Components](#nextjs-и-server-components)

---

## Что такое Virtual DOM

### Простая аналогия: Чертеж дома

Представь, что ты архитектор:

- **Реальный DOM** = Настоящий дом (кирпичи, стены, окна)
- **Virtual DOM** = Чертеж дома на бумаге

Когда клиент хочет что-то изменить:

- ❌ **Без Virtual DOM**: Ломаем стену, перестраиваем, красим (дорого, долго)
- ✅ **С Virtual DOM**: Рисуем новый чертеж, сравниваем со старым, перестраиваем только то, что изменилось

### Техническое определение

**Virtual DOM** — это легковесная JavaScript-копия реального DOM дерева, представленная в виде обычных JavaScript объектов.

```javascript
// Реальный DOM (тяжелый)
<div id="app" class="container">
  <h1>Hello</h1>
  <p>World</p>
</div>

// Virtual DOM (легкий JS объект)
{
  type: 'div',
  props: {
    id: 'app',
    className: 'container'
  },
  children: [
    {
      type: 'h1',
      props: {},
      children: ['Hello']
    },
    {
      type: 'p',
      props: {},
      children: ['World']
    }
  ]
}
```

---

## Почему Virtual DOM быстрее реального DOM

### 1. Реальный DOM — очень тяжелый объект

Каждый DOM элемент — это сложный объект с сотнями свойств и методов:

```javascript
// Создадим простой div
const div = document.createElement("div");

// Посмотрим сколько у него свойств
console.log(Object.keys(div).length); // ~290 свойств!

// Некоторые из них:
div.innerHTML;
div.offsetWidth;
div.offsetHeight;
div.scrollTop;
div.style;
div.addEventListener;
// ... и еще ~285 свойств
```

**Создание одного DOM элемента:**

- Выделяется память для ~290 свойств
- Инициализируются CSS стили
- Вычисляется layout (позиционирование)
- Создаются event listeners
- Устанавливаются accessibility атрибуты

### 2. Virtual DOM — простой JS объект

```javascript
// Virtual DOM элемент
const vNode = {
  type: "div",
  props: { className: "box" },
  children: [],
};

console.log(Object.keys(vNode).length); // 3 свойства!
```

**Создание Virtual DOM элемента:**

- Выделяется память только для 3 свойств
- Никаких CSS вычислений
- Никаких layout calculations
- Просто объект в памяти

### 3. Операции с DOM медленные

```javascript
// ❌ Медленно: прямая работа с DOM
for (let i = 0; i < 1000; i++) {
  const div = document.createElement("div");
  div.textContent = `Item ${i}`;
  document.body.appendChild(div); // Каждый раз:
  // - Пересчет layout (reflow)
  // - Перерисовка (repaint)
  // - 1000 операций с реальным DOM
}

// ✅ Быстро: батчинг через Virtual DOM
const items = [];
for (let i = 0; i < 1000; i++) {
  items.push({ type: "div", children: [`Item ${i}`] });
}
// React обновит DOM один раз, а не 1000 раз
```

### Аналогия: Поход в магазин

**Без Virtual DOM (прямая работа с DOM):**

```
Нужно купить: хлеб, молоко, яйца, сыр, масло
❌ Ходишь в магазин 5 раз (по разу за каждым товаром)
Результат: 5 поездок, много времени
```

**С Virtual DOM:**

```
Нужно купить: хлеб, молоко, яйца, сыр, масло
✅ Составляешь список, идешь один раз, покупаешь все
Результат: 1 поездка, экономия времени
```

React **накапливает изменения** в Virtual DOM, а потом обновляет реальный DOM **одной батч-операцией**.

---

## Как работает сравнение (Reconciliation)

### Процесс обновления: пошагово

```
1. State изменился
   ↓
2. React создает НОВЫЙ Virtual DOM
   ↓
3. Сравнивает СТАРЫЙ и НОВЫЙ Virtual DOM (Diffing)
   ↓
4. Находит минимальный набор изменений
   ↓
5. Применяет изменения к реальному DOM (одной батч-операцией)
```

### Детальный пример

```jsx
// Шаг 1: Исходное состояние
function App() {
  const [count, setCount] = useState(0);

  return (
    <div className="app">
      <h1>Counter: {count}</h1>
      <button onClick={() => setCount(count + 1)}>+</button>
    </div>
  );
}
```

**OLD Virtual DOM (count = 0):**

```javascript
{
  type: 'div',
  props: { className: 'app' },
  children: [
    {
      type: 'h1',
      children: ['Counter: ', '0']  // ← старое значение
    },
    {
      type: 'button',
      props: { onClick: [Function] },
      children: ['+']
    }
  ]
}
```

**NEW Virtual DOM (count = 1):**

```javascript
{
  type: 'div',
  props: { className: 'app' },
  children: [
    {
      type: 'h1',
      children: ['Counter: ', '1']  // ← новое значение
    },
    {
      type: 'button',
      props: { onClick: [Function] },
      children: ['+']
    }
  ]
}
```

**Diffing (что изменилось):**

```javascript
// React сравнивает деревья
OLD: children: ['Counter: ', '0']
NEW: children: ['Counter: ', '1']

// Находит отличие
Difference: текст '0' → '1' в элементе h1

// Минимальное изменение в реальном DOM
document.querySelector('h1').childNodes[1].textContent = '1';
```

### Аналогия: Игра "Найди 10 отличий"

Есть две почти одинаковые картинки. Вместо того чтобы **перерисовывать всю картинку**, ты находишь только отличия и исправляешь их.

```
Старая картинка:     Новая картинка:
🏠 Дом               🏠 Дом
🌳 Дерево            🌳 Дерево
☀️ Солнце            🌙 Луна  ← Отличие!
🚗 Машина            🚗 Машина

React найдет: нужно заменить только солнце на луну
```

---

## Алгоритм Diffing

### Правила сравнения

React использует эвристический алгоритм со сложностью **O(n)** вместо O(n³).

#### 1. Разные типы элементов → полная замена

```jsx
// OLD
<div>
  <Counter />
</div>

// NEW
<span>  {/* тип изменился: div → span */}
  <Counter />
</span>

// React действие:
// 1. Удалить весь старый <div> и его детей
// 2. Создать новый <span> и его детей
// 3. Counter будет размонтирован и смонтирован заново
```

**Аналогия:** Если вместо деревянного стола поставить металлический — проще убрать старый и поставить новый, чем переделывать.

#### 2. Одинаковые типы → обновление props

```jsx
// OLD
<div className="old" style={{ color: 'red' }}>
  Content
</div>

// NEW
<div className="new" style={{ color: 'blue' }}>
  Content
</div>

// React действие:
// 1. Элемент остается тот же <div>
// 2. Обновляется только className: 'old' → 'new'
// 3. Обновляется только style.color: 'red' → 'blue'
// 4. Content не трогаем (не изменился)
```

#### 3. Рекурсивная обработка детей

```jsx
// OLD
<ul>
  <li>First</li>
  <li>Second</li>
</ul>

// NEW
<ul>
  <li>First</li>
  <li>Second</li>
  <li>Third</li>  {/* добавлен */}
</ul>

// React действие:
// 1. Сравнить первого ребенка: <li>First</li> — не изменился
// 2. Сравнить второго ребенка: <li>Second</li> — не изменился
// 3. Третий ребенок — новый, добавить в конец
```

### Проблема без keys

```jsx
// OLD
<ul>
  <li>A</li>
  <li>B</li>
  <li>C</li>
</ul>

// NEW (добавили в начало)
<ul>
  <li>NEW</li>  {/* добавили сюда */}
  <li>A</li>
  <li>B</li>
  <li>C</li>
</ul>

// ❌ Без keys React думает:
// Позиция 0: A → NEW (обновить текст)
// Позиция 1: B → A (обновить текст)
// Позиция 2: C → B (обновить текст)
// Позиция 3: нет → C (создать новый)
// Итого: 4 операции
```

### Решение с keys

```jsx
// OLD
<ul>
  <li key="a">A</li>
  <li key="b">B</li>
  <li key="c">C</li>
</ul>

// NEW
<ul>
  <li key="new">NEW</li>
  <li key="a">A</li>
  <li key="b">B</li>
  <li key="c">C</li>
</ul>

// ✅ С keys React понимает:
// key="a": A — не изменился, переместить
// key="b": B — не изменился, переместить
// key="c": C — не изменился, переместить
// key="new": NEW — новый элемент, создать
// Итого: 1 операция (создание)
```

**Аналогия с keys:** Список учеников в классе

- **Без keys:** Учитель знает только "первый ученик", "второй ученик"
  - Если новый ученик пришел в начало списка, учитель думает, что все ученики изменились
- **С keys:** У каждого ученика есть имя (ID)
  - Учитель сразу понимает: "Ага, пришел новый Вася, а Петя, Маша и Коля остались"

---

## Fiber Architecture в React

### Что такое Fiber?

С React 16 появилась новая архитектура — **Fiber**. Это улучшенный механизм reconciliation.

### Проблема старого подхода (Stack Reconciler)

```javascript
// Старый React (до v16)
function updateTree(tree) {
  // Синхронная рекурсия
  tree.children.forEach((child) => {
    updateNode(child);
    updateTree(child); // рекурсия
  });
}

// Проблема:
// ❌ Работа не прерывается
// ❌ Блокирует главный поток
// ❌ UI фризит при больших обновлениях
```

**Аналогия:** Ты моешь 1000 тарелок и не можешь остановиться, пока не закончишь. Даже если кто-то звонит в дверь.

### Решение: Fiber (Incremental Rendering)

```javascript
// Новый React (с v16)
function updateTreeWithFiber(fiber) {
  // 1. Работаем маленькими кусочками
  let currentFiber = fiber;

  while (currentFiber && shouldContinue()) {
    // Обновляем один узел
    updateFiberNode(currentFiber);

    // Проверяем: есть ли более важные задачи?
    if (hasHigherPriorityWork()) {
      // Прерываем работу
      saveProgress(currentFiber);
      return; // Вернемся позже
    }

    currentFiber = getNextFiber(currentFiber);
  }
}

// Преимущества:
// ✅ Работа прерывается
// ✅ Не блокирует главный поток
// ✅ UI остается отзывчивым
```

**Аналогия:** Теперь ты моешь тарелки, но периодически проверяешь телефон. Если важный звонок — прерываешься, отвечаешь, потом возвращаешься к тарелкам.

### Fiber Node структура

```javascript
// Каждый элемент в Fiber — это fiber node
const fiberNode = {
  // Тип элемента
  type: "div",

  // Props
  props: { className: "box" },

  // Ссылки на дерево
  child: fiberNode, // первый ребенок
  sibling: fiberNode, // следующий брат
  return: fiberNode, // родитель

  // State и hooks
  memoizedState: null, // текущий state
  updateQueue: [], // очередь обновлений

  // Приоритет
  lanes: 0, // какие lane'ы задействованы

  // Эффекты
  flags: 0, // какие изменения нужны

  // Ссылки на DOM
  stateNode: domElement, // реальный DOM элемент
  alternate: fiberNode, // старая версия (для сравнения)
};
```

### Визуализация Fiber дерева

```jsx
<App>
  <Header>
    <Logo />
    <Nav />
  </Header>
  <Content>
    <Article />
  </Content>
</App>
```

**Fiber дерево (связанный список):**

```
       App
        ↓ child
     Header
        ↓ child
      Logo
        → sibling → Nav

     ← return ←
      Header
        → sibling → Content
                      ↓ child
                   Article
```

### Приоритеты обновлений

```javascript
// React различает приоритеты
const priorities = {
  Immediate: 1, // Клик по кнопке
  UserBlocking: 2, // Ввод текста
  Normal: 3, // Загрузка данных
  Low: 4, // Аналитика
  Idle: 5, // Background tasks
};

// Пример
function App() {
  const [text, setText] = useState("");
  const [list, setList] = useState([]);

  const handleInput = (e) => {
    // Высокий приоритет (UserBlocking)
    setText(e.target.value);

    // Низкий приоритет (можно отложить)
    startTransition(() => {
      const filtered = hugeList.filter((item) => item.includes(e.target.value));
      setList(filtered);
    });
  };

  return (
    <>
      <input value={text} onChange={handleInput} />
      {/* Обновление input — приоритет, не фризит */}

      <List items={list} />
      {/* Обновление списка — может подождать */}
    </>
  );
}
```

**Аналогия с приоритетами:** В больнице

- **Immediate** = Экстренная операция (упал с лестницы)
- **UserBlocking** = Острая боль (палец порезал)
- **Normal** = Плановый осмотр (простуда)
- **Low** = Профилактика (вакцинация)
- **Idle** = Косметология (маска для лица)

Доктор сначала обработает экстренные случаи, потом остальные.

---

## Практические примеры

### Пример 1: Простое обновление текста

```jsx
function Counter() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <h1>{count}</h1>
      <button onClick={() => setCount(count + 1)}>+</button>
    </div>
  );
}
```

**Что происходит при клике:**

```javascript
// 1. Вызывается setCount(1)
setCount(1);

// 2. React планирует обновление
scheduleUpdate(CounterFiber, { count: 1 });

// 3. React создает новый Virtual DOM
const newVDOM = {
  type: "div",
  children: [
    { type: "h1", children: [1] }, // было 0, стало 1
    { type: "button", children: ["+"] },
  ],
};

// 4. Diffing
const oldH1 = oldVDOM.children[0].children[0]; // 0
const newH1 = newVDOM.children[0].children[0]; // 1
// Отличие найдено!

// 5. Минимальное обновление DOM
h1Element.textContent = "1";

// Время: ~16ms (1 кадр / ~60 FPS)
```

### Пример 2: Обновление списка

```jsx
function TodoList() {
  const [todos, setTodos] = useState([
    { id: 1, text: "Купить молоко" },
    { id: 2, text: "Погулять" },
  ]);

  const addTodo = () => {
    setTodos([...todos, { id: 3, text: "Новая задача" }]);
  };

  return (
    <ul>
      {todos.map((todo) => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

**Детальный процесс при добавлении todo:**

```javascript
// 1. Старый Virtual DOM
const oldVDOM = {
  type: "ul",
  children: [
    { key: 1, type: "li", children: ["Купить молоко"] },
    { key: 2, type: "li", children: ["Погулять"] },
  ],
};

// 2. Новый Virtual DOM
const newVDOM = {
  type: "ul",
  children: [
    { key: 1, type: "li", children: ["Купить молоко"] },
    { key: 2, type: "li", children: ["Погулять"] },
    { key: 3, type: "li", children: ["Новая задача"] }, // новый!
  ],
};

// 3. Diffing с keys
compareChildren(oldVDOM.children, newVDOM.children);

// key=1: идентичны, ничего не делаем
// key=2: идентичны, ничего не делаем
// key=3: новый элемент

// 4. Патч для реального DOM
const patches = [
  {
    type: "INSERT",
    node: { type: "li", children: ["Новая задача"] },
    parent: ulElement,
    position: 2,
  },
];

// 5. Применение патча
const li = document.createElement("li");
li.textContent = "Новая задача";
ulElement.appendChild(li);

// Результат: только 1 операция с DOM вместо пересоздания всего списка
```

### Пример 3: Условный рендеринг

```jsx
function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  return (
    <div>
      {isLoggedIn ? (
        <Dashboard />
      ) : (
        <Login onLogin={() => setIsLoggedIn(true)} />
      )}
    </div>
  );
}
```

**Что происходит при логине:**

```javascript
// 1. Старый Virtual DOM (isLoggedIn = false)
{
  type: 'div',
  children: [
    { type: Login, props: { onLogin: [Function] } }
  ]
}

// 2. Новый Virtual DOM (isLoggedIn = true)
{
  type: 'div',
  children: [
    { type: Dashboard, props: {} }
  ]
}

// 3. Diffing
// Типы компонентов разные: Login !== Dashboard
// React определяет: нужна полная замена

// 4. Размонтирование Login
componentWillUnmount() // если класс
или
useEffect cleanup   // если хуки

// 5. Монтирование Dashboard
componentDidMount() // если класс
или
useEffect()        // если хуки

// 6. DOM обновление
divElement.innerHTML = '' // очистить
divElement.appendChild(dashboardDOM) // добавить новый
```

### Пример 4: Оптимизация с React.memo

```jsx
// Дорогой компонент
const ExpensiveComponent = ({ data }) => {
  // Сложные вычисления
  const result = heavyCalculation(data);

  return <div>{result}</div>;
};

// ❌ Без оптимизации
function Parent() {
  const [count, setCount] = useState(0);
  const [data, setData] = useState([1, 2, 3]);

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      {/* Перерендерится даже если data не изменилось! */}
      <ExpensiveComponent data={data} />
    </div>
  );
}

// ✅ С оптимизацией
const MemoizedExpensive = React.memo(ExpensiveComponent);

function Parent() {
  const [count, setCount] = useState(0);
  const [data, setData] = useState([1, 2, 3]);

  return (
    <div>
      <button onClick={() => setCount(count + 1)}>Count: {count}</button>
      {/* НЕ перерендерится, если data не изменилось */}
      <MemoizedExpensive data={data} />
    </div>
  );
}
```

**Как React.memo помогает:**

```javascript
// Без React.memo
Parent renders → ExpensiveComponent always re-renders

// С React.memo
Parent renders
  → React сравнивает props
    → props.data === prevProps.data?
      → Да: пропускаем рендер, используем старый VDOM
      → Нет: рендерим новый VDOM

// Virtual DOM сравнение пропущено = экономия времени
```

---

## Next.js и Server Components

### React Server Components (RSC)

Next.js 13+ добавил Server Components — компоненты, которые рендерятся **только на сервере**.

```jsx
// app/page.tsx (Server Component по умолчанию)
async function Page() {
  // Выполняется ТОЛЬКО на сервере
  const data = await fetch("https://api.example.com/data");
  const posts = await data.json();

  return (
    <div>
      {posts.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
        </article>
      ))}
    </div>
  );
}
```

**Что отправляется клиенту:**

```javascript
// ❌ НЕ отправляется:
// - Код компонента
// - React библиотека для этого компонента
// - Virtual DOM

// ✅ Отправляется:
// - Готовый HTML
// - Инструкции для гидратации
<div>
  <article>
    <h2>Пост 1</h2>
    <p>Контент...</p>
  </article>
  <!-- ... -->
</div>
```

### Client Components

```jsx
"use client"; // Директива для клиентского компонента

import { useState } from "react";

export function Counter() {
  const [count, setCount] = useState(0);

  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}
```

**Что отправляется клиенту:**

```javascript
// ✅ Отправляется:
// - Код компонента
// - React библиотека
// - Virtual DOM система
// - Event handlers
```

### Гибридный подход

```jsx
// app/page.tsx (Server Component)
async function Page() {
  const posts = await fetchPosts();

  return (
    <div>
      <h1>Блог</h1>
      {/* Server Component - статичный контент */}
      {posts.map((post) => (
        <article key={post.id}>
          <h2>{post.title}</h2>

          {/* Client Component - интерактивность */}
          <LikeButton postId={post.id} />
          <CommentForm postId={post.id} />
        </article>
      ))}
    </div>
  );
}
```

**Virtual DOM в Next.js:**

```
Сервер:
┌─────────────────────┐
│ Server Components   │ → Рендер в HTML
│ (без Virtual DOM)   │
└─────────────────────┘
         ↓
    HTML строка
         ↓
┌─────────────────────┐
│ Client Components   │ → Hydration
│ (создается VDOM)    │
└─────────────────────┘

Клиент:
┌─────────────────────┐
│ Virtual DOM         │ → Только для Client Components
│ (интерактивность)   │
└─────────────────────┘
```

### Преимущества RSC

```jsx
// ❌ Традиционный React (все на клиенте)
function Page() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    // 1. Клиент загружает React код
    // 2. Клиент делает запрос к API
    // 3. Клиент создает Virtual DOM
    // 4. Клиент обновляет реальный DOM
    fetch("/api/posts")
      .then((res) => res.json())
      .then(setPosts);
  }, []);

  // Пользователь видит загрузку...
  if (posts.length === 0) return <Loader />;

  return <PostsList posts={posts} />;
}

// Bundle size: ~200 KB (React + код компонента + зависимости)
// Time to Interactive: ~2-3 секунды
```

```jsx
// ✅ Next.js Server Component
async function Page() {
  // 1. Сервер делает запрос к API (быстрее, нет latency)
  // 2. Сервер рендерит HTML
  // 3. Клиент получает готовый HTML
  const posts = await fetch("/api/posts").then((r) => r.json());

  return <PostsList posts={posts} />;
}

// Bundle size: ~0 KB (код не отправляется клиенту)
// Time to Interactive: ~0.5 секунды
```

---

## Визуальное сравнение

### Без Virtual DOM (прямая работа с DOM)

```
User Action (клик)
       ↓
Update State
       ↓
┌─────────────────────────────────┐
│  Обновление реального DOM       │
│  (медленно, много операций)     │
│                                 │
│  1. Создать новые элементы      │
│  2. Удалить старые элементы     │
│  3. Пересчитать layout (reflow) │
│  4. Перерисовать (repaint)      │
│  5. Повторить для каждого узла  │
└─────────────────────────────────┘
       ↓
UI обновлен (медленно 😢)
```

### С Virtual DOM (React подход)

```
User Action (клик)
       ↓
Update State
       ↓
┌─────────────────────────────────┐
│  Создать новый Virtual DOM      │
│  (быстро, просто JS объект)     │
└─────────────────────────────────┘
       ↓
┌─────────────────────────────────┐
│  Diffing Algorithm              │
│  (сравнить старый и новый VDOM) │
│                                 │
│  - Что изменилось?              │
│  - Минимальные изменения        │
└─────────────────────────────────┘
       ↓
┌─────────────────────────────────┐
│  Батч обновление DOM            │
│  (одна операция)                │
│                                 │
│  1. Применить все патчи разом   │
│  2. Один reflow                 │
│  3. Один repaint                │
└─────────────────────────────────┘
       ↓
UI обновлен (быстро 🚀)
```

---

## Производительность: цифры

### Тест: обновление 1000 элементов

```jsx
// Бенчмарк
const items = Array.from({ length: 1000 }, (_, i) => ({
  id: i,
  text: `Item ${i}`,
}));

function TestComponent() {
  const [list, setList] = useState(items);

  const updateAll = () => {
    setList((prev) =>
      prev.map((item) => ({
        ...item,
        text: `Updated ${item.id}`,
      })),
    );
  };

  return (
    <>
      <button onClick={updateAll}>Update All</button>
      {list.map((item) => (
        <div key={item.id}>{item.text}</div>
      ))}
    </>
  );
}
```

**Результаты:**

```
Прямая работа с DOM (без React):
- Время обновления: ~450ms
- Layout recalculations: 1000
- Repaints: 1000

React с Virtual DOM:
- Создание нового VDOM: ~20ms
- Diffing: ~15ms
- DOM обновление (батч): ~45ms
- Время обновления: ~80ms ✅
- Layout recalculations: 1
- Repaints: 1

Ускорение: 5.6x быстрее
```

### Почему такая разница?

```javascript
// Без React (медленно)
for (let i = 0; i < 1000; i++) {
  divs[i].textContent = `Updated ${i}`;
  // После КАЖДОГО обновления:
  // - Браузер пересчитывает layout
  // - Браузер перерисовывает элемент
}
// Итого: 1000 reflows + 1000 repaints

// С React (быстро)
// 1. React накапливает изменения в памяти (VDOM)
// 2. React применяет все изменения одной батч-операцией
//    → Браузер пересчитывает layout один раз
//    → Браузер перерисовывает один раз
// Итого: 1 reflow + 1 repaint
```

---

## Дополнительные оптимизации

### 1. Concurrent Rendering (React 18)

```jsx
import { useTransition } from "react";

function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [isPending, startTransition] = useTransition();

  const handleSearch = (e) => {
    const value = e.target.value;

    // Высокий приоритет - обновить инпут сразу
    setQuery(value);

    // Низкий приоритет - результаты могут подождать
    startTransition(() => {
      const filtered = hugeDatabase.filter((item) => item.includes(value));
      setResults(filtered);
    });
  };

  return (
    <>
      <input value={query} onChange={handleSearch} />
      {isPending && <Spinner />}
      <Results data={results} />
    </>
  );
}
```

**Как это работает:**

```
Пользователь печатает "react"

Символ "r":
  - Высокий приоритет: setQuery('r') - 16ms
  - Низкий приоритет: фильтрация - начата, но может прерваться

Символ "e":
  - Высокий приоритет: setQuery('re') - 16ms
  - Низкий приоритет: продолжаем фильтрацию с 're'

...и так далее

Результат: UI не фризит, инпут моментально реагирует
```

### 2. Automatic Batching (React 18)

```jsx
// React 17
function handleClick() {
  setCount((c) => c + 1); // Ре-рендер #1
  setFlag((f) => !f); // Ре-рендер #2
  setName("John"); // Ре-рендер #3
  // Итого: 3 ре-рендера
}

// React 18
function handleClick() {
  setCount((c) => c + 1);
  setFlag((f) => !f);
  setName("John");
  // Итого: 1 ре-рендер (автоматический батчинг)
}

// Даже в асинхронном коде!
async function handleClick() {
  await fetch("/api/data");
  setCount((c) => c + 1);
  setFlag((f) => !f);
  // React 18: 1 ре-рендер
  // React 17: 2 ре-рендера
}
```

### 3. Списки и keys

```jsx
// ❌ Плохо: индекс как key
items.map((item, index) => <Item key={index} {...item} />);
// Проблема: при изменении порядка React не поймет,
// что элементы просто переместились

// ✅ Хорошо: стабильный уникальный ID
items.map((item) => <Item key={item.id} {...item} />);
// React точно знает какой элемент какой

// ❌ Очень плохо: случайный key
items.map((item) => <Item key={Math.random()} {...item} />);
// Key меняется каждый раз = полное пересоздание
```

---

## Итоговое сравнение

| Аспект                 | Реальный DOM            | Virtual DOM                |
| ---------------------- | ----------------------- | -------------------------- |
| **Вес объекта**        | ~290 свойств            | ~3 свойства                |
| **Создание**           | Тяжелая операция        | Легкая операция            |
| **Изменение**          | Медленное               | Быстрое                    |
| **Reflow/Repaint**     | После каждого изменения | Один раз в конце           |
| **Производительность** | O(n) операций с DOM     | O(n) в JS + 1 DOM операция |
| **Батчинг**            | Ручной                  | Автоматический             |
| **Приоритеты**         | Нет                     | Есть (React 18)            |

---

## Заключение: главные выводы

### 1. Virtual DOM — это кеш

Представь, что Virtual DOM — это **черновик** твоей работы:

- Ты работаешь с черновиком (быстро, легко)
- Когда закончил — переносишь изменения в чистовик (один раз)
- Не переписываешь чистовик после каждого исправления

### 2. Diffing — умное сравнение

React не слепо обновляет всё, а находит **минимальные изменения**:

- Игра "Найди отличия" между старым и новым
- Исправляет только найденные отличия
- Экономия: не перерисовывает то, что не изменилось

### 3. Батчинг — групповые операции

React **накапливает** изменения и применяет **разом**:

- Список покупок вместо 10 походов в магазин
- Один reflow/repaint вместо тысячи
- Экономия до 10x по производительности

### 4. Fiber — прерываемая работа

React может **остановиться** и обработать важные задачи:

- Приоритеты: срочные задачи сначала
- UI остается отзывчивым
- Никакого фриза интерфейса

### 5. Keys — идентификация элементов

Keys помогают React **понять** что изменилось:

- Имена учеников вместо "первый", "второй"
- React знает: элемент переместился, а не изменился
- Эффективное обновление списков

---

**Финальная аналогия:**

Представь, что ты рисуешь комикс:

**Без Virtual DOM:**

- Каждый раз рисуешь всю картинку заново
- Даже если изменился только один персонаж
- Медленно и расточительно

**С Virtual DOM:**

- Рисуешь изменения на кальке (Virtual DOM)
- Сравниваешь с оригиналом (Diffing)
- Наносишь только отличия на оригинал (минимальные DOM операции)
- Быстро и эффективно 🎨

---

**Бонус: Полезные ссылки**

- [React Fiber Architecture](https://github.com/acdlite/react-fiber-architecture)
- [React Reconciliation](https://react.dev/learn/preserving-and-resetting-state)
- [Lin Clark: A Cartoon Intro to Fiber](https://www.youtube.com/watch?v=ZCuYPiUIONs)
- [Virtual DOM and Internals](https://react.dev/learn/rendering-lists#keeping-list-items-in-order-with-key)

---

## 📝 ШПАРГАЛКА: Virtual DOM

**Что такое Virtual DOM:**

- Легковесная JS-копия реального DOM (простые объекты)
- Реальный DOM: ~290 свойств, Virtual DOM: 3 свойства
- Аналогия: чертеж дома vs реальный дом

**Почему быстрее:**

- Батчинг: 1000 изменений → 1 обновление DOM (вместо 1000)
- Минимальные DOM операции (только что изменилось)
- Аналогия: список покупок → 1 поход в магазин

**Reconciliation (сравнение):**

1. State изменился
2. React создает НОВЫЙ Virtual DOM
3. Diffing: сравнивает старый и новый
4. Находит минимальные изменения
5. Применяет к реальному DOM

**Diffing Algorithm (O(n)):**

- Разные типы элементов → полная замена
- Одинаковые типы → обновление props
- **Keys важны!** Без keys: 4 операции, с keys: 1 операция
- Аналогия keys: имена учеников vs "первый", "второй"

**Fiber Architecture (React 16+):**

- Incremental rendering (прерываемая работа)
- Linked list structure (child, sibling, return)
- Приоритеты: Immediate > UserBlocking > Normal > Low > Idle
- Time slicing: 5ms на frame, остальное для browser
- Аналогия: моешь тарелки, но можешь прерваться

**Оптимизация:**

- React.memo: пропускать re-render если props не изменились
- useMemo: memoize дорогие вычисления
- useCallback: stable function reference
- keys: эффективное обновление списков

**Золотое правило:** Доверяй React! Virtual DOM + Fiber делают оптимизации за тебя. Оптимизируй только после profiling!
