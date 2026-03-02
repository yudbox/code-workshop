# 🎨 Clean Code & Architecture Guide

> **Для Senior Frontend позиції - концепції, аналогії, практичні поради**

---

## 🎯 Що таке Clean Code?

### Аналогія: Кухня ресторану Michelin

**Брудна кухня (Bad Code):**

- Інгредієнти всюди
- Немає етикеток
- Один шеф знає де що
- Новий працівник губиться
- Повільне приготування

**Чиста кухня (Clean Code):**

- Кожен інгредієнт на своїй полиці
- Чіткі етикетки
- Будь-який шеф швидко знайде
- Нові працівники швидко адаптуються
- Ефективне приготування

**Головний принцип Clean Code:**

> "Code is read more often than it is written" - Uncle Bob

**Ти пишеш код раз, читаєш 10 разів** → пиши для читабельності!

---

## 📚 Принципи Clean Code

### 1. Meaningful Names - Осмислені назви

**Аналогія:** Етикетки в супермаркеті

**Погано:**

```
x, y, temp, data, info, obj, arr1
```

Як банки без етикеток - треба відкривати щоб зрозуміти

**Добре:**

```
userName, filteredProducts, isAuthenticated
totalPrice, activeUsers, searchQuery
```

Як банки з чіткими етикетками - одразу зрозуміло

---

**Правила naming:**

**Boolean → питання (is, has, can, should)**

```javascript
(isLoading, hasError, canEdit, shouldRetry);
```

**Functions → дії (verbs)**

```javascript
(fetchUsers, calculateTotal, validateEmail);
(filterProducts, transformData, handleClick);
```

**Constants → UPPER_CASE**

```javascript
(MAX_RETRIES, API_BASE_URL, DEFAULT_TIMEOUT);
```

**Classes/Components → PascalCase (noun)**

```javascript
(UserProfile, ProductCard, AuthService);
```

---

### 2. Functions - Функції

**Принцип:** Одна функція = одна відповідальність

**Аналогія:** Працівники на заводі

**Погано - один робітник робить все:**

```javascript
function handleSubmit() {
  // validate
  // format data
  // call API
  // update UI
  // show notification
  // log analytics
  // update cache
  // etc...
}
```

Складний, довгий, важко тестувати, важко зрозуміти

**Добре - кожен робітник має свою роль:**

```javascript
function handleSubmit() {
  if (!validateForm()) return;

  const data = formatFormData();
  await submitToAPI(data);
  updateUI();
  showSuccessNotification();
}
```

Кожна функція робить одну річ, clear flow

---

**Function Rules:**

✅ **Small** - Коротка (10-20 рядків ideal)  
✅ **Single Responsibility** - Одна задача  
✅ **Few Parameters** - Максимум 3 параметри (більше → об'єкт)  
✅ **No Side Effects** - Не змінює зовнішній стан несподівано  
✅ **Descriptive Name** - Назва описує що робить

---

### 3. Comments - Коментарі

**Парадокс:** Хороший код НЕ ПОТРЕБУЄ коментарів!

**Аналогія:** Дорожні знаки

**Погано - коментар пояснює ЩО робить код:**

```typescript
// Get user by id
const u = users.find((x) => x.id === id);
```

Код сам має бути зрозумілим!

**Добре - код сам себе пояснює:**

```typescript
const user = users.find((user) => user.id === userId);
```

---

**Коли коментарі ПОТРІБНІ:**

✅ **Пояснення ЧОМУ (бізнес-логіка):**

```typescript
// Stripe requires amount in cents, not dollars
const amountInCents = price * 100;
```

✅ **Warning (небезпека):**

```typescript
// WARNING: Do not remove - breaks IE11 compatibility
const polyfill = ...;
```

✅ **TODO для майбутніх змін:**

```typescript
// TODO: Replace with GraphQL after migration
const data = await fetchREST("/api/users");
```

✅ **API Documentation (JSDoc):**

```typescript
/**
 * Calculates compound interest
 * @param principal - Initial amount
 * @param rate - Interest rate (0.05 = 5%)
 * @param years - Investment period
 */
```

❌ **НЕ потрібні:**

```typescript
// Set variable to true
isActive = true; // ‼️ Марний коментар
```

---

### 4. DRY - Don't Repeat Yourself

**Аналогія:** Рецепт в кулінарній книзі

**Без DRY:** Кожен раз пишеш повний рецепт борщу  
**З DRY:** Один рецепт борщу, посилаєшся на нього

**Погано - дублювання:**

```typescript
// Page 1
const users = await fetch("/api/users").then((r) => r.json());

// Page 2
const users = await fetch("/api/users").then((r) => r.json());

// Page 3
const users = await fetch("/api/users").then((r) => r.json());
```

**Добре - extracted utility:**

```typescript
// utils/api.ts
async function fetchUsers() {
  const response = await fetch("/api/users");
  return response.json();
}

// Всюди використовуємо fetchUsers()
```

---

**Rule of Three:** Якщо повторюєш 3 рази → extract to function/component

**Balance:** Іноді невелике дублювання краще ніж передчасна абстракція

---

### 5. Error Handling - Обробка помилок

**Аналогія:** Подушки безпеки в авто

**Погано - ігнорування помилок:**

```typescript
try {
  await dangerousOperation();
} catch (e) {
  // Silence - найгірше що можна зробити
}
```

**Добре - інформативна обробка:**

```typescript
try {
  await fetchUserData(userId);
} catch (error) {
  if (error instanceof NetworkError) {
    showOfflineMessage();
  } else if (error instanceof AuthError) {
    redirectToLogin();
  } else {
    logErrorToService(error);
    showGenericError();
  }
}
```

---

**Error Handling Principles:**

✅ **Be Specific** - різні помилки → різна обробка  
✅ **User-Friendly** - не показуй stack trace users  
✅ **Log for Debugging** - зберігай details для девелоперів  
✅ **Fail Gracefully** - app не має crashнути  
✅ **Retry Strategy** - для network errors може retry

---

## 🏗️ SOLID Principles

> **Ти вже маєш детальний документ `solid-principles-frontend.md`! Тут короткий recap.**

### Аналогія: SOLID = Фундамент будинку

**Без SOLID:** Будинок з карткового домику - додаєш поверх → все руйнується  
**З SOLID:** Міцний фундамент - можна додавати поверхи безпечно

---

### Quick Recap

**S - Single Responsibility Principle**

- Клас/функція = одна відповідальність
- Аналогія: один працівник = одна роль

**O - Open/Closed Principle**

- Відкритий для розширення, закритий для модифікації
- Аналогія: додаємо плагіни, не змінюємо ядро

**L - Liskov Substitution Principle**

- Підклас може замінити базовий клас
- Аналогія: спортивне авто замінює звичайне (все ще авто)

**I - Interface Segregation Principle**

- Багато маленьких interfaces > один великий
- Аналогія: меню за категоріями, не одна довга страница

**D - Dependency Inversion Principle**

- Залежить від абстракцій, не від конкретних реалізацій
- Аналогія: розетка (interface), не конкретний пилосос

**💡 Детальніше → дивись `solid-principles-frontend.md`**

---

## 🎭 Design Patterns - Патерни проєктування

### Що таке Pattern?

**Аналогія:** Рецепти для типових задач

**Проблема:** Як зробити каву?  
**Pattern:** Espresso machine (перевірене рішення)

**Design Patterns** = proved solutions для типових проблем в software

---

### Категорії Patterns

**1. Creational** (як створюються об'єкти)  
**2. Structural** (як організовані об'єкти)  
**3. Behavioral** (як об'єкти взаємодіють)

---

### Найважливіші Frontend Patterns

#### 1. **Singleton Pattern** (Creational)

**Що:** Тільки один instance класу

**Аналогія:** Президент країни (тільки один)

**Use Case:**

- Global state manager
- API client
- Logger
- Cache

**Приклад концепція:**

```
APIClient.getInstance() → завжди той самий instance
```

**В React:** Context API часто singleton pattern

---

#### 2. **Factory Pattern** (Creational)

**Що:** Функція створює об'єкти

**Аналогія:** Фабрика авто (ти кажеш модель, вони роблять)

**Use Case:**

- Створення компонентів динамічно
- Створення різних типів notification
- Створення validators

**Приклад концепція:**

```
NotificationFactory.create('success') → SuccessNotification
NotificationFactory.create('error') → ErrorNotification
```

---

#### 3. **Observer Pattern** (Behavioral)

**Що:** Об'єкти підписуються на зміни

**Аналогія:** Підписка на YouTube канал

**Use Case:**

- Event listeners
- State management (Redux, MobX)
- React hooks (useEffect)

**Приклад концепція:**

```
Subject зміною → повідомляє всіх Observers
User змінився → UI updates автоматично
```

**В React:** useState, useEffect - observer pattern!

---

#### 4. **Strategy Pattern** (Behavioral)

**Що:** Різні алгоритми для однієї задачі

**Аналогія:** Доставка (пішки, авто, дрон) - різні способи, одна мета

**Use Case:**

- Sorting (bubble sort, quick sort)
- Payment methods (card, PayPal, crypto)
- Authentication (JWT, OAuth, API Key)

**Приклад концепція:**

```
PaymentProcessor.setStrategy(new CreditCardStrategy());
PaymentProcessor.setStrategy(new PayPalStrategy());
```

---

#### 5. **Module Pattern** (Structural)

**Що:** Encapsulation + private/public

**Аналогія:** Телефон (internal circuit приховані, тільки buttons доступні)

**Use Case:**

- ES6 modules (import/export)
- Hiding implementation details
- API wrappers

**Приклад концепція:**

```
Module exports тільки public API
Internal functions приховані
```

**В React:** Custom hooks - module pattern!

---

#### 6. **Decorator Pattern** (Structural)

**Що:** Додаємо функціональність без зміни оригіналу

**Аналогія:** Піца + топінги (базова піца + сир + гриби)

**Use Case:**

- HOC (Higher-Order Components) в React
- Middleware в Express/Redux
- Function composition

**Приклад концепція:**

```
withAuth(Component) → додає authentication
withLoading(Component) → додає loading state
```

---

#### 7. **Facade Pattern** (Structural)

**Що:** Простий interface для складної системи

**Аналогія:** Пульт від TV (приховує складність electronics)

**Use Case:**

- API wrapper (приховує fetch details)
- Library wrapper (спрощує використання)
- Utility functions

**Приклад концепція:**

```
// Складний API
fetch(url, { headers, method, body, ... })

// Facade
api.get(url)
api.post(url, data)
```

---

### 💡 Patterns у твоєму Task 1

**Custom Hooks** → Module Pattern

- `useDebounce`, `useUserSearch` - encapsulation

**Component Composition** → Decorator Pattern

- `AutoCompleteSearch` uses `UserResultItem`

**Separation of Concerns** → Single Responsibility

- Types окремо, Utils окремо, Components окремо

---

## 👥 Code Review Culture

### Аналогія: Peer Review у науці

**Без review:** Публікуєш статтю без перевірки → помилки в production  
**З review:** Колеги перевіряють → знаходять баги → кращий результат

---

### Навіщо Code Review?

**1. Bug Prevention** 🐛

- Друга пара очей бачить те що ти пропустив
- 60% bugs знаходяться під час review

**2. Knowledge Sharing** 🧠

- Вчишся від інших
- Команда знає весь codebase (not siloed)

**3. Code Quality** ✨

- Стандарти дотримуються
- Best practices розповсюджуються

**4. Team Building** 🤝

- Спілкування між девелоперами
- Колективна відповідальність

---

### Як робити Code Review (Reviewer)

#### 1. **Що перевіряти**

**Функціональність:**

- ✅ Код робить те що має?
- ✅ Edge cases покриті?
- ✅ Error handling є?

**Tests:**

- ✅ Тести є?
- ✅ Тести покривають new code?
- ✅ Tests pass?

**Code Quality:**

- ✅ Readable? (зрозумілі назви)
- ✅ DRY? (немає дублювання)
- ✅ SOLID principles?
- ✅ Performance (no unnecessary re-renders)

**Security:**

- ✅ Input validation?
- ✅ No hardcoded secrets?
- ✅ No XSS vulnerabilities?

**Architecture:**

- ✅ Fits existing patterns?
- ✅ Proper separation of concerns?
- ✅ Not overengineered?

---

#### 2. **Як давати Feedback**

**Constructive, не Destructive:**

❌ **Погано:**
"This code is terrible. Why did you do it like this?"

✅ **Добре:**
"Consider extracting this logic into a separate function for better testability. Example: [code snippet]"

---

**Phrasing:**

✅ "Consider..." (suggestion)  
✅ "What do you think about..." (discussion)  
✅ "Could we..." (collaboration)  
✅ "I like... but maybe..." (positive + suggestion)

❌ "You should..." (command)  
❌ "This is wrong..." (негатив без рішення)

---

**Категорії коментарів:**

🔴 **Blocking** - Must fix before merge

```
🔴 Security issue: User input not sanitized
```

🟡 **Suggestion** - Nice to have

```
🟡 Consider using TypeScript const enum for better performance
```

💡 **Nitpick** - Style/preference (not critical)

```
💡 nitpick: Could rename `data` to `userData` for clarity
```

❓ **Question** - Need clarification

```
❓ Why did we choose approach A over approach B?
```

---

#### 3. **Review Checklist**

**Before starting:**

- [ ] Read PR description (що змінилось і чому?)
- [ ] Checkout branch locally (run it!)
- [ ] Look at tests first (розумію requirements)

**During review:**

- [ ] Functionality works as expected
- [ ] Tests cover changes
- [ ] No obvious bugs
- [ ] Code readable & maintainable
- [ ] Performance considerations
- [ ] Security checked
- [ ] Documentation updated (if needed)

**Feedback:**

- [ ] Specific (не загальні коментарі)
- [ ] Constructive (пропоную рішення)
- [ ] Prioritized (blocking vs nice-to-have)
- [ ] Balanced (mention good parts too!)

---

### Як отримувати Code Review (Author)

#### 1. **Підготовка PR**

**Small PRs:**

- ✅ <400 lines changed (ideal 200-300)
- ✅ One feature/fix per PR
- ❌ Не робиш refactor + new feature в одному PR

**Good PR Description:**

```markdown
## What

Added user authentication with JWT

## Why

Required for secure API access

## How

- Created AuthContext
- Added login/logout functions
- JWT stored in httpOnly cookie

## Testing

- Added unit tests (auth.test.ts)
- Tested manually on dev
- Screenshots attached

## Checklist

- [x] Tests pass
- [x] Lint pass
- [x] Documentation updated
```

---

#### 2. **Self-Review спочатку**

**Перед тим як просити review:**

- [ ] Перечитай свій код (знайдеш 50% issues сам!)
- [ ] Run tests locally
- [ ] Check CI passed
- [ ] Look at diff (немає debug console.log?)
- [ ] Add comments для складних частин

---

#### 3. **Responding to Feedback**

**Attitude:**

- ✅ Сприймай як learning opportunity
- ✅ Не приймай особисто
- ✅ Питай якщо не згоден (discussion!)
- ❌ Не defensive

**Responses:**

```
✅ "Good catch! Fixed in abc123"
✅ "I see your point. How about [alternative]?"
✅ "Didn't think about that case. Added test."
✅ "Created issue #123 for refactor (separate PR)"
```

---

### Code Review Best Practices

**For Team:**

**1. Review promptly** (within 24 hours)

- Blocked developers = wasted time

**2. Small, frequent PRs** > big, rare PRs

- Easier to review 200 lines than 2000

**3. Automate what можна**

- Linting → автоматично (no style debates!)
- Tests → CI/CD runs
- Code formatting → Prettier
- Type checking → TypeScript CI

**4. Review guidelines document**

- Що важливо для команди
- Standards & conventions
- Процес approval

**5. Balance speed vs quality**

- Hotfix → швидкий review (less strict)
- Feature → thorough review

---

### GitLab Merge Request Flow

**Typical Workflow:**

```
1. Create branch (feature/add-auth)
2. Make changes + commit
3. Push to remote
4. Open Merge Request (MR)
5. Fill description, assign reviewer
6. CI/CD pipeline runs (auto)
7. Reviewer reviews
8. Address feedback
9. Reviewer approves
10. Merge to main (delete branch)
```

**MR Settings:**

- Require approval (1-2 reviewers)
- Require CI pass
- Delete source branch after merge
- Squash commits (clean history)

---

## 💡 Питання на співбесіді - Clean Code & Quality

### "Що для тебе Clean Code?"

**Відповідь:**

"Clean Code - це код який легко читати, розуміти і підтримувати:

**Key aspects:**

1. **Readable** - зрозумілі назви (userName, не x)
2. **Simple** - робить одну річ добре (Single Responsibility)
3. **Testable** - легко покрити тестами
4. **DRY** - no duplication (reusable functions)
5. **Well-structured** - proper separation (types, utils, components окремо)

**Practical example з мого Task 1:**

- `useDebounce` - descriptive name, single purpose
- `filterUsersByQuery` - pure function, easy to test
- Types in separate file - organized

**Quote:** 'Code is read 10 times more than written' - оптимізую для читабельності."

---

### "Твій Code Review процес?"

**Відповідь:**

"Structured approach:

**1. Pre-review (2 min):**

- Читаю PR description (розумію context)
- Дивлюся на tests (requirements)

**2. Code review (10-20 min):**

- Functionality ✅
- Tests coverage ✅
- Performance (unnecessary re-renders?)
- Security (input validation?)
- Architecture fit

**3. Feedback:**

- Конструктивний (пропоную alternatives)
- Категоризую: 🔴 blocking, 🟡 suggestion, 💡 nitpick
- Balance - mention good parts too!

**4. Collaboration:**

- Не диктую - обговорюю
- 'Consider X' замість 'You must X'
- Open to discussion

**Example коментар:**
'Consider extracting this logic to `validateUserInput()` for better testability and reuse.Example: [snippet]'

**Goal:** Quality code + team learning, не просто find bugs."

---

### "Как ты принимаешь архитектурные решения?"

**Ответ:**

"Data-driven + прагматичный подход:

**1. Понимаю требования:**

- Текущие потребности
- Будущее масштабирование (следующие 6 месяцев)
- Экспертиза команды

**2. Рассматриваю варианты:**

- Перечисляю 2-3 подхода
- Плюсы/минусы каждого
- Trade-offs (производительность vs простота)

**3. Применяю принципы:**

- SOLID для структуры
- Design patterns где подходят (не overengineer!)
- DRY но не преждевременная абстракция

**4. Вклад команды:**

- RFC (Request For Comments) документ
- Обсуждаю на встрече команды
- Консенсус > личные предпочтения

**5. Документирую решение:**

- ADR (Architecture Decision Record)
- Почему выбрали A, почему НЕ B

**Пример:** Task 1 кеширование

- Вариант 1: Redux (избыточно для задачи)
- Вариант 2: useState (не сохраняет поиски)
- **Выбрал: useRef + Map** (просто, эффективно, достаточно)

**Баланс:** Не overengineer маленькие фичи, но продумывай заранее для ключевой архитектуры."

---

### "Как ты улучшаешь legacy код?"

**Ответ:**

"Постепенный, безопасный подход (Boy Scout Rule):

**1. Не переписывай все** (рискованно!)

- Постепенный рефакторинг
- Новые фичи → новые паттерны
- Старый код → трогай только если нужно

**2. Сначала добавь тесты:**

- Покрой существующее поведение
- Safety net для рефакторинга

**3. Маленькие рефакторинги:**

- Extract функции (большая функция → маленькие функции)
- Rename переменные (x → userId)
- Убери дублирование
- Добавь типы (JS → TypeScript постепенно)

**4. Документируй решения:**

- Почему legacy код написан так
- Какая наша стратегия

**5. Согласование с командой:**

- Рефакторинг guidelines
- Code review стандарты

**Пример:**
Legacy компонент (500 строк, нет тестов):

- Шаг 1: Добавить integration test (поведение не меняется)
- Шаг 2: Extract бизнес-логику → custom hook
- Шаг 3: Добавить unit tests для hook
- Шаг 4: Упростить компонент (теперь только UI)

**Результат:** Безопаснее, тестируемо, поддерживаемо - без риска большой переписи."

---

## ✅ Checklist перед собеседованием

**Clean Code:**

- [ ] Принципы Meaningful names
- [ ] Function best practices (маленькие, single responsibility)
- [ ] Принцип DRY
- [ ] Когда нужны комментарии vs self-documenting код
- [ ] Подходы к Error handling

**SOLID:**

- [ ] Могу объяснить каждый принцип с аналогией
- [ ] Примеры из frontend контекста
- [ ] **Детально в `solid-principles-frontend.md`**

**Design Patterns:**

- [ ] Знаю 5-7 основных patterns (Singleton, Factory, Observer, Strategy, Module, Decorator, Facade)
- [ ] Где patterns используются в React
- [ ] Когда pattern уместен vs overengineering

**Code Review:**

- [ ] Что проверяю (functionality, tests, quality, security)
- [ ] Как даю feedback (constructive, categorized)
- [ ] Как получаю feedback (learning mindset)
- [ ] Best practices (маленькие PR, быстрый review, автоматизация где можно)

**Architecture:**

- [ ] Как принимаю решения (requirements, options, trade-offs, team input)
- [ ] Баланс простоты vs масштабируемости
- [ ] Подход к legacy коду

---

## 🎤 Финальный совет

**Senior позиция = не только coding skills:**

**Ожидают:**

1. **Technical Excellence** - чистый, поддерживаемый код
2. **Architectural Thinking** - видишь bigger picture
3. **Collaboration** - code review, менторинг
4. **Pragmatism** - баланс перфекционизма vs delivery

**На собеседовании покажи:**

- ✅ Понимаешь принципы (не просто знаешь названия)
- ✅ Можешь объяснить через примеры
- ✅ Trade-offs awareness (нет perfect solution)
- ✅ Team player mindset (code review, collaboration)

**Примеры из проектов:**

- Task 1: Clean architecture (separation, reusability, testability)
- SOLID doc: Глубокое понимание принципов
- Code quality focus: TypeScript strict, meaningful names, custom hooks

**Если спрашивают про то что не делал:**
❌ НЕТ: "Не знаю этот pattern"  
✅ ДА: "Не использовал Pattern X конкретно, но понимаю концепцию [explain]. Похоже на Y что я использовал."

---

**Good luck! 🎨 Quality code = professional pride!**

---

## 📝 ШПАРГАЛКА: Clean Code & Architecture

**SOLID Principles:**

- **S**RP: Один компонент = одна відповідальність
- **O**CP: Відкритий для розширення, закритий для змін (composition > modification)
- **L**SP: Subcomponents повинні працювати як base component
- **I**SP: Маленькі focused interfaces (props)
- **D**IP: Залежність від abstractions (інтерфейсів), не implementations

**Clean Code Rules:**

- Meaningful names (не a, temp, data1)
- Функції < 20 рядків, одна задача
- Avoid magic numbers (використовуй constants)
- Early returns (guard clauses)
- DRY: Don't Repeat Yourself
- Comments для WHY, не WHAT

**Architecture Patterns:**

- Feature-Sliced Design: features/users/ui/api/model
- Atomic Design: atoms → molecules → organisms → templates → pages
- Layered: presentation → business → data

**Design Patterns:**

- Factory: створення об'єктів
- Strategy: замінні алгоритми
- Observer: subscriptions (useState, Context)
- Facade: simple interface для complex system

**Code Review:** Readability > Cleverness
