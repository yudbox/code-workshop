# 🧪 Shift-Left Testing Strategy Guide

> **Для Senior Frontend позиції - концепції, аналогії, практичні поради**

---

## 🎯 Що таке Shift-Left Testing?

### Аналогія: Будівництво дому

**Традиційний підхід (тестування в кінці):**

- Будуємо весь дім
- Потім викликаємо інспектора
- Виявляємо тріщини у фундаменті
- **Треба розбирати стіни** = дорого і довго

**Shift-Left (тестування з початку):**

- Перевіряємо фундамент → перед стінами
- Перевіряємо електрику → перед штукатуркою
- Перевіряємо дах → перед оздобленням
- **Виправляємо відразу** = дешево і швидко

### Головна ідея

**"Зсув вліво"** = тестування починається **раніше** в циклі розробки (SDLC йде зліва направо на діаграмах).

Замість: `Code → Build → Test → Deploy`  
Робимо: `Test Ideas → Code + Tests → Build → Test Again → Deploy`

**Результат:** Баги виявляються на етапі коду, а не на production.

---

## 🔺 Test Pyramid - Фундаментальна концепція

```
         /\
        /E2E\      ← Мало (5-10%) - повільні, крихкі, дорогі
       /------\
      /  Integ \   ← Середньо (20-30%) - API, БД, сервіси
     /----------\
    /    Unit    \  ← Багато (60-70%) - швидкі, стабільні, дешеві
   /--------------\
```

### Аналогія: Охорона будинку

**Unit тести** = замки на дверях

- Багато замків (fast, cheap)
- Кожен захищає конкретну точку входу
- Перевіряються щосекунди

**Integration тести** = камери спостереження

- Декілька камер (medium speed, medium cost)
- Дивляться на взаємодію кімнат
- Перевіряються кожні хвилини

**E2E тести** = охоронці на патрулі

- 1-2 охоронці (slow, expensive)
- Перевіряють увесь периметр
- Патрулюють раз на годину

---

## 📊 Види тестів - детально

### 1️⃣ **Unit Tests** - Тестування маленьких блоків

**Що тестуємо:**

- Функції (utilities)
- Custom hooks
- Компоненти в ізоляції
- Бізнес-логіка

**Аналогія:** Перевірка кожної цеглини перед будівництвом

**Характеристики:**

- ⚡ Дуже швидкі (мілісекунди)
- 🎯 Тестують 1 річ
- 🔒 Ізольовані (без API, без БД)
- 📈 Їх БАГАТО (сотні)

**Інструменти:** Jest, Vitest

**Приклад з реального життя:**

```
✅ Функція filterUsersByQuery правильно фільтрує?
✅ useDebounce затримує виклик на 300мс?
✅ getHighlightedParts правильно розбиває текст?
```

**На співбесіді можуть запитати:**

- "Коли НЕ треба писати unit тест?" → Для тривіального коду (getters/setters)
- "Що робити з залежностями?" → Mock (підробка)

---

### 2️⃣ **Integration Tests** - Тестування взаємодії

**Що тестуємо:**

- API endpoint з БД
- Компонент + custom hook
- Форма + валідація + submit
- Декілька модулів разом

**Аналогія:** Перевірка що двері відчиняються ключем (2 частини працюють разом)

**Характеристики:**

- 🐢 Повільніші (секунди)
- 🔗 Тестують зв'язки між частинами
- 🗄️ Можуть використовувати mock БД
- 📊 Їх СЕРЕДНЬО (десятки)

**Інструменти:** Jest + Testing Library, Supertest (для API)

**Приклад з реального життя:**

```
✅ AutoCompleteSearch + useUserSearch → API викликається після debounce?
✅ API /users → повертає правильний формат з БД?
✅ Форма submit → валідація → API → успіх?
```

**На співбесіді можуть запитати:**

- "Різниця між unit і integration?" → Unit = 1 блок ізольовано, Integration = блоки разом
- "Як тестувати БД?" → Test database або mock

---

### 3️⃣ **E2E Tests** - Тестування як реальний користувач

**Що тестуємо:**

- Повний user flow від початку до кінця
- Реальний браузер
- Реальний backend (або staging)
- Критичні сценарії

**Аналогія:** Запрошуємо людину пожити в будинку тиждень - чи все працює?

**Характеристики:**

- 🐌 Найповільніші (хвилини)
- 🌐 Тестують в реальному браузері
- 💸 Найдорожчі (інфраструктура)
- 🎯 Їх МАЛО (5-20 critical paths)

**Інструменти:** Playwright, Cypress

**Приклад з реального життя:**

```
✅ Користувач заходить → вводить "john" → бачить результати → клік → переходить на профіль
✅ Логін → додати товар в кошик → оплата → підтвердження замовлення
```

**На співбесіді можуть запитати:**

- "Playwright vs Cypress?" → Playwright швидший, multi-browser, parallel tests
- "Чому E2E tests крихкі?" → Залежать від всього: network, БД, браузер, timing

---

## 🔄 TDD (Test-Driven Development)

### Аналогія: Готування за рецептом

**Без TDD:** Готуємо "на око" → пробуємо → досолюємо → пробуємо → досипаємо цукру...

**З TDD:** Читаємо рецепт → готуємо ПО РЕЦЕПТУ → отримуємо правильний результат з першого разу

### Red-Green-Refactor цикл

```
1. 🔴 RED: Пишемо тест (він падає - feature ще немає)
2. 🟢 GREEN: Пишемо мінімальний код (тест проходить)
3. 🔵 REFACTOR: Покращуємо код (тести захищають)
```

### Приклад з реального життя

**Задача:** Написати useDebounce hook

**TDD підхід:**

**Крок 1: Пишемо тест (RED)**

```typescript
test("should debounce value", () => {
  const { result, rerender } = renderHook(
    ({ value }) => useDebounce(value, 300),
    { initialProps: { value: "a" } },
  );

  expect(result.current).toBe("a"); // fail - hook не існує
});
```

**Крок 2: Пишемо код (GREEN)**

```typescript
const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  //... implementation
  return debouncedValue;
};
```

**Крок 3: Рефакторимо (REFACTOR)**

```typescript
// Додаємо TypeScript, cleanup, оптимізацію
// Тести захищають - якщо щось зламається, ми одразу дізнаємось
```

### Переваги TDD

✅ Менше багів  
✅ Краща архітектура (testable code = clean code)  
✅ Впевненість при рефакторингу  
✅ Документація (тести показують як використовувати)

### Коли НЕ використовувати TDD?

❌ Прототипи (ще не знаємо що робити)  
❌ R&D (експерименти)  
❌ UI експерименти (дизайн часто міняється)

✅ Використовуємо для: бізнес-логіки, API, критичних features

---

## 📈 Test Coverage - Покриття тестами

### Аналогія: Страховка автомобіля

**0% coverage** = без страховки → аварія = катастрофа  
**50% coverage** = часткова страховка → деякі аварії покриті  
**100% coverage** = повна страховка → але не гарантує що ви не розіб'єте авто

### Метрики Coverage

**Line Coverage:** Скільки рядків коду виконались під час тестів  
**Branch Coverage:** Скільки if/else гілок перевірили  
**Function Coverage:** Скільки функцій викликали  
**Statement Coverage:** Скільки виразів виконали

### Практичні поради

**Стандарти в індустрії:**

- 🟢 **80%+** для core business logic = хороший показник
- 🟡 **60-80%** для utility code = прийнятно
- 🔴 **<60%** = недостатньо

**Важливо:** 100% coverage ≠ 100% якість

**Приклад:**

```typescript
function divide(a, b) {
  return a / b; // 100% line coverage
}

// Але тест не перевірив division by zero!
test("divides numbers", () => {
  expect(divide(10, 2)).toBe(5); // ✅ Pass
});

// Треба додати:
test("handles division by zero", () => {
  expect(() => divide(10, 0)).toThrow(); // Reveal bug!
});
```

### На співбесіді

**Питання:** "Яка coverage має бути?"

**Правильна відповідь:**  
"80%+ для критичної логіки, але важливіше **ЯКІСТЬ** тестів, ніж кількість. Краще 70% coverage з хорошими тестами, ніж 95% з поганими."

---

## 🎭 Mocking - Підробка залежностей

### Аналогія: Тренування актора

**Без mock:** Актор тренує поцілунок → треба справжня партнерка → складно, незручно  
**З mock:** Актор тренує на ляльці/уявній партнерці → просто, швидко, можна повторювати

### Навіщо потрібен Mocking?

**Проблема:** Unit test має бути **ізольованим**, але код має **залежності**:

- API calls
- Database
- External services (Stripe, SendGrid)
- Browser APIs (localStorage, fetch)
- File system

**Рішення:** Замінюємо справжні залежності на **підробки (mocks)**

### Види Mocks

**1. Mock** - підробка з перевіркою викликів

```typescript
const mockFn = jest.fn();
mockFn("hello");
expect(mockFn).toHaveBeenCalledWith("hello"); // перевіряємо що викликали
```

**2. Stub** - підробка з заданою відповіддю

```typescript
const stub = jest.fn().mockReturnValue("fake data");
expect(stub()).toBe("fake data"); // завжди повертає підробку
```

**3. Spy** - "прослушка" на справжню функцію

```typescript
const spy = jest.spyOn(object, "method");
object.method(); // викликає справжню функцію
expect(spy).toHaveBeenCalled(); // але ми знаємо що її викликали
```

### Практичні приклади

**Приклад 1: Mock API call**

```typescript
// Замість справжнього fetch (який повільний і потребує network)
global.fetch = jest.fn().mockResolvedValue({
  json: async () => [{ id: 1, name: "John" }],
});

// Тепер тест швидкий і не залежить від мережі
```

**Приклад 2: Mock localStorage**

```typescript
// Замість справжнього localStorage (якого немає в Node.js)
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  clear: jest.fn(),
};
global.localStorage = localStorageMock;
```

### Коли НЕ використовувати Mock?

❌ **Integration tests** - там тестуємо справжню взаємодію  
❌ **E2E tests** - там все має бути реальне  
❌ **Тривіальний код** - mockати 1+1=2 не має сенсу

✅ Використовуємо в **Unit tests** для ізоляції

### На співбесіді

**Питання:** "Різниця між mock і stub?"

**Відповідь:**  
"Stub повертає задані дані. Mock додатково перевіряє ЯК його викликали (скільки разів, з якими параметрами). Stub = для даних, Mock = для поведінки."

---

## 🎯 Shift-Left на практиці - Workflow

### Традиційний workflow (⚠️ повільно)

```
1. Менеджер описав feature
2. Розробник написав код (2 дні)
3. QA знайшов баги (1 день)
4. Розробник виправив (1 день)
5. QA перевірив знову (0.5 дня)
→ Всього: 4.5 дні
```

### Shift-Left workflow (✅ швидко)

```
1. Менеджер описав feature
2. Розробник написав тести (TDD approach)
3. Розробник написав код (тести проходять)
4. CI/CD автоматично запустив всі тести
5. QA робить exploratory testing (edge cases)
→ Всього: 2 дні, баги знайдені рано
```

### Practical Checklist

**Перед тим як писати код:**

- [ ] Зрозумів вимоги?
- [ ] Які edge cases?
- [ ] Які тести потрібні?

**Під час написання коду:**

- [ ] Пишу тести паралельно з кодом (або до коду - TDD)
- [ ] Запускаю тести локально (watch mode)
- [ ] Перевіряю coverage

**Перед commit:**

- [ ] Всі тести проходять
- [ ] Coverage не впав
- [ ] Lint/format пройшов
- [ ] Code review готову

**В CI/CD:**

- [ ] Unit tests
- [ ] Integration tests
- [ ] E2E tests (critical paths)
- [ ] Build успішний

---

## �️ Testing Tools - Ключові інструменти

### **Playwright** - E2E Testing (⭐ Пріоритет!)

**Що це:** Сучасний фреймворк для E2E тестування від Microsoft

**Ключові особливості:**

- ✅ Multi-browser (Chrome, Firefox, Safari, WebKit, Edge)
- ✅ Auto-wait - чекає поки елементи стануть доступними
- ✅ Parallel execution - тести запускаються паралельно
- ✅ Network interception - можна mockати API
- ✅ Trace viewer - покрокова відладка тестів
- ✅ Швидший за Cypress

**Коли використовувати:**

- Critical user journeys (login → add to cart → checkout)
- Cross-browser testing
- Mobile emulation
- Network scenarios (offline, slow connection)

**Аналогія:** Робот який використовує твій сайт як реальний користувач

**На співбесіді важливо:**

- Розуміти locators (getByRole, getByText, getByLabel)
- Знати про fixtures для setup/teardown
- Auto-waiting vs manual waiting

---

### **Jest** - Unit Testing

**Що це:** Найпопулярніший JavaScript testing framework від Meta (Facebook)

**Ключові особливості:**

- ✅ Zero config - працює out of the box
- ✅ Snapshot testing - перевіряє що output не змінився
- ✅ Mocking - вбудований mock функціонал
- ✅ Watch mode - автоматично запускає тести при змінах
- ✅ Code coverage - показує які рядки не покриті тестами
- ✅ Fast - паралельне виконання

**Коли використовувати:**

- Pure functions (utilities)
- Business logic
- Custom hooks (з @testing-library/react-hooks)
- API functions (без реального API)

**Аналогія:** Лабораторія де перевіряєш кожен інгредієнт окремо

**На співбесіді важливо:**

- Matchers (expect, toBe, toEqual, toHaveBeenCalled)
- Mocking (jest.fn(), jest.mock(), jest.spyOn())
- Async testing (async/await, resolves/rejects)
- Setup/Teardown (beforeEach, afterEach, beforeAll, afterAll)

---

### **React Testing Library** - Component Testing

**Що це:** Бібліотека для тестування React компонентів "очима користувача"

**Філософія:**

> "The more your tests resemble the way your software is used, the more confidence they can give you"

**Ключові особливості:**

- ✅ User-centric - шукаєш елементи як користувач (by role, by text, by label)
- ✅ No implementation details - не тестуєш state/props безпосередньо
- ✅ Accessibility focus - змушує писати доступні компоненти
- ✅ Async utilities (waitFor, findBy) - для асинхронних операцій
- ✅ UserEvent - симулює реальні user interactions

**Коли використовувати:**

- React components
- User interactions (clicks, typing, form submissions)
- Conditional rendering
- Integration tests (component + hooks + context)

**Аналогія:** Перевіряєш чи кнопка натискається і чи з'являється результат

**На співбесіді важливо:**

- Query пріоритет: getByRole > getByLabelText > getByText > getByTestId
- Різниця: getBy (instant), queryBy (null if not found), findBy (async wait)
- userEvent vs fireEvent (userEvent кращий - більш реалістичний)
- screen vs destructure (screen.getByRole краще)

---

### **Cypress vs Playwright vs WebDriver**

#### **Cypress**

**Переваги:**

- ✅ Легкий для початківців
- ✅ Time-travel debugging (бачиш кожен крок)
- ✅ Real-time reloading
- ✅ Automatic waiting (як Playwright)
- ✅ Гарний UI для відладки

**Недоліки:**

- ❌ Тільки Chromium-based browsers (Chrome, Edge, Electron)
- ❌ Не може тестувати декілька tabs одночасно
- ❌ Повільніше ніж Playwright
- ❌ Складніше з iframe

**Коли обирати:** Якщо команда новачки в E2E, потрібен простий setup

---

#### **Playwright** (⭐ Рекомендований)

**Переваги:**

- ✅ Multi-browser (Chrome, Firefox, Safari - справжній Safari!)
- ✅ Швидший за Cypress
- ✅ Паралельні тести
- ✅ Multiple tabs/contexts
- ✅ Network interception легший
- ✅ Mobile emulation краща
- ✅ API testing вбудований

**Недоліки:**

- ❌ Трохи складніше для початківців
- ❌ UI для debugging не такий гарний як у Cypress

**Коли обирати:** Якщо потрібна швидкість, cross-browser, масштабованість

---

#### **WebDriver (Selenium)**

**Що це:** Старіша технологія для браузерної автоматизації (2004 рік)

**Статус:** Поступово замінюється Playwright/Cypress

**Переваги:**

- ✅ Підтримка ВСІХ браузерів
- ✅ Багато мов (Java, Python, C#, JavaScript)
- ✅ Великий ecosystem
- ✅ Старі проєкти вже використовують

**Недоліки:**

- ❌ Складний setup
- ❌ Немає auto-waiting (треба писати explicit waits)
- ❌ Flaky tests (нестабільні)
- ❌ Повільний
- ❌ Багато boilerplate коду

**Коли згадувати:** "Знайомий з Selenium/WebDriver, але для нових проєктів обираю Playwright через кращий DX і стабільність"

---

### 📊 Порівняльна таблиця

| Feature         | Playwright                    | Cypress         | WebDriver        |
| --------------- | ----------------------------- | --------------- | ---------------- |
| **Браузери**    | Chrome, Firefox, Safari, Edge | Chrome, Edge    | Всі              |
| **Швидкість**   | ⚡⚡⚡ Дуже швидко            | ⚡⚡ Середньо   | ⚡ Повільно      |
| **Auto-wait**   | ✅ Так                        | ✅ Так          | ❌ Ні            |
| **Parallel**    | ✅ Так                        | ⚡ Частково     | ⚡ Manual setup  |
| **Складність**  | Medium                        | Easy            | Hard             |
| **API Testing** | ✅ Вбудований                 | ⚠️ Плагін       | ❌ Окремо        |
| **Multi-tab**   | ✅ Так                        | ❌ Ні           | ✅ Так           |
| **Mobile**      | ✅ Емуляція                   | ⚠️ Viewport     | ⚠️ Manual        |
| **Debug**       | Trace viewer                  | Time-travel UI  | Browser DevTools |
| **Рік**         | 2020 (новий)                  | 2015 (сучасний) | 2004 (старий)    |

---

### 🎯 Що обрати для проєкту?

**Для Senior позиції очікують:**

✅ **Unit Tests:** Jest (швидкі, багато)  
✅ **Component Tests:** React Testing Library (user-centric)  
✅ **E2E Tests:** Playwright (швидкий, надійний, cross-browser)  
⚡ **Знання:** Розуміти Cypress і WebDriver для контексту

**Аргументація на співбесіді:**

"Я б обрав **Playwright** для E2E, тому що:

1. Multi-browser support (Safari важливий для 20%+ користувачів)
2. Швидший execution = швидший feedback в CI/CD
3. Паралельні тести = швидше знайдемо баги
4. API testing вбудований = можна тестувати backend теж
5. Активна підтримка Microsoft + growing community

Для unit використовую **Jest** (industry standard), для компонентів **React Testing Library** (accessibility focus)."

---

### 💡 Shift-Left з інструментами

**Practical workflow:**

```
1. Write feature spec → Думаю які тести потрібні
2. Write unit tests (Jest) → Pure functions, logic
3. Write component tests (RTL) → User interactions
4. Write E2E test (Playwright) → Critical path
5. Implement feature → Тести вже є!
6. Run all tests locally → Fast feedback
7. CI/CD runs tests → Автоматична перевірка
8. Deploy → Впевненість що все працює
```

**Key principle:** Тести пишуться ДО/ПІД ЧАС написання коду, не після!

---

## �💡 Підготовка до співбесіди - Top питання

### Питання 1: "Поясни Test Pyramid"

**Відповідь:**
"Піраміда тестів показує пропорцію різних типів тестів. Основа - багато unit tests (швидкі, дешеві, стабільні). Середина - менше integration tests. Вершина - мало E2E tests (повільні, дорогі, крихкі). Аналогія: будинок - потрібен міцний фундамент (unit), стіни (integration), дах (E2E)."

---

### Питання 2: "Як би ти організував testing strategy для нового проєкту?"

**Відповідь структурована:**

**1. Foundation (Місяць 1)**

- Setup: Jest + Testing Library + Playwright
- CI/CD: тести запускаються на кожен PR
- Coverage baseline: мінімум 60%

**2. Standards (Місяць 2)**

- Unit tests для всієї бізнес-логіки
- Component tests для UI components
- Pre-commit hooks (lint, format, tests)

**3. Automation (Місяць 3)**

- E2E tests для critical paths
- Visual regression tests
- Performance tests в CI

**4. Culture (Ongoing)**

- TDD для нових features
- Code review з фокусом на tests
- Retro: обговорюємо баги і як їх запобігти

---

### Питання 3: "TDD - переваги і недоліки?"

**Переваги:**
✅ Менше багів (тести пишуться до коду)  
✅ Краща архітектура (testable code = clean code)  
✅ Впевненість при рефакторингу  
✅ Tests як документація

**Недоліки:**
❌ Повільніше на початку (пишеш більше коду)  
❌ Не підходить для R&D (коли не знаєш що робити)  
❌ Важко для UI (дизайн часто міняється)

**Коли використовую:**

- Business logic (обов'язково)
- API endpoints (обов'язково)
- Utility functions (обов'язково)
- Складні algorithms (обов'язково)

---

### Питання 4: "100% test coverage - це гарно?"

**НЕПРАВИЛЬНА відповідь:** "Так, чим більше тим краще!"

**ПРАВИЛЬНА відповідь:**  
"Не завжди. 100% coverage може означати багато погано написаних тестів. Краще 80% coverage з якісними тестами, які перевіряють edge cases, ніж 100% з тестами які просто 'викликають функції'. Coverage - це метрика, але не ціль. Ціль - знайти баги до production."

---

### Питання 5: "Коли використовувати mock, а коли реальні дані?"

**Mock використовую в:**

- Unit tests (ізоляція)
- Повільні операції (API, DB)
- External services (Stripe, SendGrid)
- Невідтворювані сценарії (network error)

**Реальні дані в:**

- Integration tests (тестуємо зв'язки)
- E2E tests (тестуємо все)
- Performance tests (треба реальна швидкість)

**Правило:** Mock нижній рівень, тестуй вищий рівень з реальними даними де можливо.

---

### 🎯 Питання про Testing Tools

#### "Чому Playwright замість Cypress?"

**Відповідь:**  
"Playwright має кілька переваг для проєкту масштабу enterprise:

1. **Multi-browser** - Safari важливий (20%+ користувачів на Apple)
2. **Швидкість** - паралельні тести = швидший CI/CD feedback
3. **Стабільність** - менше flaky tests через кращий auto-wait
4. **API testing** - один інструмент для UI + API тестів
5. **Mobile emulation** - краще підтримує responsive testing

Cypress хороший для smaller teams, але Playwright масштабується краще."

---

#### "Різниця між getBy, queryBy, findBy в Testing Library?"

**Відповідь:**

- **getBy** - шукає негайно, throw error якщо не знайшов (для існуючих елементів)
- **queryBy** - шукає негайно, повертає null (для перевірки відсутності)
- **findBy** - async, чекає до 1 сек (для елементів що з'являться)

Приклад:

- `getByRole('button')` - кнопка вже є
- `queryByText('Error')` - перевіряю що помилки немає
- `findByText('Loading')` - чекаю поки з'явиться після API call

---

#### "Як би ти зробив тест стабільним (не flaky)?"

**Відповідь:**  
"Flaky tests = тести що іноді падають без причини. Рішення:

1. **Використовуй auto-wait** (Playwright/Cypress роблять це)
2. **Не використовуй фіксовані timeouts** (sleep 1000ms) - використовуй waitFor
3. **Mock нестабільні залежності** (random numbers, Date.now(), external APIs)
4. **Test data isolation** - кожен тест створює свої дані, не залежить від інших
5. **Паралельні тести** - тести не мають side effects один на одного
6. **Retry only E2E** - unit/component retry не потрібен, E2E можна 2-3 спроби

Головне: стабільність > покриття. Краще 20 стабільних E2E, ніж 100 flaky."

---

#### "Як тестувати async код?"

**Відповідь в залежності від інструменту:**

**Jest:**

- `async/await` pattern
- `expect(promise).resolves.toBe(value)`
- `expect(promise).rejects.toThrow()`

**React Testing Library:**

- `waitFor(() => expect(...))`
- `findBy` queries (async built-in)
- `userEvent` для реалістичних interactions

**Playwright:**

- Все async за замовчуванням
- Auto-wait вбудований
- `await page.waitForResponse()`

Ключ: **не використовувати setTimeout** - це робить тести нестабільними!

---

## 🚀 Твої сильні сторони (для співбесіди)

**З твого Task 1 (Autocomplete):**

✅ **Testable Architecture**

- Custom hooks (useDebounce, useUserSearch) - легко тестувати окремо
- Utility functions (filterUsersByQuery, getHighlightedParts) - pure functions
- Типізація - TypeScript catching bugs на етапі компіляції

✅ **Performance Optimization**

- Debounce - не спамимо API
- Caching - Map для збереження результатів
- useMemo - уникаємо зайвих рендерів

✅ **Accessibility**

- ARIA attributes - screen readers
- Keyboard navigation - accessibility test case

**Як це презентувати:**

"У Task 1 я застосував shift-left принципи:

1. TypeScript - перша лінія захисту (compile-time errors)
2. Архітектура - pure functions та custom hooks легко тестувати
3. Performance - debounce і caching можна покрити unit tests
4. Accessibility - можна додати E2E тест для keyboard navigation"

---

## 📚 Ресурси для підготовки

**Playwright (2 години):**

- Docs: playwright.dev/docs/intro
- Focus: page.goto, page.click, expect(page).toHaveText

**Jest + Testing Library (1-2 години):**

- testing-library.com/docs/react-testing-library/intro
- Focus: render, screen, userEvent, waitFor

**Test Pyramid:**

- martinfowler.com/articles/practical-test-pyramid.html

**TDD:**

- YouTube: "TDD crash course" (20 хв)

---

## ✅ Checklist перед співбесідою

**Concepts:**

- [ ] Можу пояснити Test Pyramid
- [ ] Розумію Shift-Left концепцію
- [ ] Знаю різницю Unit vs Integration vs E2E
- [ ] Можу пояснити TDD Red-Green-Refactor
- [ ] Розумію коли використовувати Mocking

**Tools:**

- [ ] **Playwright:** знаю locators (getByRole, getByText), auto-wait, parallel tests
- [ ] **Jest:** matchers (expect, toBe), mocking (jest.fn, jest.mock), async tests
- [ ] **React Testing Library:** query пріоритет, userEvent, waitFor, screen API
- [ ] **Різниця:** Playwright vs Cypress vs WebDriver (таблиця переваг/недоліків)
- [ ] Можу аргументувати вибір інструменту для проєкту

**Communication:**

- [ ] Можу пояснити через аналогії
- [ ] Готовий визнати що не знаю vs "придумати"
- [ ] Можу показати приклади зі свого коду

---

## 🎤 Фінальна порада

**На співбесіді шукають не того хто знає ВСЕ, а того хто:**

1. **Думає про якість з першого дня** (shift-left mindset)
2. **Пише тести як частину розробки**, не після
3. **Розуміє trade-offs** (коли писати тести, коли ні)
4. **Constantly learns** (нові tools, practices)

**Якщо не знаєш щось:**

❌ НЕ кажи: "Не знаю"  
✅ КАЖИ: "Не працював з X безпосередньо, але маю досвід з Y [аналог]. Розумію концепції і швидко вчуся."

---

**Good luck! 💪 Питання - пиши!**
