# Event Loop в JavaScript: Полное Руководство

## 🎯 Оглавление

- [Аналогия: Что такое Event Loop](#аналогия-что-такое-event-loop)
- [Event Loop в Браузере](#event-loop-в-браузере)
- [Event Loop в Node.js](#event-loop-в-nodejs)
- [Микротаски vs Макротаски](#микротаски-vs-макротаски)
- [Различия между Браузером и Node.js](#различия-между-браузером-и-nodejs)
- [Event Demultiplexer](#event-demultiplexer-демультиплексор-событий)
- [Event Loop Starvation](#event-loop-starvation-голодание)
- [Практические Рекомендации](#практические-рекомендации)

---

## 🎭 Аналогия: Что такое Event Loop

### Аналогия с Рестораном

Представьте Event Loop как **официанта в ресторане**:

```
┌─────────────────────────────────────────┐
│         🏢 РЕСТОРАН (JavaScript)        │
├─────────────────────────────────────────┤
│                                         │
│  👨‍🍳 Повар = Call Stack                 │
│     (готовит одно блюдо за раз)         │
│                                         │
│  📋 Заказы на столе = Task Queue       │
│     (макротаски: setTimeout, события)   │
│                                         │
│  ⚡ Срочные заказы = Microtask Queue   │
│     (Promises, queueMicrotask)          │
│                                         │
│  🚶 Официант = Event Loop              │
│     (переносит заказы повару)           │
│                                         │
└─────────────────────────────────────────┘
```

**Правило официанта:**

1. Повар всегда должен закончить текущее блюдо
2. После каждого блюда проверить ВСЕ срочные заказы
3. Только потом взять следующий обычный заказ

---

## 🌐 Event Loop в Браузере

### Архитектура

```
┌────────────────────────────────────────────────────────┐
│                    Browser Runtime                      │
├────────────────────────────────────────────────────────┤
│                                                         │
│  ┌─────────────┐                                       │
│  │ Call Stack  │  ← Выполняется СИНХРОННЫЙ код        │
│  └──────┬──────┘                                       │
│         │                                               │
│         ↓                                               │
│  ┌─────────────────────────────────────────┐          │
│  │         Event Loop (цикл)                │          │
│  └─────────────────────────────────────────┘          │
│         ↓              ↓              ↓                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐            │
│  │Microtask │  │  Render  │  │  Macro   │            │
│  │  Queue   │  │  Phase   │  │  Queue   │            │
│  └──────────┘  └──────────┘  └──────────┘            │
│    Promises      RAF/Paint     setTimeout              │
│    queueMicro    Layout        Events                  │
│    MutationObs   Style         I/O                     │
│                                                         │
└────────────────────────────────────────────────────────┘
```

### Один Цикл Event Loop в Браузере

```
┌───────────────────────────────────────────────────────┐
│                  ОДИН TICK EVENT LOOP                  │
└───────────────────────────────────────────────────────┘

1️⃣  Выполнить ОДНУ макротаску из очереди
    ↓
    ┌────────────────────────────┐
    │  Взять задачу из:          │
    │  • setTimeout/setInterval  │
    │  • click/keydown events    │
    │  • I/O callbacks           │
    └────────────────────────────┘

2️⃣  Выполнить ВСЕ микротаски
    ↓
    ┌────────────────────────────┐
    │  Пока очередь не пуста:    │
    │  • Promise.then/catch      │
    │  • queueMicrotask()        │
    │  • MutationObserver        │
    └────────────────────────────┘

3️⃣  Отрисовка (Render) - если нужно (~60 FPS)
    ↓
    ┌────────────────────────────┐
    │  • requestAnimationFrame   │
    │  • Layout recalculation    │
    │  • Paint/Composite         │
    └────────────────────────────┘

4️⃣  requestIdleCallback (если есть время)

    ↓

    🔄 Повторить цикл
```

### Пример Выполнения

```javascript
console.log("1: Sync");

setTimeout(() => console.log("2: Macro"), 0);

Promise.resolve().then(() => console.log("3: Micro 1"));
Promise.resolve().then(() => console.log("4: Micro 2"));

queueMicrotask(() => console.log("5: Micro 3"));

console.log("6: Sync");
```

**Порядок выполнения:**

```
Call Stack → Выполняется сразу:
  '1: Sync'
  '6: Sync'

Microtask Queue → Весь список:
  '3: Micro 1'
  '4: Micro 2'
  '5: Micro 3'

Macrotask Queue → Следующий tick:
  '2: Macro'
```

---

## ⚙️ Event Loop в Node.js

### Архитектура с libuv

```
┌────────────────────────────────────────────────────┐
│                  Node.js Runtime                    │
├────────────────────────────────────────────────────┤
│  JavaScript (V8 Engine)                             │
│  ┌─────────────┐                                   │
│  │ Call Stack  │                                   │
│  └──────┬──────┘                                   │
│         │                                           │
├─────────┼───────────────────────────────────────────┤
│  libuv  ↓                                          │
│  ┌────────────────────────────────────────┐       │
│  │        Event Loop (6 фаз)               │       │
│  └────────────────────────────────────────┘       │
│         ↓                                          │
│  ┌──────────────────────────────────────┐         │
│  │     Thread Pool (по умолчанию 4)     │         │
│  │  - File I/O                           │         │
│  │  - DNS lookup                         │         │
│  │  - Crypto operations                  │         │
│  └──────────────────────────────────────┘         │
│                                                     │
│  ┌──────────────────────────────────────┐         │
│  │   Kernel (async I/O via epoll/kqueue)│         │
│  │  - TCP/UDP sockets                   │         │
│  │  - Pipes                              │         │
│  └──────────────────────────────────────┘         │
└────────────────────────────────────────────────────┘
```

### 6 Фаз Event Loop в Node.js

```
   ┌───────────────────────────┐
┌─→│        timers             │  setTimeout(), setInterval()
│  └─────────────┬─────────────┘
│                ↓
│  ┌─────────────────────────┐
│  │   pending callbacks     │  I/O callbacks отложенные
│  └─────────────┬───────────┘
│                ↓
│  ┌─────────────────────────┐
│  │      idle, prepare      │  только внутреннее использование
│  └─────────────┬───────────┘
│                ↓
│  ┌─────────────────────────┐
│  │         poll            │◄─── Самая важная фаза!
│  │  - получить I/O события │     • Ждёт новые события
│  │  - выполнить I/O callback│     • Выполняет коллбеки
│  └─────────────┬───────────┘
│                ↓
│  ┌─────────────────────────┐
│  │        check            │  setImmediate() callbacks
│  └─────────────┬───────────┘
│                ↓
│  ┌─────────────────────────┐
│  │    close callbacks      │  socket.on('close', ...)
│  └─────────────┬───────────┘
│                │
│    МЕЖДУ КАЖДОЙ ФАЗОЙ:
│    ✅ nextTick Queue (приоритет!)
│    ✅ Microtask Queue (Promises)
│                │
└────────────────┘
```

### Подробно про Фазы

#### 1. **Timers Phase** ⏰

Выполняются коллбеки `setTimeout()` и `setInterval()`, время которых истекло.

**Важно:** Это не гарантированное время выполнения, а минимальная задержка!

#### 2. **Pending Callbacks Phase** 📋

I/O коллбеки, отложенные с предыдущего цикла (например, ошибки TCP).

#### 3. **Idle, Prepare Phase** 🔧

Используется только внутри Node.js.

#### 4. **Poll Phase** 🎯 (САМАЯ ВАЖНАЯ!)

```
┌──────────────────────────────────────┐
│          POLL PHASE LOGIC            │
└──────────────────────────────────────┘

IF Poll Queue НЕ пуста:
  → Выполнить ВСЕ коллбеки синхронно
  → Пока очередь пуста ИЛИ достигнут лимит

ELSE IF очередь пуста:

  IF есть setImmediate():
    → Перейти к CHECK PHASE

  ELSE IF есть таймеры с истекшим временем:
    → Вернуться к TIMERS PHASE

  ELSE:
    → ⏸️ ЖДАТЬ новых I/O событий
    → (Kernel сообщит о новых событиях)
```

#### 5. **Check Phase** ✅

Выполняются коллбеки `setImmediate()`.

#### 6. **Close Callbacks Phase** 🚪

Выполняются коллбеки закрытия: `socket.on('close', ...)`.

---

## ⚡ Микротаски vs Макротаски

### Визуальное Сравнение

```
┌─────────────────────────────────────────────────────┐
│               ТАБЛИЦА ПРИОРИТЕТОВ                    │
├─────────────────────────────────────────────────────┤
│ Приоритет ▲                                         │
│           │                                         │
│   HIGHEST │  🔴 process.nextTick()    (только Node)│
│           │  ⚡ Microtasks:                         │
│           │     - Promise.then/catch/finally       │
│           │     - queueMicrotask()                 │
│           │     - async/await                      │
│           │     - MutationObserver (браузер)       │
│           │                                         │
│    NORMAL │  📦 Macrotasks:                        │
│           │     - setTimeout() / setInterval()     │
│           │     - setImmediate() (Node.js)         │
│           │     - I/O operations                   │
│           │     - UI events (browser)              │
│           │     - requestAnimationFrame (browser)  │
│           │                                         │
│    LOWEST │  💤 requestIdleCallback (browser)      │
└─────────────────────────────────────────────────────┘
```

### Как Планировать Задачи

#### Микротаски (высокий приоритет)

```javascript
// Способ 1: Promise
Promise.resolve().then(() => {
  console.log("Микротаска через Promise");
});

// Способ 2: queueMicrotask (универсальный)
queueMicrotask(() => {
  console.log("Микротаска через queueMicrotask");
});

// Способ 3: async/await (под капотом Promise)
async function example() {
  await someAsyncOperation();
  console.log("Это микротаска");
}

// Способ 4: process.nextTick (только Node.js - наивысший приоритет!)
process.nextTick(() => {
  console.log("Выполнится ПЕРЕД другими микротасками!");
});
```

#### Макротаски (нормальный приоритет)

```javascript
// Способ 1: setTimeout (минимальная задержка)
setTimeout(() => {
  console.log("Макротаска");
}, 0);

// Способ 2: setImmediate (только Node.js, после I/O)
setImmediate(() => {
  console.log("После Poll phase");
});

// Способ 3: I/O операции
fs.readFile("file.txt", (err, data) => {
  console.log("I/O макротаска");
});

// Способ 4: События (браузер)
button.addEventListener("click", () => {
  console.log("Event макротаска");
});
```

### Детальный Пример

```javascript
console.log("1: Start");

setTimeout(() => console.log("2: setTimeout 1"), 0);

Promise.resolve()
  .then(() => {
    console.log("3: Promise 1");
    return Promise.resolve();
  })
  .then(() => console.log("4: Promise 2"));

queueMicrotask(() => {
  console.log("5: queueMicrotask");
  Promise.resolve().then(() => console.log("6: Nested Promise"));
});

setTimeout(() => console.log("7: setTimeout 2"), 0);

console.log("8: End");
```

**Порядок выполнения:**

```
Синхронный код:
  1: Start
  8: End

Очередь микротасок (все подряд):
  3: Promise 1
  5: queueMicrotask
  4: Promise 2
  6: Nested Promise

Очередь макротасок (по одной):
  2: setTimeout 1

  [проверка микротасок - пусто]

  7: setTimeout 2
```

---

## 🔀 Различия между Браузером и Node.js

### Сравнительная Таблица

| Аспект                         | Браузер                               | Node.js                           |
| ------------------------------ | ------------------------------------- | --------------------------------- |
| **Движок Event Loop**          | Встроен в браузер (Chromium, Firefox) | libuv (C библиотека)              |
| **Фазы**                       | 3 основных этапа                      | 6 детальных фаз                   |
| **Микротаски**                 | После КАЖДОЙ макротаски               | После КАЖДОЙ фазы                 |
| **setTimeout vs setImmediate** | Только setTimeout                     | Оба, порядок зависит от контекста |
| **process.nextTick**           | ❌ Не существует                      | ✅ Наивысший приоритет            |
| **Render Phase**               | ✅ Есть (60 FPS)                      | ❌ Нет UI                         |
| **requestAnimationFrame**      | ✅ Перед отрисовкой                   | ❌ Недоступен                     |
| **I/O операции**               | Web APIs (fetch, XHR)                 | Thread Pool + Kernel              |

### setTimeout vs setImmediate (Node.js)

```javascript
// ⚠️ Порядок НЕ гарантирован в главном модуле!
setTimeout(() => console.log("timeout"), 0);
setImmediate(() => console.log("immediate"));

// Может быть:
// timeout -> immediate
// ИЛИ
// immediate -> timeout

// ✅ Порядок ГАРАНТИРОВАН внутри I/O цикла
const fs = require("fs");

fs.readFile(__filename, () => {
  setTimeout(() => console.log("timeout"), 0);
  setImmediate(() => console.log("immediate"));

  // ВСЕГДА:
  // immediate -> timeout
  // (setImmediate выполнится в check phase,
  //  setTimeout только в следующем цикле)
});
```

### Микротаски между фазами

**Браузер:**

```
Macro Task → ALL Microtasks → Render → Macro Task
```

**Node.js:**

```
Phase 1 → ALL Microtasks → Phase 2 → ALL Microtasks → ...
```

```javascript
// Демонстрация разницы (Node.js)
setImmediate(() => {
  console.log("immediate 1");
  Promise.resolve().then(() => console.log("promise 1"));
});

setImmediate(() => {
  console.log("immediate 2");
  Promise.resolve().then(() => console.log("promise 2"));
});

// Node.js (старые версии до 11):
// immediate 1 → immediate 2 → promise 1 → promise 2

// Node.js 11+ (как в браузере):
// immediate 1 → promise 1 → immediate 2 → promise 2
```

---

## 🎛️ Event Demultiplexer (Демультиплексор Событий)

### Что это такое?

**Event Demultiplexer** - это компонент, который отслеживает множество источников событий (файлы, сетевые соединения, таймеры) и уведомляет, когда они готовы к операциям.

### Аналогия: Диспетчеры в Аэропорту

```
┌────────────────────────────────────────────────┐
│         🛫 АЭРОПОРТ (Операционная Система)     │
├────────────────────────────────────────────────┤
│                                                │
│  ✈️  Рейс 1 (Socket A) - готов к посадке      │
│  ✈️  Рейс 2 (File I/O) - еще в воздухе        │
│  ✈️  Рейс 3 (Socket B) - готов к посадке      │
│  ✈️  Рейс 4 (Timer)    - еще в воздухе        │
│                                                │
│         ↓                                      │
│  👨‍✈️ ДИСПЕТЧЕР (Event Demultiplexer)          │
│     - Следит за всеми рейсами                 │
│     - Сообщает, какие готовы                  │
│         ↓                                      │
│  📢 "Рейсы 1 и 3 готовы!"                     │
│         ↓                                      │
│  🎬 Event Loop                                 │
│     - Обрабатывает готовые события            │
│                                                │
└────────────────────────────────────────────────┘
```

### Реализация в Разных ОС

```
┌──────────────────────────────────────────────┐
│      OS-SPECIFIC IMPLEMENTATIONS             │
├──────────────────────────────────────────────┤
│                                              │
│  🐧 Linux   → epoll                          │
│              - Эффективен для тысяч соединений
│              - O(1) сложность                │
│                                              │
│  🍎 macOS   → kqueue                         │
│              - Универсальный механизм        │
│              - Отслеживает файлы, сокеты и др.
│                                              │
│  🪟 Windows → IOCP (I/O Completion Ports)    │
│              - Проактивный (не реактивный!)  │
│              - Самое быстрое решение         │
│                                              │
│  👉 Node.js использует LIBUV                 │
│     для абстракции над всеми ОС              │
│                                              │
└──────────────────────────────────────────────┘
```

### Как это Работает

```
┌─────────────────────────────────────────────────┐
│         ЖИЗНЕННЫЙ ЦИКЛ I/O ОПЕРАЦИИ             │
└─────────────────────────────────────────────────┘

1️⃣  Инициация операции
    fs.readFile('data.txt', callback)
         ↓
    Регистрируется в Demultiplexer

2️⃣  Ожидание (Non-blocking!)
    ┌─────────────────────────────┐
    │  Event Loop продолжает      │
    │  обрабатывать другие задачи │
    │                              │
    │  Demultiplexer ждет          │
    │  уведомления от ОС           │
    └─────────────────────────────┘

3️⃣  Событие готово
    Kernel: "Данные прочитаны!"
         ↓
    Demultiplexer помечает событие

4️⃣  Event Loop забирает событие
    Callback попадает в очередь
         ↓
    Выполняется в Poll Phase

5️⃣  Callback выполнен
    console.log(data);
```

### Пример: Многопоточность без Потоков

```javascript
// 1000 операций выполняются "параллельно"
// благодаря Demultiplexer!

for (let i = 0; i < 1000; i++) {
  // Каждая операция НЕ блокирует
  fs.readFile(`file${i}.txt`, (err, data) => {
    // Callback вызовется, когда готово
    console.log(`File ${i} loaded`);
  });
}

// Event Loop не блокируется,
// Demultiplexer отслеживает все 1000 операций
// Callbacks выполняются по мере готовности
```

### Reactor Pattern (Паттерн Реактор)

Node.js использует паттерн Reactor:

```
┌────────────────────────────────────────┐
│         REACTOR PATTERN                 │
└────────────────────────────────────────┘

Application (JS)
    │
    ↓ Инициирует операцию

Event Demultiplexer
    │ (регистрирует, ждет)
    ↓ Уведомление готовности

Event Queue
    │ (коллбеки готовых операций)
    ↓

Event Loop
    │ (диспетчеризация)
    ↓

Callback Handlers
    (ваш JS код)
```

---

## 🚨 Event Loop Starvation (Голодание)

### Что это?

**Event Loop Starvation** - ситуация, когда определенные задачи никогда не выполняются, потому что другие задачи постоянно занимают Event Loop.

### Аналогия: Голодный Воробей

```
🌳 Дерево с едой

🕊️ 🕊️ 🕊️ ← Голуби (микротаски)
             Крупные, агрессивные
             Едят и зовут друзей

🐦 ← Воробей (макротаска)
     Ждет своей очереди
     Голодает... 😢
```

### Типы Starvation

#### 1. **Microtask Starvation** (Самый опасный!)

```javascript
// ⚠️ ПЛОХО: Бесконечная цепочка микротасок
function recursiveMicrotask() {
  Promise.resolve().then(() => {
    console.log("Микротаска выполнена");
    recursiveMicrotask(); // Создает новую микротаску!
  });
}

recursiveMicrotask();

setTimeout(() => {
  // ❌ Этот код НИКОГДА не выполнится!
  // Макротаски вечно ждут
  console.log("Я застрял навечно...");
}, 0);

// В браузере: страница зависнет, UI не обновится
// В Node.js: другие фазы никогда не наступят
```

**Визуализация:**

```
Event Loop пытается работать:

Макротаска → Микротаска 1 → Микротаска 2 → Микротаска 3 →
             ↑______________|
             Создает новую!

❌ Никогда не доходит до следующей макротаски!
```

#### 2. **I/O Starvation**

```javascript
// ⚠️ Тяжелые вычисления блокируют I/O
function heavyComputation() {
  const start = Date.now();
  while (Date.now() - start < 5000) {
    // 5 секунд блокировки!
  }
  console.log("Вычисления завершены");
}

// I/O операции будут ждать
fs.readFile("important.txt", (err, data) => {
  console.log("Файл прочитан"); // Задержится на 5+ секунд
});

heavyComputation();
```

#### 3. **Render Starvation** (Только браузер)

```javascript
// Пользователь кликает кнопку
button.addEventListener("click", () => {
  // Создаем 1000 микротасок
  for (let i = 0; i < 1000; i++) {
    Promise.resolve().then(() => {
      // Какие-то вычисления
      document.body.style.opacity = Math.random();
    });
  }

  // ❌ Браузер не может отрисовать изменения,
  // пока не закончатся ВСЕ микротаски
  // UI "замерзает"
});
```

### Как Избежать Starvation

#### ✅ Решение 1: Ограничение Рекурсии

```javascript
// ПЛОХО
function processItems(items) {
  Promise.resolve().then(() => {
    if (items.length > 0) {
      processItem(items.shift());
      processItems(items); // Бесконечные микротаски
    }
  });
}

// ХОРОШО: Используем макротаски
function processItems(items) {
  if (items.length > 0) {
    processItem(items.shift());

    // Даем Event Loop передохнуть
    setTimeout(() => processItems(items), 0);
  }
}
```

#### ✅ Решение 2: Батчинг (Группировка)

```javascript
// Обрабатываем по частям
async function processLargeArray(items, batchSize = 100) {
  for (let i = 0; i < items.length; i += batchSize) {
    const batch = items.slice(i, i + batchSize);

    // Обработка батча
    await Promise.all(batch.map((item) => processItem(item)));

    // Освобождаем Event Loop между батчами
    await new Promise((resolve) => setTimeout(resolve, 0));
  }
}
```

#### ✅ Решение 3: Worker Threads / Web Workers

```javascript
// Браузер
const worker = new Worker("heavy-computation.js");
worker.postMessage({ data: largeData });
worker.onmessage = (e) => {
  console.log("Результат:", e.data);
  // Основной поток не блокировался!
};

// Node.js
const { Worker } = require("worker_threads");
const worker = new Worker("./worker.js");
worker.postMessage({ task: "heavy" });
```

#### ✅ Решение 4: requestIdleCallback (Браузер)

```javascript
// Выполняется только когда есть свободное время
requestIdleCallback(
  (deadline) => {
    while (deadline.timeRemaining() > 0 && tasks.length > 0) {
      performTask(tasks.pop());
    }

    if (tasks.length > 0) {
      // Продолжим позже
      requestIdleCallback(callback);
    }
  },
  { timeout: 2000 },
); // Максимум 2 секунды ожидания
```

#### ✅ Решение 5: setImmediate в Node.js

```javascript
// Обработка большого массива без блокировки
function processArray(array, index = 0) {
  const batchSize = 1000;
  const end = Math.min(index + batchSize, array.length);

  for (let i = index; i < end; i++) {
    processItem(array[i]);
  }

  if (end < array.length) {
    // Освобождаем Event Loop
    setImmediate(() => processArray(array, end));
  }
}
```

### Мониторинг Performance

```javascript
// Браузер: следим за кадрами
let lastTime = performance.now();
let fps = 0;

function checkFPS() {
  const currentTime = performance.now();
  fps = 1000 / (currentTime - lastTime);
  lastTime = currentTime;

  if (fps < 30) {
    console.warn("⚠️ Event Loop перегружен! FPS:", fps);
  }

  requestAnimationFrame(checkFPS);
}

// Node.js: следим за задержкой Event Loop
const start = Date.now();
setTimeout(() => {
  const delay = Date.now() - start;
  if (delay > 100) {
    // Ожидали 0ms, получили 100+ms
    console.warn("⚠️ Event Loop lag:", delay, "ms");
  }
}, 0);
```

---

## 📚 Практические Рекомендации

### 1. Выбор Типа Задачи

```javascript
// 🎯 Когда использовать микротаски:
// - Нужно выполнить ДО следующего tick
// - Обновление состояния перед рендером
// - Критически важная логика после async операции

queueMicrotask(() => {
  // Выполнится ДО любых setTimeout
  updateCriticalState();
});

// 🎯 Когда использовать макротаски:
// - Можно отложить выполнение
// - Тяжелые вычисления (чтобы не блокировать)
// - Анимации (requestAnimationFrame)

setTimeout(() => {
  // Даем Event Loop обработать другие события
  heavyComputation();
}, 0);
```

### 2. Избегайте Блокировки

```javascript
// ❌ ПЛОХО
function fibonacci(n) {
  if (n <= 1) return n;
  return fibonacci(n - 1) + fibonacci(n - 2);
}

const result = fibonacci(45); // Блокирует на секунды!

// ✅ ХОРОШО
async function fibonacciAsync(n, memo = {}) {
  if (n <= 1) return n;
  if (memo[n]) return memo[n];

  // Периодически освобождаем Event Loop
  if (n % 10 === 0) {
    await new Promise((resolve) => setImmediate(resolve));
  }

  memo[n] =
    (await fibonacciAsync(n - 1, memo)) + (await fibonacciAsync(n - 2, memo));
  return memo[n];
}
```

### 3. Правильная Обработка Ошибок

```javascript
// Микротаски не ловятся try/catch снаружи
Promise.resolve()
  .then(() => {
    throw new Error("Ошибка в микротаске");
  })
  .catch((err) => {
    // ✅ Обрабатываем здесь
    console.error(err);
  });

// В Node.js: глобальный обработчик
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Promise:", reason);
});
```

### 4. Дебаггинг Event Loop

```javascript
// Chrome DevTools: Performance tab
// Запись → Анализ → Timeline

// Node.js: --trace-warnings
node --trace-warnings app.js

// Визуализация в Node.js
console.log('Active Handles:', process._getActiveHandles().length);
console.log('Active Requests:', process._getActiveRequests().length);
```

---

## 🎓 Финальная Схема: Полная Картина

```
┌─────────────────────────────────────────────────────────────┐
│                  JAVASCRIPT RUNTIME                          │
├─────────────────────────────────────────────────────────────┤
│                                                              │
│  📝 ВАШ КОД (Синхронный)                                    │
│      ↓                                                       │
│  ┌────────────────┐                                         │
│  │   Call Stack   │ ← Выполняется СЕЙЧАС                   │
│  └────────────────┘   (только 1 задача)                    │
│         ↓                                                    │
│     Закончил?                                                │
│         ↓                                                    │
│  ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓  │
│  ┃              🔄 EVENT LOOP CYCLE                     ┃  │
│  ┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫  │
│  ┃                                                       ┃  │
│  ┃  1️⃣  Взять ОДНУ макротаску                           ┃  │
│  ┃      └─ setTimeout/setInterval                       ┃  │
│  ┃      └─ I/O callbacks                                ┃  │
│  ┃      └─ UI events (browser)                          ┃  │
│  ┃                                                       ┃  │
│  ┃  2️⃣  Выполнить ВСЕ микротаски                         ┃  │
│  ┃      └─ process.nextTick (Node - первым!)           ┃  │
│  ┃      └─ Promise.then/catch                           ┃  │
│  ┃      └─ queueMicrotask                               ┃  │
│  ┃                                                       ┃  │
│  ┃  3️⃣  Render (browser) / Next Phase (Node)            ┃  │
│  ┃      └─ requestAnimationFrame                        ┃  │
│  ┃      └─ Layout + Paint                               ┃  │
│  ┃                                                       ┃  │
│  ┃  4️⃣  requestIdleCallback (если есть время)           ┃  │
│  ┃                                                       ┃  │
│  ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛  │
│         ↓                                                    │
│    🔄 Повторить                                             │
│                                                              │
│  ┌────────────────────────────────────────────────────┐    │
│  │      Event Demultiplexer (OS Level)                 │    │
│  │  • Следит за сотнями I/O операций                  │    │
│  │  • Уведомляет, когда готово                         │    │
│  │  • Не блокирует Event Loop                          │    │
│  └────────────────────────────────────────────────────┘    │
│                                                              │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎯 Ключевые Выводы

1. **Event Loop** - это официант, который переносит задачи из очередей в Call Stack

2. **Микротаски** выполняются СРАЗУ после текущей задачи (приоритет!)

3. **Макротаски** выполняются по одной за цикл

4. **Браузер** делает render между циклами (60 FPS)

5. **Node.js** имеет 6 фаз, проверяет микротаски между каждой

6. **Demultiplexer** позволяет следить за тысячами операций без блокировки

7. **Starvation** возникает при бесконечных микротасках - используйте батчинг!

8. **process.nextTick()** в Node.js - самый высокий приоритет (опасен!)

9. Тяжелые вычисления → Worker Threads / Web Workers

10. Всегда освобождайте Event Loop в длительных операциях!

---

## 📖 Дополнительные Ресурсы

- [Event Loop Visualizer](http://latentflip.com/loupe/)
- [Jake Archibald: In The Loop (видео)](https://www.youtube.com/watch?v=cCOL7MC4Pl0)
- [Node.js Event Loop Documentation](https://nodejs.org/en/docs/guides/event-loop-timers-and-nexttick/)
- [HTML Living Standard: Event Loop](https://html.spec.whatwg.org/multipage/webappapis.html#event-loops)

---

_Создано для понимания асинхронности в JavaScript_ 🚀
