# 🌐 APIs & Architecture Guide

> **Для Senior Frontend позиції - концепції, аналогії, практичні поради**

---

## 🎯 REST vs GraphQL vs tRPC

### Аналогія: Замовлення їжі в ресторані

**REST** = Фіксоване меню

- Є страви #1, #2, #3...
- Хочеш піцу? Замовляєш "GET /pizza"
- Отримуєш ВСІХ інгредієнтів (навіть якщо не їси гриби)
- Хочеш напій окремо? Ще один запит "GET /drinks"

**GraphQL** = Конструктор страв

- Кажеш точно що хочеш: "піца без грибів + кола"
- Один запит - отримуєш саме те що просив
- Ніякого overfetching/underfetching
- Але офіціанту складніше (складний запит)

**tRPC** = Телепатія з кухнею

- TypeScript знає що в меню БЕЗ запитів
- Автокомпліт, type-safety з frontend до backend
- Працює тільки якщо кухня і зал в одному будинку (monorepo)

---

## 🔵 REST API

### Що це?

**REST** (Representational State Transfer) - архітектурний стиль для APIs

**Ключові принципи:**

- Resources (ресурси): `/users`, `/posts`, `/comments`
- HTTP Methods: GET, POST, PUT, DELETE, PATCH
- Stateless (сервер не пам'ятає попередні запити)
- Standard HTTP status codes

---

### Характеристики REST

**Переваги:**

- ✅ Простий і зрозумілий (industry standard)
- ✅ Добра підтримка кешування (HTTP cache headers)
- ✅ Працює з будь-яким клієнтом (mobile, web, IoT)
- ✅ Багато інструментів (Postman, Swagger, OpenAPI)
- ✅ Stateless = легко масштабувати

**Недоліки:**

- ❌ Overfetching (отримуєш більше даних ніж потрібно)
- ❌ Underfetching (потрібно кілька запитів)
- ❌ Versioning проблеми (`/v1/users`, `/v2/users`)
- ❌ Немає type safety між frontend і backend
- ❌ Документація часто застаріває

---

### HTTP Methods - Аналогія

**GET** = Подивитись меню (читання, не змінює нічого)  
**POST** = Зробити замовлення (створити нове)  
**PUT** = Перезамовити всю піцу (повна заміна)  
**PATCH** = Додати сир зверху (часткове оновлення)  
**DELETE** = Скасувати замовлення (видалити)

---

### Коли використовувати REST

**✅ Ідеально для:**

- Public APIs (зовнішні клієнти)
- Простих CRUD операцій
- Microservices communication
- Mobile apps (HTTP cache працює добре)
- Коли потрібна backward compatibility

**❌ НЕ найкраще для:**

- Складні вкладені данні (багато запитів)
- Real-time updates
- Type-safety критична між frontend/backend
- Frontend потребує різні data shapes

---

## 🟣 GraphQL

### Що це?

**GraphQL** - мова запитів для APIs, створена Facebook (2015)

**Філософія:** "Ask for what you need, get exactly that"

---

### Характеристики GraphQL

**Переваги:**

- ✅ No overfetching (запитуєш тільки потрібні поля)
- ✅ No underfetching (один запит замість багатьох)
- ✅ Schema = документація (завжди актуальна)
- ✅ Type system вбудований
- ✅ Introspection (можна запитати про schema)
- ✅ Versionless API (додаєш поля, старі не ламаються)

**Недоліки:**

- ❌ Складніше для початківців
- ❌ HTTP caching не працює добре (POST requests)
- ❌ N+1 problem (треба resolver optimization)
- ❌ Query complexity attacks (без rate limiting)
- ❌ Складніше debugging (всі запити до одного endpoint)
- ❌ Overhead для простих APIs

---

### Query vs Mutation vs Subscription

**Query** = Читання даних (GET аналог)

- Запитуєш конкретні поля
- Можна вкладені об'єкти за один запит

**Mutation** = Зміна даних (POST/PUT/DELETE аналог)

- Створити, оновити, видалити

**Subscription** = Real-time updates (WebSocket)

- Підписуєшся на зміни
- Отримуєш updates автоматично

---

### Аналогія: GraphQL Schema

**Schema** = Меню ресторану з повним описом всіх страв

```
Піца:
  - назва (string, обов'язково)
  - розмір (enum: small, medium, large)
  - топінги (list: ["сир", "гриби", "пепероні"])
  - ціна (float)
  - калорії (int, опціонально)
```

Клієнт може запитати:

- Тільки назву і ціну (без калорій)
- Піцу + напої за один запит
- 10 піц з конкретними полями

---

### Коли використовувати GraphQL

**✅ Ідеально для:**

- Складні вкладені дані (users → posts → comments)
- Mobile apps (один запит замість 5-10)
- Dashboards з різними views (кожен view потребує різні дані)
- Коли є GraphQL expertise в команді
- BFF (Backend For Frontend) pattern

**❌ НЕ найкраще для:**

- Простий CRUD
- File uploads (REST простіше)
- Public API для невідомих клієнтів
- Команда без GraphQL досвіду
- Коли потрібен HTTP caching

---

## 🔷 tRPC

### Що це?

**tRPC** - TypeScript RPC (Remote Procedure Call) framework

**Філософія:** "Skip the API, call functions directly"

---

### Характеристики tRPC

**Переваги:**

- ✅ **Full type-safety** - TypeScript з frontend до backend
- ✅ **No codegen** - типи автоматично синхронізовані
- ✅ **Autocomplete** - IDE знає всі endpoints і types
- ✅ **No schema** - TypeScript код = schema
- ✅ **Простіше ніж GraphQL** - менше boilerplate
- ✅ **Real-time** - підтримка WebSocket subscriptions

**Недоліки:**

- ❌ **Тільки TypeScript** - не працює з іншими мовами
- ❌ **Monorepo/full-stack** - потрібен спільний code base
- ❌ **Не для public API** - тільки для internal use
- ❌ **Менша ecosystem** - новіша технологія
- ❌ **Прив'язаність до tRPC** - складно мігрувати

---

### Аналогія: tRPC

**tRPC** = Офіс з внутрішнім телефоном

- Frontend відділ дзвонить backend відділу
- Знають всі внутрішні екстеншени (autocomplete)
- Говорять однією мовою (TypeScript)
- Але зовнішні клієнти не можуть подзвонити (no public API)

---

### Коли використовувати tRPC

**✅ Ідеально для:**

- Next.js full-stack apps (monorepo)
- Internal tools / admin panels
- Startup projects (швидкість розробки)
- TypeScript-first teams
- Коли type-safety = пріоритет #1

**❌ НЕ використовувати для:**

- Public APIs (REST/GraphQL краще)
- Non-TypeScript клієнти (mobile native apps)
- Enterprise з різними мовами (Java backend, React frontend)
- Коли потрібна незалежність frontend/backend deployments

---

## 📊 Порівняльна таблиця

| Feature            | REST                     | GraphQL               | tRPC               |
| ------------------ | ------------------------ | --------------------- | ------------------ |
| **Type Safety**    | ❌ Ні (треба codegen)    | ⚠️ Частково (codegen) | ✅ Повна           |
| **Learning Curve** | ✅ Easy                  | ❌ Hard               | ⚡ Medium          |
| **Overfetching**   | ❌ Так                   | ✅ Ні                 | ✅ Ні              |
| **Caching**        | ✅ HTTP cache            | ❌ Складно            | ⚠️ Custom          |
| **Public API**     | ✅ Так                   | ✅ Так                | ❌ Ні              |
| **Versioning**     | ⚠️ Складно               | ✅ Легко              | ✅ Легко           |
| **Tooling**        | ✅ Багато                | ✅ Багато             | ⚠️ Менше           |
| **Real-time**      | ❌ Ні (WebSocket окремо) | ✅ Subscriptions      | ✅ Subscriptions   |
| **Multi-language** | ✅ Так                   | ✅ Так                | ❌ TypeScript only |
| **Monorepo**       | ⚠️ Не обов'язково        | ⚠️ Не обов'язково     | ✅ Обов'язково     |

---

## 🎯 Як вибрати?

### Блок-схема рішень

**Крок 1:** Public API для зовнішніх клієнтів?

- Так → REST або GraphQL (НЕ tRPC)
- Ні (internal) → можна tRPC

**Крок 2:** TypeScript full-stack monorepo?

- Так → **tRPC** (найшвидша розробка)
- Ні → REST або GraphQL

**Крок 3:** Складні вкладені дані + мобайл?

- Так → **GraphQL** (один запит замість багатьох)
- Ні → REST

**Крок 4:** Простий CRUD?

- Так → **REST** (найпростіше)

---

## 🏗️ API Design Best Practices

### 1. Versioning - Версіонування API

**Аналогія:** Версії iPhone (12, 13, 14) - старі ще працюють

**Підходи:**

**URL Versioning** (найпопулярніше)

```
/api/v1/users
/api/v2/users
```

- ✅ Просто і зрозуміло
- ✅ Легко для клієнтів (різні URLs)
- ❌ URL pollution

**Header Versioning**

```
GET /api/users
Header: Accept-Version: v2
```

- ✅ Чистий URL
- ❌ Складніше для тестування
- ❌ Кеш проблеми

**Query Parameter**

```
/api/users?version=2
```

- ⚠️ Рідко використовується

**Best Practice:** URL versioning для major changes, deprecation period 6-12 місяців

---

### 2. Error Handling - Обробка помилок

**Аналогія:** Помилки = повідомлення від лікаря (не просто "щось не так")

**Погано:**

```json
{
  "error": "Something went wrong"
}
Status: 500
```

**Добре:**

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid email format",
    "field": "email",
    "timestamp": "2026-02-12T10:30:00Z",
    "request_id": "abc-123"
  }
}
Status: 400
```

**HTTP Status Codes:**

- **2xx** - Success (200 OK, 201 Created, 204 No Content)
- **4xx** - Client Error (400 Bad Request, 401 Unauthorized, 404 Not Found)
- **5xx** - Server Error (500 Internal Server Error, 503 Service Unavailable)

**Best Practice:**

- Використовуй правильні status codes
- Давай контекст (які поля невалідні)
- Унікальний error code для кожної помилки
- Request ID для debugging
- НЕ показуй sensitive info (stack traces)

---

### 3. Pagination - Сторінкування

**Аналогія:** Книга розділена на сторінки (не читаєш усю книгу за раз)

**Offset-based pagination** (традиційний)

```
/api/users?page=2&limit=20
```

- ✅ Просто реалізувати
- ✅ Номери сторінок (1, 2, 3...)
- ❌ Несумісний з real-time (якщо додали user, offset збивається)
- ❌ Slow для великих offset (пропускає мільйони рядків)

**Cursor-based pagination** (сучасний)

```
/api/users?cursor=eyJpZCI6MTIzfQ&limit=20
Response: {
  data: [...],
  next_cursor: "eyJpZCI6MTQzfQ",
  has_more: true
}
```

- ✅ Працює з real-time updates
- ✅ Швидкий навіть для великих датасетів
- ✅ Instagram, Twitter використовують
- ❌ Не можна перейти на сторінку #5 напряму

**Коли що:**

- Cursor для infinite scroll (feeds, timelines)
- Offset для admin panels (потрібні номери сторінок)

---

### 4. Filtering & Sorting

**Filtering:**

```
/api/products?category=electronics&price[min]=100&price[max]=1000&inStock=true
```

**Sorting:**

```
/api/products?sort=-price,+name
```

`-` = descending, `+` = ascending

**Search:**

```
/api/products?search=laptop
```

**Best Practice:**

- Документуй всі можливі filters
- Валідуй параметри
- Limit complexity (не давай робити 20 filters одночасно)
- Індекси в БД для популярних filters

---

## 🔐 Authentication vs Authorization

### Аналогія: Готель

**Authentication** = Підтверджуєш хто ти (показуєш паспорт на ресепшені)  
**Authorization** = Перевіряємо що можеш робити (ключ відкриває тільки твій номер, не всі)

---

### Authentication - "Хто ти?"

**Методи:**

**1. Session-based** (традиційний)

- Cookie з session ID
- Сервер зберігає session в пам'яті/БД
- ❌ Stateful (складно масштабувати)
- ✅ Можна invalidate одразу

**2. JWT (JSON Web Token)** ⭐

- Token з даними користувача
- Підпис щоб перевірити автентичність
- ✅ Stateless (не треба БД lookup)
- ❌ Не можна invalidate до expiration

**3. OAuth 2.0** (для третіх сторін)

- "Login with Google/GitHub"
- Делегована авторизація
- ✅ Користувачі не створюють новий пароль
- ⚠️ Складніше реалізувати

---

### JWT - Детальніше

**Структура JWT:**

```
header.payload.signature
```

**Header:** Алгоритм (HS256, RS256)  
**Payload:** User data (id, email, role)  
**Signature:** Підпис для перевірки

**Як працює:**

1. User логінится → server генерує JWT
2. Frontend зберігає JWT (localStorage/cookie)
3. Кожен request → додає JWT в header: `Authorization: Bearer <token>`
4. Server перевіряє signature → дозволяє access

**Переваги JWT:**

- ✅ Stateless (не навантажує БД)
- ✅ Працює між різними сервісами
- ✅ Mobile-friendly

**Недоліки JWT:**

- ❌ Не можна invalidate (треба чекати expiration)
- ❌ Payload не зашифрований (не зберігай паролі!)
- ❌ Більший розмір ніж session ID

**Best Practices:**

- Короткий expiration (15 хв для access token)
- Refresh token для продовження (довший, можна invalidate)
- HTTPOnly cookies (захист від XSS)
- HTTPS обов'язково

---

### Authorization - "Що можеш робити?"

**Role-Based Access Control (RBAC)**

**Ролі:** Admin, Editor, Viewer

```
Admin → може все
Editor → може edit, read
Viewer → може тільки read
```

**Permission-Based**

```
User має permissions: ["posts:create", "posts:edit"]
```

**Best Practice:**

- Перевіряй authorization на backend (НІКОЛИ тільки на frontend!)
- Principle of least privilege (давай мінімум прав)
- Audit logs (хто що робив)

---

### 💡 Питання на співбесіді

**"JWT vs Session - що обрати?"**

**Відповідь:**

"Залежить від вимог:

**JWT якщо:**

- Microservices (stateless, працює між сервісами)
- Mobile apps (token зручніше)
- Масштабованість критична (не навантажує БД)

**Session якщо:**

- Потрібна миттєва invalidation (logout усіх сесій)
- Single server або monolith
- Менший розмір cookie

Мій підхід: JWT access token (короткий expiration) + refresh token (в HTTPOnly cookie, можна invalidate). Best of both worlds."

---

## ⚡ Rate Limiting - Обмеження запитів

### Аналогія: Вхід в магазин під час розпродажу

**Без Rate Limiting:** 10,000 людей бігнуть одночасно → магазин руйнується  
**З Rate Limiting:** Впускаємо по 100 людей кожні 5 хвилин → порядок

---

### Навіщо потрібен Rate Limiting?

**Захист від:**

- 🤖 DDoS attacks
- 🐛 Buggy clients (infinite loops)
- 💰 Cost (API calls коштують гроші)
- 🚀 Overload (захист infrastructure)

---

### Стратегії Rate Limiting

**1. Fixed Window** (найпростіший)

```
100 requests per minute
Minute 1: 0-100 дозволено
Minute 2: reset до 0
```

- ✅ Простий
- ❌ Burst problem (99 запитів в 0:59, 99 в 1:00 = 198 за 2 сек)

**2. Sliding Window** (кращий)

```
100 requests per rolling 60 seconds
```

- ✅ Smooth distribution
- ⚠️ Складніше реалізувати

**3. Token Bucket** (найпопулярніший)

```
Bucket з 100 tokens
-1 token per request
+10 tokens per second (refill)
```

- ✅ Дозволяє bursts (якщо накопичились tokens)
- ✅ Fair distribution

**4. Leaky Bucket** (constant rate)

```
Requests в чергу
Process at constant rate
```

- ✅ Smooth load на сервер
- ❌ Latency (може чекати в черзі)

---

### HTTP Headers для Rate Limiting

```
X-RateLimit-Limit: 100 (max requests)
X-RateLimit-Remaining: 73 (залишилось)
X-RateLimit-Reset: 1676201400 (коли reset)

Status: 429 Too Many Requests
Retry-After: 60 (спробуй через 60 сек)
```

---

### Rate Limiting по типу користувача

**Tier-based:**

```
Free: 100 requests/hour
Pro: 1,000 requests/hour
Enterprise: 10,000 requests/hour
```

**Endpoint-specific:**

```
GET /users: 1000/hour (легкий)
POST /users: 100/hour (важкий)
```

---

## 🗄️ Caching Strategies - Стратегії кешування

### Аналогія: Бібліотека

**Без cachіng:** Кожен раз йдеш в архів за книгою (повільно)  
**З caching:** Популярні книги на полиці біля входу (швидко)

---

### Види кешування

**1. Browser Cache** (клієнт)

```
Cache-Control: max-age=3600
```

- Браузер зберігає response
- Наступний запит → бере з кеша
- ✅ Найшвидше (0 network requests)

**2. CDN Cache** (edge network)

- Cloudflare, Vercel Edge
- Статичні assets (images, CSS, JS)
- ✅ Швидко + глобально розподілено

**3. Application Cache** (server-side)

- Redis, Memcached
- Database query results
- ✅ Знижує навантаження на БД

**4. Database Cache**

- Query cache в БД
- Індекси
- ✅ Автоматично

---

### Cache Headers

**Cache-Control:**

```
public - можна кешувати (всі)
private - тільки браузер (не CDN)
no-cache - перевіряй свіжість кожен раз
no-store - не кешуй взагалі
max-age=3600 - кешуй 1 годину
```

**ETag** (fingerprint контенту)

```
Server відправляє: ETag: "abc123"
Client запитує: If-None-Match: "abc123"
Server: 304 Not Modified (контент не змінився)
```

---

### Cache Invalidation - Проблема

> "There are only two hard things in Computer Science: cache invalidation and naming things" - Phil Karlton

**Стратегії invalidation:**

**1. Time-based (TTL)**

```
Кешуй на 5 хвилин → автоматично expire
```

- ✅ Просто
- ⚠️ Можуть бути stale data

**2. Event-based**

```
User створив пост → invalidate /posts cache
```

- ✅ Завжди fresh
- ⚠️ Складніше реалізувати

**3. Versioned URLs**

```
style.abc123.css (hash в назві)
Новий CSS → новий hash → новий URL
```

- ✅ Кешуй forever (immutable)
- ✅ Немає stale data проблем

---

### Cache-Aside Pattern (найпопулярніший)

**Як працює:**

1. Request приходить
2. Перевіряємо cache → є? → повертаємо
3. Немає? → йдемо в БД
4. Зберігаємо в cache
5. Повертаємо результат

**Коли використовувати:** 99% випадків

---

## 💡 Питання на співбесіді - API Design

### "REST vs GraphQL - що обрати для нового проєкту?"

**Відповідь:**

"Залежить від use case:

**REST якщо:**

- Public API для зовнішніх клієнтів
- Простий CRUD
- HTTP caching важливий
- Команда без GraphQL expertise

**GraphQL якщо:**

- Mobile app (один запит замість 5)
- Складні вкладені дані (users → posts → comments)
- Dashboard з різними views
- Frontend потребує гнучкість

**tRPC якщо:**

- TypeScript full-stack monorepo
- Internal tool
- Type-safety = пріоритет

Мій вибір для startup з Next.js: **tRPC** (швидкість розробки). Для enterprise з mobile: **GraphQL**."

---

### "Як би ти спроєктував pagination?"

**Відповідь:**

"Залежить від use case:

**Cursor-based для:**

- Infinite scroll (Instagram feed)
- Real-time data (Twitter timeline)
- Великі датасети

**Offset-based для:**

- Admin panels (потрібні номери сторінок)
- Невеликі датасети
- Коли потрібно перейти на конкретну сторінку

**Реалізація:**

- Limit response size (max 100 items)
- Return metadata (total, has_more, next_cursor)
- Документувати в API docs
- Індекси в БД для performance"

---

### "Rate limiting - як реалізувати?"

**Відповідь:**

"Підхід:

1. **Стратегія:** Token bucket (дозволяє bursts, fair)
2. **Storage:** Redis (швидкий, TTL вбудований)
3. **Granularity:** Per user або per IP
4. **Tiers:** різні ліміти для free/pro/enterprise
5. **Headers:** повертати X-RateLimit-\* для transparent experience

**Implementation:**

- На рівні API Gateway (Cloudflare, Kong)
- або Middleware в Next.js
- 429 status code + Retry-After header
- Graceful degradation на frontend

**Monitoring:** track rate limit hits → алерти якщо багато 429s"

---

## ✅ Checklist перед співбесідою

**API Architecture:**

- [ ] Розумію різницю REST vs GraphQL vs tRPC
- [ ] Можу аргументувати вибір для різних сценаріїв
- [ ] Знаю про API versioning strategies
- [ ] Розумію error handling best practices
- [ ] Знаю pagination patterns (offset vs cursor)

**Security:**

- [ ] JWT vs Session - trade-offs
- [ ] OAuth 2.0 flow (high-level)
- [ ] Authentication vs Authorization різниця
- [ ] HTTPS, CORS, XSS базові концепти

**Performance:**

- [ ] Rate limiting стратегії (token bucket, sliding window)
- [ ] Caching layers (browser, CDN, server, DB)
- [ ] Cache invalidation strategies
- [ ] HTTP cache headers (Cache-Control, ETag)

**Practical:**

- [ ] Можу спроєктувати REST API structure
- [ ] Розумію trade-offs кожного рішення
- [ ] Знаю коли що використовувати

---

## 🎤 Фінальна порада

**На співбесіді шукають:**

1. **Розуміння trade-offs** - не існує "найкращого" рішення
2. **Практичний досвід** - приклади з проєктів
3. **Security mindset** - auth, rate limiting, validation
4. **Performance awareness** - caching, pagination, N+1 problem

**Твої приклади:**

- Task 1: debounce = rate limiting на frontend
- Caching з Map = application-level cache
- TypeScript = type safety як REST → tRPC концепт

**Якщо не знаєш:**
❌ НЕ придумуй технічні деталі  
✅ КАЖИ: "Не реалізовував X, але розумію концепцію Y. Швидко навчуся."

---

**Good luck! 🚀 Покажи що розумієш API architecture!**

---

## 📝 ШПАРГАЛКА: APIs Architecture

**REST API:**

- HTTP methods: GET, POST, PUT/PATCH, DELETE
- Status codes: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 404 Not Found, 500 Error
- Pagination: ?page=1&limit=20, cursor-based для великих даних
- Versioning: /api/v1/users

**GraphQL:**

- Один endpoint, flexible queries
- No over-fetching/under-fetching
- Schema + resolvers
- Складніше caching ніж REST

**tRPC:**

- End-to-end TypeScript type safety
- RPC-style (procedure calls)
- Ідеально для monorepo (Next.js fullstack)

**WebSocket:**

- Real-time двосторонній зв'язок
- Server Push без polling
- Використання: chat, notifications, live updates

**Security:** JWT auth, rate limiting (debounce на frontend), input validation, HTTPS

**Performance:** Caching (Map/Redis), batching requests, pagination, avoid N+1 problem
