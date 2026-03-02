# ⚡ Next.js Full-Stack Guide

> **Для Senior Frontend позиції - концепції, аналогії, практичні поради**

---

## 🎯 Next.js - Що це?

**Аналогія:** Якщо React - це двигун автомобіля, то Next.js - це повний автомобіль з автопілотом.

**React:** Бібліотека для UI (ти сам вирішуєш routing, SSR, optimization)  
**Next.js:** Фреймворк з усім "з коробки" (routing, SSR, optimization, backend)

**Версія 13+:** App Router - революційна зміна в архітектурі  
**Твоя версія:** 16.1.6 (latest!) - це добре для співбесіди ✅

---

## 📂 App Router vs Pages Router

### Аналогія: Старий vs Новий iPhone

**Pages Router** = iPhone 8 (2018)

- Працює добре
- Всі знають як використовувати
- Обмеження в новітніх features

**App Router** = iPhone 15 (2024)

- Нові можливості (Server Components!)
- Краща performance
- Навчальна крива для перехідників

---

### Pages Router (Old approach - до Next.js 13)

**Структура:**

```
pages/
  index.js → /
  about.js → /about
  users/
    [id].js → /users/123
```

**Характеристики:**

- ✅ Простіше для початківців
- ✅ Весь lifecycle зрозумілий (getServerSideProps, getStaticProps)
- ❌ Все Client Components за замовчуванням
- ❌ Важко оптимізувати bundle size
- ❌ Складно робити layouts
- ❌ Waterfall problem (data fetching послідовний)

**Аналогія:** Ресторан з офіціантом - офіціант бігає між кухнею і столом (повільно)

---

### App Router (New approach - Next.js 13+)

**Структура:**

```
app/
  page.js → /
  about/
    page.js → /about
  users/
    [id]/
      page.js → /users/123
  layout.js → спільний layout для всіх
```

**Характеристики:**

- ✅ Server Components за замовчуванням (менший bundle!)
- ✅ Layouts вбудовані (не треба обгортати кожну сторінку)
- ✅ Паралельний data fetching
- ✅ Streaming SSR (показуємо контент частинами)
- ✅ Colocation (компоненти поряд з pages)
- ❌ Складніше на початку (Server vs Client)

**Аналогія:** Ресторан з кухнею біля столу - шеф готує прямо перед тобою (швидко)

---

### 🎯 Коли що використовувати?

**Pages Router:**

- Legacy проєкти (вже існують)
- Команда новачки (простіше навчитись)
- Проєкти без SSR needs (просто SPA)

**App Router:** ⭐ Рекомендований для нових проєктів

- Нові проєкти (використовуй App Router!)
- Performance критична (Server Components економлять bundle)
- SEO важливий (streaming SSR краще для crawlers)
- Складні layouts (nested layouts просто реалізувати)

**На співбесіді:** "Я б обрав App Router для нового проєкту, бо Server Components дають кращу performance і менший JS bundle. Але розумію Pages Router для підтримки legacy коду."

---

## 🖥️ Server Components vs Client Components

### Аналогія: Кухня ресторану

**Server Components** = Шеф готує на кухні (сервер)

- Готує складні страви (heavy processing)
- Клієнту приносять готову страву (HTML)
- Кухня має доступ до всіх інгредієнтів (database, secrets)

**Client Components** = Бармен готує коктейль біля бару (браузер)

- Клієнт бачить як готують (interactive)
- Може змінити рецепт по ходу (interactivity)
- Обмежений доступ до інгредієнтів (немає secrets)

---

### Server Components (За замовчуванням в App Router)

**Що це:** Компоненти що рендеряться на сервері і шлють HTML клієнту

**Характеристики:**

- ✅ Доступ до backend (database, file system, secrets)
- ✅ Менший JavaScript bundle (код залишається на сервері)
- ✅ SEO-friendly (повний HTML одразу)
- ✅ Швидкий initial load
- ❌ НЕМАЄ interactivity (useState, useEffect, onClick)
- ❌ НЕМАЄ browser APIs (localStorage, window)

**Коли використовувати:**

- Data fetching (з БД, API)
- Статичний контент (тексти, картинки)
- SEO критичний контент
- Header, Footer, Layout

**Аналогія:** Друкарня - друкує текст один раз, роздає копії (швидко, дешево)

---

### Client Components ("use client" директива)

**Що це:** Компоненти що працюють в браузері (як традиційний React)

**Характеристики:**

- ✅ Interactivity (useState, useEffect, event handlers)
- ✅ Browser APIs (localStorage, geolocation, window)
- ✅ React hooks (усі)
- ✅ Real-time updates
- ❌ Більший bundle (JavaScript завантажується)
- ❌ Немає прямого доступу до backend

**Коли використовувати:**

- Forms (input, validation)
- Interactive widgets (modals, dropdowns, tabs)
- State management (useState, useReducer)
- Browser APIs (localStorage, intersection observer)
- Real-time features (WebSocket, notifications)

**Аналогія:** Театр - актори грають live, можуть імпровізувати (interactive)

**Важливо:** Позначка `"use client"` на ПОЧАТКУ файлу!

---

### 🎯 Стратегія Server + Client

**Best Practice:** Server Components де можливо, Client Components де потрібно

**Приклад: E-commerce сторінка товару**

```
app/product/[id]/page.js (Server Component)
├── ProductGallery (Client) → "use client" для slideshow
├── ProductInfo (Server) → статичний опис
├── AddToCartButton (Client) → "use client" для onClick
├── Reviews (Server) → з БД
└── ReviewForm (Client) → "use client" для form

Pattern: Server компонент імпортує Client компоненти

```

**Правило:** Не можна імпортувати Server Component в Client Component! Але навпаки - можна.

---

### 💡 Питання на співбесіді

**"Коли використовувати Server Component, коли Client?"**

**Правильна відповідь:**

"Server Component за замовчуванням для:

- Data fetching (БД, API)
- Статичний контент
- SEO критичні частини

Client Component тільки коли потрібно:

- Interactivity (onClick, onChange)
- React hooks (useState, useEffect)
- Browser APIs (localStorage, window)

Приклад з мого Task 1: AutoCompleteSearch - це Client Component бо є useState, onChange, keyboard events. Але якби список був статичний - міг би бути Server Component."

---

## 🚀 Server Actions (Next.js 13.4+)

### Аналогія: Пульт від телевізора

**Без Server Actions:** Натискаєш кнопку → встаєш → підходиш до TV → переключаєш  
**З Server Actions:** Натискаєш кнопку → TV сам переключається (магія!)

**Що це:** Функції що виконуються на сервері, але викликаються з клієнта (без API endpoints!)

---

### Як працює

**Традиційний спосіб:**

1. Створюєш API route (`/api/submit`)
2. У компоненті робиш `fetch('/api/submit')`
3. API обробляє на сервері
4. Повертає результат

**Server Actions спосіб:**

1. Пишеш функцію з `"use server"`
2. Викликаєш її як звичайну функцію
3. Next.js сам робить під капотом API call
4. Бонус: automatic revalidation!

---

### Переваги Server Actions

✅ **Менше коду** - не треба писати API routes  
✅ **Type-safety** - TypeScript працює end-to-end  
✅ **Automatic POST** - Next.js сам створює POST endpoint  
✅ **Revalidation** - можна оновити кеш після дії  
✅ **Progressive Enhancement** - працює навіть без JavaScript!

---

### Коли використовувати

**Ідеально для:**

- Form submissions (логін, реєстрація, коментарі)
- Database mutations (створити, оновити, видалити)
- Server-side validation
- Email sending
- File uploads

**НЕ використовувати для:**

- GET requests (використовуй просто fetch в Server Component)
- Real-time updates (WebSocket краще)
- Складна business logic (винеси в окремі сервіси)

---

### 💡 Питання на співбесіді

**"Різниця між Server Actions і API Routes?"**

**Відповідь:**

"Server Actions - це спрощений спосіб викликати server-side код:

**Server Actions:**

- Пишу функцію `"use server"`
- Викликаю як звичайну функцію
- Type-safety з TypeScript
- Автоматична revalidation
- Менше boilerplate

**API Routes:**

- Повний контроль над request/response
- REST API для external clients
- Custom middleware
- Rate limiting, authentication
- Non-Next.js клієнти можуть викликати

**Вибір:** Server Actions для internal forms/mutations. API Routes для public API або складної логіки."

---

## 🛣️ API Routes vs Route Handlers

### Аналогія: Рецепціоніст в готелі

**API Routes (Pages Router)** = Старий рецепціоніст (працює, але обмежений)  
**Route Handlers (App Router)** = Новий рецепціоніст (більше можливостей)

---

### API Routes (Pages Router)

**Розташування:** `pages/api/users.js` → `/api/users`

**Характеристики:**

- ✅ Простий setup
- ❌ Працює тільки в Node.js runtime
- ❌ Немає streaming
- ❌ Обмежені HTTP methods handling

**Використання:** Legacy проєкти

---

### Route Handlers (App Router) ⭐

**Розташування:** `app/api/users/route.js` → `/api/users`

**Характеристики:**

**✅ Підтримує всі HTTP methods (GET, POST, PUT, DELETE, PATCH)**

```typescript
// app/api/users/route.ts
export async function GET(request: Request) {
  return Response.json({ users: [] });
}

export async function POST(request: Request) {
  const body = await request.json();
  return Response.json({ created: true });
}
```

**✅ Web Standard Request/Response API**

- Використовує стандартні Web APIs (як Fetch API)
- `Request` та `Response` об'єкти
- Працює однаково в браузері та на сервері

**✅ Streaming підтримка**

**Що це означає:** Можна відправляти дані частинами (chunks), не чекаючи поки все готово

**Приклад use case:** Генерація великого CSV файлу

```typescript
// Без streaming: генеруємо весь файл (5GB) → шлемо (user чекає 30 сек)
// Зі streaming: генеруємо 1MB → шлемо → генеруємо ще 1MB → шлемо (user бачить прогрес!)
```

**Практичне застосування:**

- AI chat responses (OpenAI streaming) - слова з'являються поступово
- Large file downloads з progress bar
- Server-Sent Events (SSE) для real-time updates
- Генерація великих JSON/CSV файлів

**Як працює:**

```typescript
export async function GET() {
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoder.encode("chunk 1\n"));
      await delay(1000);
      controller.enqueue(encoder.encode("chunk 2\n"));
      await delay(1000);
      controller.enqueue(encoder.encode("chunk 3\n"));
      controller.close();
    },
  });

  return new Response(stream);
}
```

**✅ Edge Runtime опція (швидший cold start)**

**Що це означає:** Можна запустити Route Handler на Edge Network замість Node.js сервера

**Додати одну директиву:**

```typescript
export const runtime = "edge"; // ← Магія!

export async function GET() {
  return Response.json({ message: "Running on Edge!" });
}
```

**Переваги Edge для API Routes:**

- ⚡ Cold start ~5ms (vs 500ms+ Node.js)
- 🌍 Global distribution (близько до users)
- 💰 Дешевше (pay-per-request)
- 🚀 Auto-scaling (не треба думати про servers)

**Коли НЕ використовувати Edge:**

- ❌ Потрібні Node.js libraries (fs, child_process)
- ❌ Database connections (direct) - використовуй HTTP-based (Prisma Data Proxy, Supabase)
- ❌ Heavy computations (обмеження по CPU time)

**✅ Middleware integration**

**Що це означає:** Route Handlers можуть працювати з Next.js Middleware

**Сценарій:** Middleware перевіряє auth → якщо OK → запит йде до Route Handler

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get("token");

  if (!token && request.nextUrl.pathname.startsWith("/api/protected")) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
}

// app/api/protected/data/route.ts
export async function GET() {
  // Сюди дійде запит ТІЛЬКИ якщо middleware пропустив (є token)
  return Response.json({ secretData: "Only for authenticated users" });
}
```

**Переваги:**

- Централізована auth логіка (не дублюємо в кожному route)
- Middleware працює на Edge (дуже швидко)
- Можна додавати headers, логувати requests, rate limiting

**Типові use cases:**

- Authentication перевірка
- Authorization (RBAC - role-based access)
- Logging/Analytics (кожен API request)
- Rate limiting (захист від abuse)
- CORS headers (для external APIs)

---

**Коли використовувати Route Handlers:**

- External API для mobile/desktop apps
- Webhooks (Stripe, GitHub)
- CRUD operations
- Proxy для third-party APIs
- Authentication endpoints
- File uploads/downloads
- Server-Sent Events (SSE)
- API з складною логікою (замість Server Actions)

---

## 🎨 SSR, SSG, ISR - Рендеринг стратегії

### Аналогія: Ресторан

**SSG (Static Site Generation)** = Заморожена піца

- Готуємо один раз заздалегідь
- Зберігаємо в морозилці (CDN)
- Розігріваємо за 2 хвилини (ultra fast)
- Всі отримують однакову піцу

**SSR (Server-Side Rendering)** = Піца на замовлення

- Готуємо під кожного клієнта
- Свіжа, персоналізована
- Чекати 15 хвилин (slower)
- Можна додати/прибрати інгредієнти

**ISR (Incremental Static Regeneration)** = Піца у вітрині

- Готуємо заздалегідь (як SSG)
- Якщо застаріла (>10 хв) - готуємо нову
- Клієнт отримує швидко, оновлення в фоні
- Best of both worlds

**CSR (Client-Side Rendering)** = Сам готуй

- Дали тобі інгредієнти (JS bundle)
- Ти сам готуєш у браузері
- Slow initial load, fast navigation

---

### SSG - Static Site Generation

**Що це:** HTML генерується на BUILD TIME

**Переваги:**

- ⚡ Найшвидший load (HTML вже готовий)
- 💰 Дешевий hosting (статичні файли на CDN)
- 🔒 Безпечний (немає сервера для hack)
- 📈 SEO perfect (повний HTML одразу)

**Недоліки:**

- ❌ Застарілі дані (оновлення тільки на rebuild)
- ❌ Довгий build для великих сайтів
- ❌ Не підходить для персоналізації

**Коли використовувати:**

- Blog posts, documentation
- Marketing pages (landing, about, pricing)
- E-commerce product pages (якщо не часто змінюються)
- Portfolio sites

**Аналогія:** Книга - надрукована один раз, зміст не міняється

---

### SSR - Server-Side Rendering

**Що це:** HTML генерується на REQUEST TIME (кожен запит)

**Переваги:**

- ✅ Завжди свіжі дані (з БД в реальному часі)
- ✅ Персоналізація (user-specific контент)
- ✅ SEO-friendly (повний HTML)
- ✅ No stale data problem

**Недоліки:**

- 🐢 Повільніший (треба чекати сервер + БД)
- 💸 Дорожчий (кожен request = server computation)
- 📊 Складніше масштабувати

**Коли використовувати:**

- Dashboards (personalized data)
- User profiles (різний контент для кожного)
- News sites (контент часто оновлюється)
- E-commerce checkout (real-time inventory)

**Аналогія:** Live TV broadcast - щоразу по-новому, real-time

---

### ISR - Incremental Static Regeneration

**Що це:** SSG + auto-update в фоні

**Як працює:**

1. Генеруємо HTML статично (як SSG)
2. Встановлюємо revalidate час (наприклад, 60 секунд)
3. Перший запит після 60 сек → показує старий HTML
4. В фоні регенерує новий HTML
5. Наступні запити → отримують оновлений HTML

**Переваги:**

- ⚡ Швидкий як SSG
- 🔄 Оновлюється автоматично
- 💰 Дешевий як SSG
- ✅ Не треба rebuild весь сайт

**Недоліки:**

- ⏱️ Перший користувач бачить stale data
- 🤔 Складніше зрозуміти cache behavior

**Коли використовувати:**

- E-commerce product pages (ціни змінюються кожні 5 хв)
- Blog з коментарями (оновлення не критичні)
- News sites (можна затримка 1-2 хвилини)
- Documentation з версіями

**Аналогія:** Вікіпедія - стаття оновлюється іноді, але не кожну секунду

---

### 🎯 Як вибрати стратегію?

**Питання для себе:**

1. **Дані змінюються часто?**
   - Рідко → SSG
   - Часто, але не критично → ISR
   - Часто, критично → SSR

2. **Дані персоналізовані?**
   - Ні → SSG або ISR
   - Так → SSR

3. **SEO важливий?**
   - Так → SSG, ISR, або SSR (не CSR!)
   - Ні → CSR (звичайний React SPA)

4. **Performance критична?**
   - Дуже → SSG або ISR
   - Середньо → SSR
   - Не критична → CSR

---

### 💡 Питання на співбесіді

**"Яку rendering стратегію обрати для blog?"**

**Відповідь:**

"Залежить від вимог:

**SSG** якщо:

- Пости змінюються рідко
- Немає персоналізації
- Хочемо ultra-fast load

**ISR** (⭐ рекомендую):

- Пости оновлюються, але не щосекунди
- Можна revalidate кожні 60 сек
- Отримуємо швидкість SSG + актуальність
- Коментарі можна підвантажувати client-side

**SSR** якщо:

- Контент дуже персоналізований (рекомендації на основі user behavior)
- Real-time критичний

Для блогу мій вибір: **ISR з revalidate 60 секунд** - баланс швидкості і актуальності."

---

## 🎭 Parallel Routes & Intercepting Routes

### Parallel Routes - Паралельні маршрути

**Аналогія:** Розділений екран в грі (split-screen)

**Що це:** Показувати декілька pages одночасно в одному layout

**Приклад використання:**

- Dashboard з кількома panels (аналітика + повідомлення + календар)
- Модальні вікна (основна сторінка + popup)
- A/B testing (показувати різні версії)

**Коли використовувати:**

- Складні layouts (dashboard, admin panels)
- Модальні вікна поверх контенту
- Conditional rendering based on routes

---

### Intercepting Routes - Перехоплення маршрутів

**Аналогія:** Instagram - клік на фото відкриває popup, але URL змінюється

**Що це:** Показати контент в модальному вікні, але зберегти URL navigation

**Приклад:**

- Галерея фото: клік → модалка з фото
- Але URL = `/photo/123` (можна поділитись посиланням!)
- Refresh → повна сторінка фото (не модалка)

**Use case:**

- Instagram-style photo modals
- Twitter tweet details
- E-commerce quick view

**Переваги:**

- ✅ Sharable URLs (можна скопіювати посилання)
- ✅ Browser history працює
- ✅ Better UX (не втрачаєш контекст)

---

## 🔒 Middleware

**Аналогія:** Охоронець на вході в клуб

**Що це:** Код що виконується ПЕРЕД тим як request доходить до page/route

**Характеристики:**

- Працює на Edge (дуже швидко)
- Доступ до request/response
- Може redirect, rewrite, modify headers
- НЕ має доступу до Node.js APIs (тільки Web APIs)

---

### Коли використовувати Middleware

**✅ Ідеально для:**

1. **Authentication/Authorization**
   - Перевірити JWT token
   - Redirect на `/login` якщо не авторизований

2. **A/B Testing**
   - 50% користувачів → версія A
   - 50% користувачів → версія B

3. **Bot Detection**
   - Перевірити User-Agent
   - Block або redirect bots

4. **Geolocation**
   - Визначити країну користувача
   - Redirect на локалізовану версію

5. **Rate Limiting**
   - Обмежити кількість requests
   - Захист від DDoS

6. **Custom Headers**
   - Додати security headers (CSP, CORS)

7. **Logging/Analytics**
   - Логувати кожен request

---

### 💡 Питання на співбесіді

**"Навіщо потрібен middleware в Next.js?"**

**Відповідь:**

"Middleware виконується на Edge перед кожним request. Це дає можливість:

1. **Authentication check** - redirect неавторизованих користувачів
2. **Геолокація** - показати контент для конкретної країни
3. **A/B testing** - різні версії сайту для різних груп
4. **Bot protection** - блокувати підозрілий трафік
5. **Custom headers** - CSP, CORS для безпеки

Ключова перевага: працює на **Edge Runtime** = ultra-low latency (близько до користувача географічно).

Приклад: для auth перевіряю JWT в middleware, якщо invalid → redirect на /login. Це швидше ніж робити перевірку в кожному компоненті."

---

## ⚡ Edge Runtime vs Node.js Runtime

### Аналогія: Кур'єрська доставка

**Node.js Runtime** = Центральний склад

- Всі пакунки в одному місці
- Багато можливостей (database, file system)
- Але далеко від клієнта (можливо інша країна)
- Повільний холодний старт (треба прогріти склад)

**Edge Runtime** = Локальні пункти видачі

- Багато маленьких складів по всьому світу
- Обмежені можливості (тільки основні)
- Близько до клієнта (твоє місто)
- Миттєвий старт (завжди готові)

---

### Node.js Runtime

**Що це:** Повноцінне Node.js оточення (стандартне для Next.js)

**Можливості:**

- ✅ Всі Node.js APIs (fs, crypto, buffer)
- ✅ Native modules
- ✅ Database connections
- ✅ File system operations
- ✅ Child processes

**Недоліки:**

- 🐢 Cold start (500ms-2s для serverless)
- 📍 Централізований (один регіон)
- 💰 Дорожче для масштабування

**Коли використовувати:**

- Складна backend логіка
- Database operations (Postgres, MongoDB)
- File uploads/processing
- Image manipulation
- Existing Node.js libraries

---

### Edge Runtime

**Що це:** Легке оточення що працює на Cloudflare/Vercel Edge Network

**Можливості:**

- ✅ Web Standard APIs (fetch, Response, Request)
- ✅ Ultra-low latency (<50ms)
- ✅ Instant cold start (~5ms)
- ✅ Global distribution (300+ locations)
- ✅ Automatic scaling

**Обмеження:**

- ❌ Немає file system (`fs`)
- ❌ Немає native modules
- ❌ Обмежений execution time (~30s)
- ❌ Memory limit (128MB typically)
- ❌ No database connections (використовуй HTTP APIs)

**Коли використовувати:**

- Middleware (auth checks, redirects)
- API routes з простою логікою
- Геолокація-based routing
- A/B testing
- Edge rendering для статичного контенту

---

### 🎯 Порівняння

| Feature          | Node.js Runtime   | Edge Runtime |
| ---------------- | ----------------- | ------------ |
| **Cold Start**   | 500ms-2s          | ~5ms ⚡      |
| **Latency**      | 100-500ms         | <50ms 🚀     |
| **APIs**         | Всі Node.js       | Web Standard |
| **Database**     | Direct connection | HTTP only    |
| **File System**  | ✅ Так            | ❌ Ні        |
| **Location**     | 1 region          | 300+ global  |
| **Max Duration** | 10s-60s           | ~30s         |
| **Memory**       | 1GB+              | 128MB        |
| **Cost**         | Higher            | Lower 💰     |

---

### 💡 Питання на співбесіді

**"Коли використовувати Edge Runtime?"**

**Відповідь:**

"Edge Runtime ідеальний для:

1. **Middleware** - auth, redirects (low latency критична)
2. **Simple API routes** - без database/file system
3. **Geolocation routing** - показати контент для країни
4. **Static edge rendering** - HTML кеш близько до users

**НЕ використовувати для:**

- Складна backend логіка
- Database connections (direct)
- File operations
- Heavy computations

**Головна перевага Edge:** ultra-low latency через global distribution. User в Японії отримує відповідь з Edge в Токіо, не з US-East сервера.

**Практичний вибір:** Middleware завжди на Edge. API routes - залежить від складності."

---

## 🌊 Streaming & Suspense

### Аналогія: YouTube відео

**Без Streaming** = Завантажити весь фільм перед переглядом

- Чекаєш 5 хвилин щоб завантажити 2GB
- Потім дивишся плавно
- 🐢 Slow Time To First Byte (TTFB)

**Зі Streaming** = Дивитись поки завантажується

- Завантажується 1MB → почав дивитись
- Решта завантажується в фоні
- ⚡ Fast TTFB, progressive loading

---

### Streaming SSR

**Що це:** Відправляємо HTML частинами (не чекаємо поки все згенерується)

**Як працює:**

1. Генеруємо shell (layout, header, footer) → шлемо клієнту
2. Користувач бачить щось одразу! ✅
3. Генеруємо складні частини (slow data fetch)
4. Стрімимо їх по готовності
5. React hydrates частинами

**Переваги:**

- ⚡ Швидший TTFB (Time To First Byte)
- 📱 Кращий Mobile experience
- 👁️ Користувач бачить контент швидше
- 🎨 Можна показати loading states

---

### React Suspense

**Що це:** Декларативний спосіб показати loading states

**Аналогія:** Обіцянка в ресторані

"Ваша піца готується, ось вам хліб поки чекаєте" (fallback UI)  
Піца готова → замінюємо хліб на піцу (реальний контент)

**Як працює:**

```
<Suspense fallback={<Loading />}>
  <SlowComponent /> ← data fetching
</Suspense>

Поки SlowComponent завантажується → показуємо <Loading />
Коли готово → показуємо <SlowComponent />
```

**Переваги Suspense:**

- ✅ Декларативний підхід (не треба if/else в кожному компоненті)
- ✅ Працює з Streaming
- ✅ Error boundaries integration
- ✅ Вкладені Suspense boundaries

---

### Streaming + Suspense = Ідеальна пара

**Сценарій:** Dashboard з 3 widgets

**Без Streaming:**

```
Server: чекає всі 3 widgets → генерує HTML → шле клієнту
User: бачить білий екран 3 секунди 😢
```

**Зі Streaming + Suspense:**

```
Server:
  - Шле shell (header, layout) → 50ms
  - Widget 1 ready → шле → 200ms
  - Widget 2 ready → шле → 500ms
  - Widget 3 ready → шле → 1s

User:
  - 50ms: бачить layout ✅
  - 200ms: бачить Widget 1 ✅
  - 500ms: бачить Widget 2 ✅
  - 1s: бачить Widget 3 ✅

Progressive experience! 🎉
```

---

### 💡 Питання на співбесіді

**"Що таке Streaming SSR і навіщо він потрібен?"**

**Відповідь:**

"Streaming SSR - це відправка HTML частинами замість одним шматком.

**Без Streaming:**

- Server генерує весь HTML
- Чекаємо 2 секунди на slow DB query
- Шлемо все одразу
- User бачить білий екран 2 сек

**Зі Streaming:**

- Шлемо shell (header, layout) одразу - 50ms
- User вже щось бачить!
- Slow parts огортаємо в Suspense
- Вони стрімляться по готовності

**Результат:** Кращий perceived performance. Метрика TTFB (Time To First Byte) покращується з 2000ms до 50ms.

**Use case:** Dashboard з декількома data sources. Не чекаємо найповільнішої - показуємо що готово."

---

## 🎯 Загальна картина - Архітектурні рішення

### Типовий Next.js Full-Stack проєкт

```
Rendering:
- Marketing pages → SSG (ultra fast)
- Blog posts → ISR (revalidate 60s)
- User dashboard → SSR (personalized)
- Interactive features → Client Components

Data Fetching:
- Static data → Server Components
- Forms → Server Actions
- External API → Route Handlers
- Real-time → WebSocket + Client

Performance:
- Middleware → Edge Runtime (auth, redirects)
- Heavy API routes → Node.js Runtime
- Streaming → Suspense для slow queries

SEO:
- All pages → Server rendering (SSG/ISR/SSR)
- Metadata API для dynamic titles
- Sitemap generation
```

---

## 📚 Підготовка до співбесіди - Топ питання

### 1. "App Router vs Pages Router - що обрати?"

**Стисла відповідь:**
"App Router для нових проєктів - Server Components, кращий DX, streaming. Pages Router для legacy підтримки."

---

### 2. "Коли використовувати Server Component, коли Client?"

**Стисла відповідь:**
"Server за замовчуванням (data fetching, static content). Client коли потрібна interactivity (useState, onClick, browser APIs)."

---

### 3. "Server Actions vs API Routes?"

**Стисла відповідь:**
"Server Actions для internal forms - менше коду, type-safety. API Routes для public API або коли потрібен повний контроль."

---

### 4. "SSG vs SSR vs ISR - як вибрати?"

**Стисла відповідь:**
"SSG якщо дані статичні. SSR якщо персоналізовані. ISR - золота середина (статика + auto-update)."

---

### 5. "Навіщо Edge Runtime?"

**Стисла відповідь:**
"Ultra-low latency (<50ms) через global distribution. Для middleware, simple API routes, geo-routing. НЕ для database/file ops."

---

### 6. "Що таке Streaming і як він покращує UX?"

**Стисла відповідь:**
"Відправляємо HTML частинами. User бачить контент швидше (shell одразу, slow parts потім). Кращий TTFB."

---

## ✅ Checklist перед співбесідою

**Concepts:**

- [ ] Розумію різницю App Router vs Pages Router
- [ ] Знаю коли використовувати Server vs Client Components
- [ ] Можу пояснити Server Actions переваги
- [ ] Розумію SSG/SSR/ISR trade-offs
- [ ] Знаю Edge vs Node.js Runtime відмінності
- [ ] Розумію Streaming + Suspense концепцію

**Practical:**

- [ ] Можу спроєктувати rendering strategy для різних pages
- [ ] Можу аргументувати архітектурні рішення
- [ ] Знаю performance implications кожного підходу
- [ ] Розумію SEO considerations

**Communication:**

- [ ] Можу пояснити через аналогії
- [ ] Готовий обговорити trade-offs
- [ ] Можу показати приклади з проєктів

---

## 🎤 Фінальна порада

**Твої переваги на співбесіді:**

✅ **Next.js 16.1.6** - latest version (показує що тримаєш руку на пульсі)  
✅ **App Router** - працюєш з сучасним підходом  
✅ **React 19** - latest features

**Головне на співбесіді:**

- Розуміти **trade-offs** кожного рішення
- Вміти **аргументувати вибір** (чому SSG, а не SSR?)
- Знати **коли що використовувати**
- Думати про **performance** і **UX**

**Якщо не впевнений:**
❌ НЕ придумуй факти  
✅ КАЖИ: "Я б обрав X через Y, але розумію що є trade-offs. Залежить від конкретних вимог."

---

**Good luck! 🚀 Покажи що розумієш сучасний Next.js!**

---

## 📝 ШПАРГАЛКА: Next.js Full-Stack

**App Router vs Pages Router:**

- App Router (новий): Server Components за замовчуванням, layouts, streaming SSR, паралельний data fetching
- Pages Router (старий): простіше, Client Components, getServerSideProps/getStaticProps

**Server vs Client Components:**

- Server: доступ до DB/secrets, менший bundle, SEO, НЕМАЄ useState/useEffect
- Client ("use client"): interactivity, hooks, browser APIs, event handlers

**Server Actions:**

- Функції "use server" - виконуються на сервері
- Використання: forms, DB mutations, без API routes
- Automatic revalidation + type-safety

**Rendering Strategies:**

- **SSG**: build time, ультра-швидкий, статичні сторінки (blog, docs)
- **SSR**: request time, персоналізація, свіжі дані (dashboard)
- **ISR**: revalidate, best of both (products, news)
- **CSR**: client-side, interactive apps

**Route Handlers (app/api/route.ts):**

- GET, POST, PUT, DELETE, PATCH
- Web Standard Request/Response
- Streaming support
- Edge Runtime option (runtime = "edge")

**Коли що:**

- Server Components: data fetching, статика, SEO
- Client Components: forms, interactivity, useState/useEffect
- Server Actions: form submissions, DB operations
- Route Handlers: public API, webhooks, external clients

**Аналогії:**

- Server Components = кухня (готує на сервері)
- Client Components = бар (готує у браузері)
- SSG = заморожена піца
- SSR = піца на замовлення
- ISR = піца у вітрині
