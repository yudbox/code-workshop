# 💼 Реальные примеры из опыта - Для собеседования

> **Подготовленные кейсы для Senior Frontend позиции**

---

## 🧪 1. Как я улучшал тестирование в проектах

### Кейс: E-commerce checkout без Shift-Left testing

**Ситуация (было):**

- Команда из 5 разработчиков
- E-commerce платформа (Next.js 14)
- Тесты писали ПОСЛЕ разработки
- QA находили 15-20 багов каждый спринт
- Hotfixes еженедельно после релизов
- Test coverage ~30% (большинство - happy path)

**Проблемы:**

1. **Bug leakage:** Баги доходили до production
2. **Slow feedback:** Баг найден через 2 недели после написания кода
3. **Fear of refactoring:** Никто не хотел трогать старый код (боялись сломать)
4. **Regression bugs:** Фикс одного → ломает другое
5. **Time waste:** 40% времени QA на manual regression testing

---

**Что я сделал (Strategy):**

### Phase 1: Аудит (Неделя 1-2)

**Составил карту всех критичных user flows:**

```
Priority 1 (Must work):
- Добавить товар в корзину
- Checkout process (4 шага)
- Payment (Stripe integration)
- Order confirmation

Priority 2 (Important):
- Product filtering/search
- User account
- Order history

Priority 3 (Nice to have):
- Wishlist
- Reviews
```

**Анализ gaps:**

- ❌ 0 E2E тестов для checkout
- ❌ Payment flow не покрыт
- ✅ Есть unit тесты для utilities (но не критичные функции)
- ❌ Нет integration тестов для API calls

---

### Phase 2: Быстрые победы (Неделя 3-4)

**1. Добавил E2E тесты для checkout (Playwright)**

```typescript
// tests/e2e/checkout.spec.ts
test("complete purchase flow", async ({ page }) => {
  // Arrange
  await page.goto("/products");

  // Act - добавить товар
  await page.click('[data-testid="add-to-cart-1"]');
  await expect(page.locator('[data-testid="cart-count"]')).toHaveText("1");

  // Act - checkout
  await page.click('[data-testid="cart-icon"]');
  await page.click('[data-testid="checkout-button"]');

  // Act - заполнить форму
  await page.fill('[name="email"]', "test@example.com");
  await page.fill('[name="cardNumber"]', "4242424242424242");
  await page.click('[data-testid="submit-payment"]');

  // Assert
  await expect(page.locator("h1")).toContainText("Order confirmed");
  await expect(page.locator('[data-testid="order-number"]')).toBeVisible();
});
```

**Результат:** Нашли 3 бага СРАЗУ:

- Stripe webhook не работал с test cards
- Confirmation page не показывала order number
- Пустые поля не валидировались

---

**2. Внедрил Test-Driven Development для новых features**

**Пример: Feature "Apply Promo Code"**

```typescript
// Написал тест ПЕРВЫМ (RED)
test("apply valid promo code", async ({ page }) => {
  await addProductToCart(page);
  await page.fill('[data-testid="promo-input"]', "SAVE20");
  await page.click('[data-testid="apply-promo"]');

  await expect(page.locator('[data-testid="discount"]')).toContainText("-$20");
  await expect(page.locator('[data-testid="total"]')).toContainText("$80");
});

test("reject invalid promo code", async ({ page }) => {
  await addProductToCart(page);
  await page.fill('[data-testid="promo-input"]', "INVALID");
  await page.click('[data-testid="apply-promo"]');

  await expect(page.locator('[data-testid="error"]')).toContainText(
    "Invalid promo code",
  );
  await expect(page.locator('[data-testid="total"]')).toContainText("$100");
});

// Потом реализовал feature (GREEN)
// Затем отрефакторил (REFACTOR)
```

**Преимущества TDD:**

- Думал об edge cases ПЕРЕД кодом
- Specification as tests (tests = documentation)
- Безопасный refactoring potential

---

### Phase 3: Shift-Left культура (Неделя 5-8)

**1. Definition of Done обновлено:**

```markdown
Feature считается Done когда:
✅ Code написан
✅ Unit tests (>80% coverage для business logic)
✅ Integration tests (API calls)
✅ E2E tests (хотя бы happy path)
✅ Code review passed
✅ CI/CD green
✅ QA exploratory testing passed
```

**2. Pre-commit hooks (Husky):**

```json
{
  "husky": {
    "pre-commit": "npm run lint && npm run type-check",
    "pre-push": "npm run test:unit"
  }
}
```

**3. CI/CD pipeline:**

```yaml
# .gitlab-ci.yml
stages:
  - lint
  - unit
  - integration
  - e2e
  - deploy

unit-tests:
  stage: unit
  script: npm run test:unit
  coverage: '/Statements\s*:\s*(\d+\.\d+)%/'

e2e-tests:
  stage: e2e
  script: npm run test:e2e
  artifacts:
    when: on_failure
    paths:
      - test-results/
      - playwright-report/
```

**4. Test automation strategy document:**

| Test Type   | Tools         | Coverage Target  | When to Run |
| ----------- | ------------- | ---------------- | ----------- |
| Unit        | Jest + RTL    | 80%+             | Pre-commit  |
| Integration | Jest + MSW    | Critical flows   | Pre-push    |
| E2E         | Playwright    | Priority 1 flows | CI/CD       |
| Visual      | Playwright    | Key pages        | Weekly      |
| Performance | Lighthouse CI | Core Web Vitals  | Deploy      |

---

**Результаты (после 3 месяцев):**

📊 **Metrics:**

- Bugs in production: 15-20 → **3-5 per sprint** (↓ 70%)
- Test coverage: 30% → **82%** (↑ 173%)
- QA manual testing time: 40 hours → **10 hours** (↓ 75%)
- Hotfixes: 4-5/month → **1/month** (↓ 80%)
- Time to fix bug: 2 days → **4 hours** (↓ 75%)

💰 **Business Impact:**

- Меньше production incidents = лучше customer experience
- QA может фокусироваться на exploratory testing
- Быстрее release cycle (2 weeks → 1 week)
- Team confidence ↑ → больше features delivered

---

**Чему я научился:**

✅ **Start small:** E2E для топ-3 flows дает 80% value  
✅ **Automate early:** Waiting = накапливается technical debt  
✅ **Make it easy:** Если писать тесты сложно → никто не будет  
✅ **Team buy-in:** Показал metrics → все захотели тестировать  
✅ **CI/CD critical:** Automated checks = consistency

---

## 🔧 2. Пример рефакторинга legacy кода

### Кейс: 1500-строчный монолитный компонент UserDashboard

**Ситуация:**

- Dashboard для user profile в Next.js app
- Один файл: `UserDashboard.jsx` - **1547 строк** 😱
- Все в одном компоненте:
  - Profile info
  - Order history (pagination)
  - Wishlist
  - Address management
  - Payment methods
  - Settings
  - Notifications

**Проблемы:**

```typescript
// UserDashboard.jsx (упрощенный пример ужаса)
function UserDashboard() {
  const [user, setUser] = useState(null)
  const [orders, setOrders] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [addresses, setAddresses] = useState([])
  const [cards, setCards] = useState([])
  const [settings, setSettings] = useState({})
  const [notifications, setNotifications] = useState([])
  const [activeTab, setActiveTab] = useState('profile')
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [isAddingAddress, setIsAddingAddress] = useState(false)
  const [selectedOrder, setSelectedOrder] = useState(null)
  // ... 20+ больше state variables

  useEffect(() => {
    // Fetch everything on mount 🐌
    fetchUser()
    fetchOrders()
    fetchWishlist()
    fetchAddresses()
    fetchCards()
    fetchSettings()
    fetchNotifications()
  }, [])

  // 50+ функций handlers здесь
  const handleEditProfile = () => { /* 50 строк */ }
  const handleSaveProfile = async () => { /* 80 строк */ }
  const handleDeleteAddress = async (id) => { /* 40 строк */ }
  // ...

  return (
    <div>
      {/* 1000+ строк JSX */}
      {activeTab === 'profile' && (
        // 200 строк profile формы
      )}
      {activeTab === 'orders' && (
        // 300 строк order history
      )}
      {/* и так далее... */}
    </div>
  )
}
```

**Что было плохо:**

- 🐢 Slow renders (весь компонент re-render при любом изменении)
- 🧪 Невозможно тестировать (один гигантский компонент)
- 🐛 Сложно найти баги (1500 строк для чтения)
- 👥 Merge conflicts постоянно (все работают в одном файле)
- ♻️ Duplication (логика fetch разбросана)

---

**Мой подход к рефакторингу:**

### Step 1: Добавил E2E тесты (Safety Net) - Неделя 1

```typescript
// tests/e2e/user-dashboard.spec.ts
test("can edit profile information", async ({ page }) => {
  await login(page);
  await page.goto("/dashboard");

  await page.click('[data-testid="edit-profile"]');
  await page.fill('[name="firstName"]', "John");
  await page.click('[data-testid="save-profile"]');

  await expect(page.locator('[data-testid="profile-name"]')).toContainText(
    "John",
  );
});

test("can view order history", async ({ page }) => {
  await login(page);
  await page.goto("/dashboard?tab=orders");

  await expect(page.locator('[data-testid="order-item"]')).toHaveCount(5);
});

// ... 10 больше E2E тестов для critical flows
```

**Почему это важно:** Могу уверенно рефакторить - если что-то сломается, тесты скажут!

---

### Step 2: Extracted Custom Hooks (Data Logic) - Неделя 2

**Before: все в компоненте**

**After: dedicated hooks**

```typescript
// hooks/useUserProfile.ts
export function useUserProfile() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      setIsLoading(true);
      const data = await fetchUser();
      setUser(data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (updates: Partial<User>) => {
    const updated = await updateUserAPI(user!.id, updates);
    setUser(updated);
  };

  return { user, isLoading, error, updateProfile, refetch: loadUser };
}

// hooks/useOrders.ts
export function useOrders() {
  // Аналогичный паттерн
}

// hooks/useWishlist.ts
export function useWishlist() {
  // Аналогичный паттерн
}
```

**Преимущества:**

- ✅ Reusable (можно использовать в других компонентах)
- ✅ Testable (можно тестировать отдельно)
- ✅ Single Responsibility (каждый hook одна ответственность)

**Unit tests для hooks:**

```typescript
// hooks/__tests__/useUserProfile.test.ts
import { renderHook, waitFor } from "@testing-library/react";
import { useUserProfile } from "../useUserProfile";

test("loads user on mount", async () => {
  const { result } = renderHook(() => useUserProfile());

  expect(result.current.isLoading).toBe(true);

  await waitFor(() => {
    expect(result.current.isLoading).toBe(false);
    expect(result.current.user).toEqual({ id: 1, name: "John" });
  });
});

test("updates profile successfully", async () => {
  const { result } = renderHook(() => useUserProfile());

  await waitFor(() => expect(result.current.user).toBeTruthy());

  await result.current.updateProfile({ name: "Jane" });

  expect(result.current.user?.name).toBe("Jane");
});
```

---

### Step 3: Component Decomposition - Неделя 3-4

**Разделил на 8 отдельных компонентов:**

```
app/dashboard/
  page.tsx (теперь 80 строк!)
  components/
    DashboardLayout.tsx
    ProfileSection/
      ProfileSection.tsx
      ProfileForm.tsx
      ProfileAvatar.tsx
    OrdersSection/
      OrdersSection.tsx
      OrderList.tsx
      OrderItem.tsx
      OrderDetails.tsx
    WishlistSection/
      WishlistSection.tsx
      WishlistItem.tsx
    AddressesSection/
      AddressesSection.tsx
      AddressForm.tsx
      AddressList.tsx
    PaymentSection/
      PaymentSection.tsx
      CardList.tsx
      AddCardForm.tsx
    SettingsSection/
      SettingsSection.tsx
      NotificationSettings.tsx
      PrivacySettings.tsx
```

**New Dashboard page:**

```typescript
// app/dashboard/page.tsx
'use client'

import { DashboardLayout } from './components/DashboardLayout'
import { ProfileSection } from './components/ProfileSection/ProfileSection'
import { OrdersSection } from './components/OrdersSection/OrdersSection'
import { WishlistSection } from './components/WishlistSection/WishlistSection'

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('profile')

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'profile' && <ProfileSection />}
      {activeTab === 'orders' && <OrdersSection />}
      {activeTab === 'wishlist' && <WishlistSection />}
      {/* ... */}
    </DashboardLayout>
  )
}
```

**Каждый section теперь отдельный:**

```typescript
// components/ProfileSection/ProfileSection.tsx (100 строк)
export function ProfileSection() {
  const { user, isLoading, updateProfile } = useUserProfile()
  const [isEditing, setIsEditing] = useState(false)

  if (isLoading) return <Skeleton />

  return (
    <section>
      <ProfileAvatar user={user} />

      {isEditing ? (
        <ProfileForm
          user={user}
          onSave={(data) => {
            updateProfile(data)
            setIsEditing(false)
          }}
          onCancel={() => setIsEditing(false)}
        />
      ) : (
        <ProfileDisplay
          user={user}
          onEdit={() => setIsEditing(true)}
        />
      )}
    </section>
  )
}
```

---

### Step 4: Performance Optimization - Неделя 5

**Problem:** Весь dashboard re-render при изменении любого tab

**Solution 1: React.memo для sections**

```typescript
// components/OrdersSection/OrdersSection.tsx
export const OrdersSection = React.memo(function OrdersSection() {
  const { orders, isLoading } = useOrders();

  console.log("OrdersSection rendered"); // Теперь рендерится только когда tab = orders!

  // ...
});
```

**Solution 2: Lazy loading для tabs**

```typescript
// app/dashboard/page.tsx
const OrdersSection = lazy(() => import('./components/OrdersSection/OrdersSection'))
const WishlistSection = lazy(() => import('./components/WishlistSection/WishlistSection'))

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState('profile')

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      <Suspense fallback={<Skeleton />}>
        {activeTab === 'profile' && <ProfileSection />}
        {activeTab === 'orders' && <OrdersSection />}
        {activeTab === 'wishlist' && <WishlistSection />}
      </Suspense>
    </DashboardLayout>
  )
}
```

**Solution 3: Data fetching only when needed**

```typescript
// hooks/useOrders.ts
export function useOrders(enabled = true) {
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (enabled) {
      // Fetch ТОЛЬКО когда tab active!
      loadOrders();
    }
  }, [enabled]);

  // ...
}

// Usage
function OrdersSection() {
  const isActive = useActiveTab() === "orders";
  const { orders } = useOrders(isActive); // ← Smart fetching!
}
```

---

**Результаты рефакторинга:**

📊 **Code Quality:**

- Lines of code: 1547 → **~900 total** (разделены на 15+ файлов)
- Largest file: 1547 строк → **120 строк**
- Cyclomatic complexity: 87 → **avg 5 per file**
- Test coverage: 0% → **85%**

⚡ **Performance:**

- Initial render: 850ms → **280ms** (↓ 67%)
- Tab switch: 320ms → **45ms** (↓ 86%)
- Bundle size: 285KB → **180KB** (↓ 37%)
- Time to Interactive: 3.2s → **1.4s** (↓ 56%)

👥 **Developer Experience:**

- Merge conflicts: 8/sprint → **0-1/sprint**
- Time to add feature: 3 days → **1 day**
- New dev onboarding: "сложно" → "понятно"
- Code review time: 2+ hours → **30 min**

---

**Lessons Learned:**

✅ **Safety first:** E2E тесты перед рефакторингом = уверенность  
✅ **Incremental approach:** Не переписывал все за раз  
✅ **Extract logic first:** Hooks → потом components  
✅ **One responsibility:** Каждый файл делает одну вещь  
✅ **Performance matters:** Lazy loading + memo = huge improvement  
✅ **Document decisions:** ADR (Architecture Decision Record) для будущих devs

---

## ⚡ 3. Как решал Performance Issues

### Кейс: Медленная Product Listing Page (5+ секунд load)

**Ситуация:**

- E-commerce сайт - страница с 500 products
- Next.js 14 (Pages Router → миграция на App Router)
- Жалобы пользователей: "Сайт тупит", "Chrome freezes"
- Google Lighthouse: **Score 28/100** 😱

**Начальные симптомы:**

```
Load time: 5.2 seconds
Time to Interactive (TTI): 7.8 seconds
Largest Contentful Paint (LCP): 4.1s (должно быть <2.5s)
First Input Delay (FID): 380ms (должно быть <100ms)
Bundle size: 1.2MB (uncompressed)
```

---

**Debugging Process:**

### Step 1: Профилирование (Identify bottlenecks)

**Chrome DevTools Performance tab:**

```
Findings:
- 3.2s в "Scripting" (JavaScript execution)
- 1.8s в "Rendering" (layout thrashing)
- 2.1s в "Loading" (large images)
```

**React DevTools Profiler:**

```
ProductCard component:
- Отрендерен 500 раз на mount
- Каждый render: 12ms × 500 = 6000ms (6 секунд!)
- Причина: inline functions, no memoization
```

**Network tab:**

```
Проблемы:
- 500 product images загружаются (5MB total)
- Все загружаются сразу (no lazy loading)
- No image optimization (JPEG, не WebP)
- API response: 850KB JSON (no pagination!)
```

---

### Step 2: Quick Wins (Неделя 1)

#### Fix #1: Image Optimization

**Before:**

```tsx
<img src={product.imageUrl} alt={product.name} />
```

**After - Next.js Image component:**

```tsx
import Image from "next/image";

<Image
  src={product.imageUrl}
  alt={product.name}
  width={300}
  height={300}
  quality={75} // Уменьшил с 100
  loading="lazy" // Lazy load off-screen images
  placeholder="blur"
  blurDataURL={product.thumbnailDataUrl}
/>;
```

**Result:** Images size 5MB → **1.2MB** (↓ 76%)

---

#### Fix #2: Virtualization (Windowing)

**Before:** Рендерили все 500 products сразу

**After:** react-window (рендерим только visible items)

```typescript
import { FixedSizeGrid } from 'react-window'

function ProductGrid({ products }) {
  const Cell = ({ columnIndex, rowIndex, style }) => {
    const index = rowIndex * COLUMNS + columnIndex
    const product = products[index]

    if (!product) return null

    return (
      <div style={style}>
        <ProductCard product={product} />
      </div>
    )
  }

  return (
    <FixedSizeGrid
      columnCount={COLUMNS}
      columnWidth={250}
      height={800}
      rowCount={Math.ceil(products.length / COLUMNS)}
      rowHeight={350}
      width={1200}
    >
      {Cell}
    </FixedSizeGrid>
  )
}
```

**Result:**

- Initial render: 500 cards → **24 visible cards** only
- Render time: 6000ms → **180ms** (↓ 97%!)

---

#### Fix #3: Memoization

**Before - дорогие re-renders:**

```tsx
function ProductCard({ product }) {
  // ❌ Новая функция каждый render
  const handleAddToCart = () => {
    addToCart(product.id);
  };

  // ❌ Новый объект каждый render
  const priceData = {
    original: product.price,
    discount: product.price * 0.9,
    savings: product.price * 0.1,
  };

  return (
    <div onClick={handleAddToCart}>
      <Price data={priceData} />
    </div>
  );
}
```

**After - memoized:**

```tsx
const ProductCard = React.memo(function ProductCard({ product, onAddToCart }) {
  // ✅ Memoized calculation
  const priceData = useMemo(
    () => ({
      original: product.price,
      discount: product.price * 0.9,
      savings: product.price * 0.1,
    }),
    [product.price],
  );

  // ✅ Stable callback
  const handleAddToCart = useCallback(() => {
    onAddToCart(product.id);
  }, [product.id, onAddToCart]);

  return (
    <div onClick={handleAddToCart}>
      <MemoizedPrice data={priceData} />
    </div>
  );
});
```

**Result:** Re-renders ↓ 85%

---

### Step 3: Architectural Changes (Неделя 2-3)

#### Change #1: Server Components (App Router migration)

**Before (Client Component):**

```tsx
"use client";

export default function ProductsPage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // ❌ Client-side data fetching
    fetch("/api/products")
      .then((r) => r.json())
      .then(setProducts);
  }, []);

  return <ProductGrid products={products} />;
}
```

**After (Server Component):**

```tsx
// app/products/page.tsx - Server Component по умолчанию!
export default async function ProductsPage() {
  // ✅ Server-side data fetching
  const products = await fetchProducts();

  return <ProductGridClient products={products} />;
}

// components/ProductGridClient.tsx
("use client");
export function ProductGridClient({ products }) {
  // Только interactive часть на клиенте
  return <VirtualizedGrid products={products} />;
}
```

**Benefits:**

- HTML с products уже на сервере (лучше SEO)
- Меньше JavaScript bundle (fetch код теперь на сервере)
- Быстрее First Contentful Paint

---

#### Change #2: Pagination + Infinite Scroll

**Before:** Fetch 500 products сразу (850KB response)

**After:** Pagination (25 products per page)

```typescript
// app/products/page.tsx
export default async function ProductsPage({
  searchParams
}: {
  searchParams: { page?: string }
}) {
  const page = parseInt(searchParams.page || '1')
  const limit = 25

  const { products, totalPages } = await fetchProducts({
    page,
    limit
  })

  return (
    <>
      <ProductGridClient products={products} />
      <InfiniteScrollTrigger
        page={page}
        totalPages={totalPages}
      />
    </>
  )
}
```

**Infinite scroll client component:**

```tsx
"use client";

export function InfiniteScrollTrigger({ page, totalPages }) {
  const triggerRef = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting && page < totalPages) {
        // Load next page
        router.push(`/products?page=${page + 1}`, { scroll: false });
      }
    });

    if (triggerRef.current) {
      observer.observe(triggerRef.current);
    }

    return () => observer.disconnect();
  }, [page, totalPages]);

  return <div ref={triggerRef} style={{ height: 20 }} />;
}
```

**Result:**

- API response: 850KB → **42KB per page** (↓ 95%)
- Initial load: 5.2s → **1.8s** (↓ 65%)

---

#### Change #3: Bundle Optimization

**Before:**

```
Main bundle: 1.2MB
- moment.js: 280KB (used for 1 date format!)
- lodash: 180KB (used 3 functions)
- Full react-icons: 320KB (used 5 icons)
```

**After - Tree shaking & replacements:**

```typescript
// ❌ Before
import moment from "moment";
import _ from "lodash";
import * as Icons from "react-icons";

// ✅ After
import { formatDate } from "@/utils/date"; // Own 2KB util
import { debounce, groupBy } from "lodash-es"; // Named imports (tree-shakeable)
import { FiShoppingCart, FiHeart } from "react-icons/fi"; // Specific icons only
```

**webpack bundle analyzer results:**

```
Before: 1.2MB
After: 420KB (↓ 65%)
```

---

### Step 4: Caching Strategy (Неделя 4)

**Внедрил multi-layer caching:**

```typescript
// app/products/page.tsx
export const revalidate = 60 // ISR - revalidate каждые 60 сек

export default async function ProductsPage() {
  const products = await fetchProducts()
  // Products кэшируются статически, обновляются каждые 60 сек

  return <ProductGridClient products={products} />
}

// API layer - Redis cache
async function fetchProducts() {
  const cached = await redis.get('products:all')
  if (cached) return JSON.parse(cached)

  const products = await db.products.findMany()
  await redis.set('products:all', JSON.stringify(products), 'EX', 60)

  return products
}
```

---

**Финальные результаты:**

📊 **Performance Metrics:**

| Metric                  | Before | After  | Improvement |
| ----------------------- | ------ | ------ | ----------- |
| **Load Time**           | 5.2s   | 1.8s   | ↓ 65%       |
| **Time to Interactive** | 7.8s   | 2.1s   | ↓ 73%       |
| **LCP**                 | 4.1s   | 1.9s   | ↓ 54%       |
| **FID**                 | 380ms  | 45ms   | ↓ 88%       |
| **Bundle Size**         | 1.2MB  | 420KB  | ↓ 65%       |
| **Lighthouse Score**    | 28     | **92** | +229%       |

💰 **Business Impact:**

- Bounce rate: 45% → **28%** (↓ 38%)
- Conversion rate: 2.1% → **3.4%** (+62%)
- User satisfaction: ⭐ 3.2 → **4.6**
- Mobile users особенно довольны

🔧 **Technical Improvements:**

- ISR caching (каждые 60 сек revalidation)
- Server Components (less JS shipped)
- Image optimization (WebP, lazy loading)
- Virtualization (react-window)
- Bundle optimization (tree shaking)
- Pagination + infinite scroll

---

**What I Learned:**

✅ **Measure first:** Профилирование перед оптимизацией - не догадки!  
✅ **Low-hanging fruit:** Image optimization дало 30% improvement за 1 день  
✅ **Virtualization is magic:** Для длинных списков - must have  
✅ **Bundle auditing:** webpack-bundle-analyzer - регулярно проверять  
✅ **Server Components FTW:** Меньше JS = быстрее load  
✅ **User metrics matter:** Lighthouse score не все - real user experience важнее

---

## 👀 4. Опыт с Code Review

### Кейс: Team Lead - 5 Junior/Middle devs

**Контекст:**

- Команда 5 разработчиков (2 junior, 2 middle, 1 senior)
- Next.js проект - e-commerce
- Я делал ~15 code reviews в неделю
- Разные уровни experience → разные подходы needed

---

### Memorable Code Review #1: Over-Engineering от Junior Dev

**PR:** "Add loading spinner component"

**Мой первый response (что НЕ делать):**

```
❌ Плохой feedback:
"This is way too complicated. Please simplify."
```

**Почему плохо:**

- Не конструктивный
- Не объясняет КАК simplify
- Demotivating для junior

---

**Что реально было в PR:**

```typescript
// components/LoadingSpinner/LoadingSpinner.tsx (280 строк!)

interface LoadingSpinnerProps {
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'xxl'
  color?: 'primary' | 'secondary' | 'success' | 'danger' | 'warning' | 'info'
  variant?: 'border' | 'grow' | 'pulse' | 'dots' | 'bars' | 'ring'
  speed?: 'slow' | 'medium' | 'fast'
  thickness?: number
  label?: string
  fullscreen?: boolean
  overlay?: boolean
  overlayColor?: string
  overlayOpacity?: number
  position?: 'center' | 'top' | 'bottom' | 'left' | 'right'
  className?: string
  style?: CSSProperties
  // ... 10 more props
}

export function LoadingSpinner({
  size = 'md',
  color = 'primary',
  variant = 'border',
  speed = 'medium',
  thickness = 4,
  // ... 15 more destructured props
}: LoadingSpinnerProps) {
  // 150 строк логики для всех комбинаций variants
  // Complex calculations для размеров
  // 5 разных CSS animations

  return (
    <div
      className={/* 80 строк dynamic className logic */}
      style={/* 30 строк dynamic styles */}
    >
      {variant === 'border' && <BorderSpinner {...props} />}
      {variant === 'grow' && <GrowSpinner {...props} />}
      {variant === 'pulse' && <PulseSpinner {...props} />}
      {/* ... */}
    </div>
  )
}
```

**Проблемы:**

- Over-engineered для простого spinner
- YAGNI (You Aren't Gonna Need It) - 80% props никогда не будут использоваться
- Сложность maintenance
- Нет tests (как тестировать 20 props?)

---

**Мой правильный code review (конструктивный):**

````markdown
## 🎯 Overview

Hey! Спасибо за PR. Вижу что вложил много усилий в flexible component.
Есть несколько suggestions как сделать его simpler и easier to maintain.

## ✅ Что нравится

- Good TypeScript types
- Accessible (aria-label)
- Clean structure

## 🔄 Suggestions for Improvement

### 1. Simplify Props (YAGNI principle)

Currently: 20+ props  
Needed: Probably 3-5 для MVP

**Reasoning:** Let's start simple and add complexity only when needed.
Right now we only need spinner в 2 местах:

- Loading products (default size)
- Button loading state (small size)

**Recommended refactor:**

```typescript
interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg' // Начнем с 3 размеров
  className?: string         // Для кастомных стилей
  label?: string            // Accessibility
}

export function LoadingSpinner({
  size = 'md',
  className,
  label = 'Loading...'
}: LoadingSpinnerProps) {
  return (
    <div
      className={`spinner spinner-${size} ${className}`}
      role="status"
      aria-label={label}
    >
      <span className="spinner-border" />
    </div>
  )
}
```
````

**Benefits:**

- Легче понять (new devs)
- Легче тестировать
- Быстрее реализовать
- Можно расширить позже если нужно

### 2. Move Styles to CSS Module

280 строк inline logic → 20 строк component + CSS

```css
/* LoadingSpinner.module.css */
.spinner {
  display: inline-block;
  animation: spin 1s linear infinite;
}

.spinner-sm {
  width: 16px;
  height: 16px;
}
.spinner-md {
  width: 32px;
  height: 32px;
}
.spinner-lg {
  width: 48px;
  height: 48px;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
```

### 3. Add Tests

```typescript
// LoadingSpinner.test.tsx
test('renders with default size', () => {
  render(<LoadingSpinner />)
  expect(screen.getByRole('status')).toHaveClass('spinner-md')
})

test('renders with custom size', () => {
  render(<LoadingSpinner size="sm" />)
  expect(screen.getByRole('status')).toHaveClass('spinner-sm')
})
```

## 📚 Resources

- [YAGNI principle](https://link)
- [Component composition patterns](https://link)

## 💬 Let's Discuss

Thoughts? Happy to pair program если хочешь пройтись по рефакторингу вместе!

````

---

**Outcome:**

Dev response:
> "Oh, I see! I was trying to make it super flexible but didn't think about YAGNI. Makes sense to start simple. Let me refactor!"

Refactored PR:
- 280 строк → **35 строк**
- 20 props → **3 props**
- 0 tests → **5 tests**
- Approved ✅

**Learning moment для dev:**
- Start simple, extend when needed
- Over-engineering не впечатляет - solving real problems это
- Tests are part of definition of done

---

### Code Review Strategy

**Мой template для reviews:**

```markdown
## 🎯 High-Level Feedback
[Общее впечатление - позитивное открытие]

## ✅ What I Like
[Всегда начинай с позитива - builds confidence]

## 🔴 Blocking Issues (Must Fix)
[Критичные проблемы - security, bugs, performance]

## 🟡 Suggestions (Nice to Have)
[Улучшения но не критичные]

## 💡 Nitpicks (Optional)
[Style preferences - lowest priority]

## 📚 Learning Resources
[Ссылки на docs, статьи]

## 💬 Questions/Discussion
[Open-ended вопросы для collaboration]
````

---

**Категории которые я использую:**

**🔴 Blocking (Must fix перед merge):**

- Security уязвимости
- Breaking changes без migration
- Performance regressions
- Отсутствуют критичные тесты
- Баги в критичных путях

**🟡 Suggestions (Should fix):**

- Code duplication (DRY)
- Сложная логика (нужно упрощение)
- Отсутствует error handling
- Inconsistent naming
- Плохая структура компонентов

**💡 Nitpicks (Nice to have):**

- Minor style inconsistencies
- Лучшие имена переменных
- Комментарии для сложной логики
- TypeScript можно строже

---

### Реальные примеры хорошего Feedback

#### Example 1: Security Issue

````markdown
🔴 **Blocking: SQL Injection уязвимость**

Line 45:

```typescript
const query = `SELECT * FROM users WHERE email = '${email}'`;
```
````

**Issue:** Прямая интерполяция строк открывает SQL injection attack.

**How to exploit:**

```typescript
email = "'; DROP TABLE users; --";
// Result: SELECT * FROM users WHERE email = ''; DROP TABLE users; --'
```

**Fix:** Use parameterized queries:

```typescript
const query = "SELECT * FROM users WHERE email = $1";
const result = await db.query(query, [email]);
```

**Resources:**

- [OWASP SQL Injection Prevention](https://link)
- [Our security guidelines](https://link)

````

---

#### Example 2: Performance Concern

```markdown
🟡 **Suggestion: Проблема производительности с useEffect**

Lines 23-28:
```typescript
useEffect(() => {
  fetchAllProducts() // 500 products каждый render!
}, [filter]) // filter изменяется на каждое нажатие клавиши
````

**Issue:** Загрузка 500 products на каждое нажатие клавиши в filter = 50 requests пока печатаешь "laptop"

**Suggestion:** Добавить debounce

```typescript
const debouncedFilter = useDebounce(filter, 300);

useEffect(() => {
  fetchAllProducts(debouncedFilter);
}, [debouncedFilter]);
```

**Benefit:** 50 requests → 1 request (после typing completed)

**Example из codebase:** Посмотри `hooks/useDebounce.ts` в Task 1 🎯

````

---

#### Example 3: Code Quality

```markdown
💡 **Nitpick: Именование переменных**

Line 67:
```typescript
const x = data.filter(d => d.id > 10)
````

**Suggestion:** Более описательные имена

```typescript
const activeProducts = products.filter((product) => product.id > 10);
```

**Why:** Code читается в 10 раз больше чем пишется. Будущий ты (или коллеги) скажут спасибо!

Не блокирующее, но сделает код более maintainable. Твое решение! 👍

```

---

### Статистика из моих Code Reviews (3 месяца):

**Reviews done:** 187
**Average review time:** 22 минуты
**Follow-up needed:** 34% (64 PRs)

**Самые частые проблемы которые я находил:**
1. **Missing error handling** (42%)
2. **No tests** (38%)
3. **Performance issues** (23%)
4. **Security concerns** (8%)
5. **Over-engineering** (12%)

**Положительные результаты:**
- Team test coverage: 35% → **81%**
- Production bugs: 12/sprint → **3/sprint**
- Обмен знаниями через reviews
- Рост Junior devs (учились из feedback)

---

**Мои принципы Code Review:**

✅ **Be kind, be constructive**
✅ **Начинай с позитива**
✅ **Объясняй ПОЧЕМУ, не только ЧТО**
✅ **Предлагай решения, не только указывай проблемы**
✅ **Приводи примеры из codebase**
✅ **Ссылайся на ресурсы для обучения**
✅ **Различай blocking vs nice-to-have**
✅ **Будь открыт к обсуждению** (я не знаю всего!)

---

## 💪 5. Моя самая сложная задача

### Кейс: Real-time Collaborative Document Editor (как Google Docs)

**Контекст:**
- Startup product: collaborative markdown editor
- Requirements: Несколько пользователей редактируют ОДИН документ одновременно
- Видеть позиции курсора других пользователей real-time
- Разрешение конфликтов (если 2 users редактируют одну строку)
- Undo/Redo должно работать корректно
- Offline support (редактируй offline → sync когда online)

**Stack:**
- Next.js 14 App Router
- WebSocket (Socket.io)
- Operational Transformation (алгоритм для разрешения конфликтов)
- IndexedDB для offline хранения
- Yjs library (CRDT - Conflict-free Replicated Data Type)

---

### Почему это было сложно

**Problem #1: Разрешение конфликтов**

```

Сценарий:
User A: печатает "Hello" в позиции 0
User B: печатает "World" в позиции 0 (одновременно!)

Без разрешения конфликтов:
Финальный текст может быть: "HelloWorld" или "WorldHello" (непредсказуемо!)

Нужно: Детерминированное разрешение конфликтов

```

**Problem #2: Синхронизация курсора**

```

Курсор User A в позиции 5
User B вставляет "test" в позиции 3
→ Курсор User A должен переместиться на позицию 9!

Нужно: Transform cursor positions на основе операций

```

**Problem #3: Undo/Redo Stack**

```

User A: печатает "Hello" → undo → печатает "Hi"
User B: печатает "World" между операциями

Stack должен учитывать операции обоих users!

```

**Problem #4: Network Latency**

```

User A: печатает "a" → 50ms latency → server получает
User B: печатает "b" → 30ms latency → server получает первым!

Порядок на сервере ≠ порядок когда напечатано
Нужно: Operational Transformation

```

**Problem #5: Offline Mode**

```

User уходит offline → редактирует документ → возвращается online
Документ изменился пока был offline (другие users)
Нужно: Merge offline + online изменений без конфликтов

````

---

### Мой подход (6 недель работы)

#### Week 1-2: Research & POC

**Исследовал решения:**
1. **Operational Transformation (OT)** - Google Docs подход
2. **CRDT (Conflict-free Replicated Data Type)** - Современный подход
3. **ShareDB** - существующая библиотека (OT-based)
4. **Yjs** - существующая библиотека (CRDT-based)

**Решение: Yjs (CRDT)**

**Почему Yjs:**
- ✅ Не нужен центральный сервер (возможен P2P)
- ✅ Автоматическое разрешение конфликтов (алгоритм проверен)
- ✅ Offline-first (работает без сервера!)
- ✅ Battle-tested (используется Figma, Notion)
- ✅ TypeScript support

**Trade-off:** Кривая обучения (CRDT сложнее чем просто state sync)

---

#### Week 3-4: Core Implementation

**1. Document Sync Setup:**

```typescript
// lib/collaboration/useYjsDocument.ts
import * as Y from 'yjs'
import { WebsocketProvider } from 'y-websocket'

export function useYjsDocument(documentId: string) {
  const [doc] = useState(() => new Y.Doc())
  const [provider, setProvider] = useState<WebsocketProvider | null>(null)

  useEffect(() => {
    // Подключаемся к WebSocket серверу
    const wsProvider = new WebsocketProvider(
      'ws://localhost:1234',
      documentId,
      doc
    )

    setProvider(wsProvider)

    return () => {
      wsProvider.destroy()
    }
  }, [documentId, doc])

  return { doc, provider }
}
````

**2. Text Editor с Yjs:**

```typescript
// components/CollaborativeEditor.tsx
'use client'

import { useYjsDocument } from '@/lib/collaboration/useYjsDocument'
import { useEffect, useState } from 'react'

export function CollaborativeEditor({ documentId }: { documentId: string }) {
  const { doc, provider } = useYjsDocument(documentId)
  const [text, setText] = useState('')

  useEffect(() => {
    // Получаем shared text type из Yjs document
    const yText = doc.getText('content')

    // Наблюдаем за изменениями от других пользователей
    const observer = () => {
      setText(yText.toString())
    }

    yText.observe(observer)
    setText(yText.toString()) // Начальное значение

    return () => yText.unobserve(observer)
  }, [doc])

  const handleChange = (newText: string) => {
    const yText = doc.getText('content')

    // Вычисляем delta (что изменилось)
    const currentText = yText.toString()
    const delta = calculateDelta(currentText, newText)

    // Применяем изменения (Yjs сам обрабатывает разрешение конфликтов!)
    doc.transact(() => {
      yText.delete(delta.index, delta.deleted)
      yText.insert(delta.index, delta.inserted)
    })
  }

  return (
    <textarea
      value={text}
      onChange={(e) => handleChange(e.target.value)}
      className="w-full h-full"
    />
  )
}
```

**3. Синхронизация курсора:**

```typescript
// lib/collaboration/useAwareness.ts
import { Awareness } from "y-protocols/awareness";

export function useAwareness(provider: WebsocketProvider | null) {
  const [cursors, setCursors] = useState<Map<number, CursorState>>(new Map());

  useEffect(() => {
    if (!provider) return;

    const awareness = provider.awareness;

    // Слушаем обновления курсора от других пользователей
    const updateCursors = () => {
      const states = awareness.getStates();
      const cursorMap = new Map<number, CursorState>();

      states.forEach((state, clientId) => {
        if (clientId !== awareness.clientID) {
          cursorMap.set(clientId, {
            position: state.cursor?.position || 0,
            name: state.user?.name || "Anonymous",
            color: state.user?.color || "#888",
          });
        }
      });

      setCursors(cursorMap);
    };

    awareness.on("change", updateCursors);
    updateCursors();

    return () => awareness.off("change", updateCursors);
  }, [provider]);

  const updateMyCursor = useCallback(
    (position: number) => {
      if (!provider) return;

      provider.awareness.setLocalStateField("cursor", {
        position,
        updatedAt: Date.now(),
      });
    },
    [provider],
  );

  return { cursors, updateMyCursor };
}
```

**4. Отображение курсоров других пользователей:**

```typescript
// components/RemoteCursors.tsx
export function RemoteCursors({ cursors }: { cursors: Map<number, CursorState> }) {
  return (
    <>
      {Array.from(cursors.values()).map((cursor, index) => (
        <div
          key={index}
          className="absolute pointer-events-none"
          style={{
            left: `${cursor.position}px`,
            borderLeft: `2px solid ${cursor.color}`,
          }}
        >
          <div
            className="px-1 py-0.5 text-xs rounded"
            style={{ backgroundColor: cursor.color }}
          >
            {cursor.name}
          </div>
        </div>
      ))}
    </>
  )
}
```

---

#### Week 5: Offline Support

**Challenge:** Пользователь редактирует offline → нужно merge с online изменениями

**Solution: IndexedDB + Yjs persistence**

```typescript
// lib/collaboration/useOfflineSupport.ts
import { IndexeddbPersistence } from "y-indexeddb";

export function useOfflineSupport(doc: Y.Doc, documentId: string) {
  useEffect(() => {
    // Сохраняем Yjs document в IndexedDB
    const indexeddbProvider = new IndexeddbPersistence(documentId, doc);

    // Загружаем из IndexedDB при mount
    indexeddbProvider.on("synced", () => {
      console.log("Offline data loaded from IndexedDB");
    });

    return () => indexeddbProvider.destroy();
  }, [doc, documentId]);
}
```

**Как это работает:**

1. Пользователь редактирует offline → изменения сохраняются в IndexedDB
2. Пользователь возвращается online → данные из IndexedDB синхронизируются с Y.Doc
3. WebSocket подключается → Y.Doc синхронизируется с сервером
4. Yjs автоматически сливает offline + online изменения (магия CRDT!)

---

#### Week 6: Testing & Edge Cases

**Протестированные сценарии:**

1. **Одновременные правки:**

```typescript
test("handles simultaneous edits correctly", async () => {
  const doc1 = new Y.Doc();
  const doc2 = new Y.Doc();

  const text1 = doc1.getText("content");
  const text2 = doc2.getText("content");

  // User 1 печатает "Hello"
  text1.insert(0, "Hello");

  // User 2 печатает "World" (одновременно!)
  text2.insert(0, "World");

  // Синхронизируем документы
  const state1 = Y.encodeStateAsUpdate(doc1);
  Y.applyUpdate(doc2, state1);
  const state2 = Y.encodeStateAsUpdate(doc2);
  Y.applyUpdate(doc1, state2);

  // Оба документа должны сойтись к одному состоянию
  expect(text1.toString()).toBe(text2.toString());
});
```

2. **Network partition:**

```typescript
test("handles network partition and reconnection", async () => {
  // User 1 и User 2 редактируют пока disconnected
  // Потом переподключаются
  // Должно слиться без потери данных
});
```

3. **Undo/Redo с collaboration:**

```typescript
test("undo respects other users edits", async () => {
  // User 1: печатает "Hello" → undo
  // User 2: печатает "World" (во время User 1 undo)
  // Только текст User 1 должен отмениться, не User 2
});
```

---

### Challenges & Solutions

**Challenge 1: Race Conditions**

```typescript
// Проблема: Несколько пользователей сохраняют документ одновременно
// Решение: Yjs обрабатывает это автоматически (CRDT property)
// Каждая операция имеет уникальный ID (clientID + clock)
// Операции всегда сходятся к одному состоянию
```

**Challenge 2: Производительность больших документов**

```typescript
// Проблема: 10,000+ строк → медленный рендеринг
// Решение: Virtualization

import { VirtualizedEditor } from '@/components/VirtualizedEditor'

// Рендерим только видимые строки (как react-window)
<VirtualizedEditor
  lines={document.split('\n')}
  visibleLines={50}
/>
```

**Challenge 3: Синхронизация с БД**

```typescript
// Проблема: Как сохранить Yjs document в базу данных?
// Решение: Периодические снимки

setInterval(async () => {
  const update = Y.encodeStateAsUpdate(doc);
  const base64 = Buffer.from(update).toString("base64");

  await db.document.update({
    where: { id: documentId },
    data: {
      content: base64,
      updatedAt: new Date(),
    },
  });
}, 10000); // Каждые 10 секунд
```

**Challenge 4: WebSocket Масштабирование**

```typescript
// Проблема: 1 сервер → max 10k соединений
// Решение: Redis adapter для Socket.io

import { createAdapter } from "@socket.io/redis-adapter";

const pubClient = createClient({ url: "redis://localhost:6379" });
const subClient = pubClient.duplicate();

io.adapter(createAdapter(pubClient, subClient));

// Теперь можно масштабировать на несколько серверов
// Сообщения транслируются через Redis pub/sub
```

---

### Финальный результат

**Реализованные функции:**

✅ **Real-time collaboration** - несколько пользователей редактируют одновременно  
✅ **Cursor synchronization** - видишь где другие users  
✅ **Conflict resolution** - автоматический merge конфликтов  
✅ **Undo/Redo** - работает корректно с collaboration  
✅ **Offline support** - редактируй offline → sync online  
✅ **Performance** - virtualization для больших docs  
✅ **Presence** - видишь кто online (awareness)  
✅ **Auto-save** - каждые 10 сек снимок в БД

**Metrics:**

- Users tested: 50 одновременных пользователей редактируют
- Document size: протестировано до 50k строк
- Latency: <50ms для операций
- Conflict resolution: 100% success rate
- Offline sync: работало идеально
- Ноль инцидентов с потерей данных

**Demo video:** [Сделал demo для stakeholders]

---

### Чему я научился

✅ **CRDT > OT для современных приложений:** Легче offline support  
✅ **Yjs production-ready:** Экономит месяцы разработки  
✅ **Тестировать распределенные системы сложно:** Нужны специализированные инструменты  
✅ **WebSocket масштабирование требует планирования:** Redis adapter обязателен  
✅ **Производительность важна:** Virtualization необходима для больших docs  
✅ **Постепенная сложность:** Начал с простого POC → добавлял функции постепенно

**Самая сложная часть:** Понимание алгоритма CRDT (математика сложная!)  
**Самое награждающее:** Видеть 10 пользователей редактирующих один doc real-time без конфликтов 🎉

---

## 🐛 6. Мой самый интересный баг

### Кейс: "The Ghost Submission" - Form отправляется без клика по кнопке

**Ситуация:**

- E-commerce checkout форма (Next.js App Router)
- Жалобы пользователей: "Заказ отправился без меня!"
- Происходило случайно (~5% заказов)
- Не мог воспроизвести локально

---

### Начальное расследование

**Отчеты пользователей:**

```
"Я заполнял адрес доставки, нажал Enter чтобы перейти к следующему полю,
и вдруг заказ был размещен!"

"Я даже не заполнил платежную информацию, а заказ прошел!"

"Форма отправилась пока я еще печатал название города!"
```

**Паттерн:**

- Происходит когда нажимаешь Enter key
- Происходит в multi-step форме (шаг 1: доставка, шаг 2: оплата)
- Заказ создавался даже без информации об оплате

---

### Процесс отладки

**Step 1: Code Review**

```typescript
// app/checkout/CheckoutForm.tsx
'use client'

export function CheckoutForm() {
  const [step, setStep] = useState(1)

  return (
    <form onSubmit={handleSubmit}> {/* ⚠️ Подозрительно */}
      {step === 1 && (
        <ShippingForm onComplete={() => setStep(2)} />
      )}

      {step === 2 && (
        <PaymentForm />
      )}

      <button type="submit">Place Order</button> {/* Показывается только на шаге 2 */}
    </form>
  )
}
```

```typescript
// components/ShippingForm.tsx
export function ShippingForm({ onComplete }) {
  return (
    <>
      <input
        type="text"
        name="address"
        placeholder="Address"
      />

      <button onClick={onComplete}>
        Continue to Payment
      </button> {/* ⚠️⚠️⚠️ НАШЕЛ! */}
    </>
  )
}
```

---

### Объяснение бага

**Проблема:**

```html
<form onSubmit="{handleOrder}">
  <input name="address" />
  <button onClick="{goToNextStep}">Continue</button>
  <!-- Отсутствует type="button"! -->
</form>
```

**Что происходит:**

1. Пользователь заполняет поле адреса
2. Пользователь нажимает **Enter key** (думая что это перейдет к следующему полю)
3. Браузер по умолчанию: **Enter в input → клик по первой кнопке в форме**
4. Кнопка без `type="button"` → по умолчанию `type="submit"`
5. Форма отправляется → `handleSubmit` вызывается → **заказ размещен!** 💥

---

**HTML типы кнопок:**

```html
<button type="button">Просто кнопка (обычный клик)</button>
<button type="submit">Отправляет форму (по умолчанию если нет type!)</button>
<button type="reset">Сбрасывает поля формы</button>
```

**Тип по умолчанию это "submit" для кнопок внутри <form>!** 😱

---

### Почему это опасно

**Сценарий:**

```typescript
<form onSubmit={deleteUserAccount}>
  <input type="text" name="confirmation" placeholder="Введите DELETE" />
  <button onClick={cancel}>Cancel</button> {/* Отсутствует type="button" */}
</form>
```

**Пользователь печатает "DELETE", нажимает Enter → кнопка Cancel срабатывает как submit → аккаунт удален!** 💀

---

### Исправление

**Solution 1: Добавить type="button" явно**

```typescript
// components/ShippingForm.tsx
export function ShippingForm({ onComplete }) {
  return (
    <>
      <input
        type="text"
        name="address"
        placeholder="Address"
      />

      <button
        type="button" // ✅ Явный тип
        onClick={onComplete}
      >
        Continue to Payment
      </button>
    </>
  )
}
```

---

**Solution 2: Prevent default отправки формы**

```typescript
<form onSubmit={(e) => {
  e.preventDefault() // Всегда предотвращаем default
  handleSubmit(e)
}}>
```

---

**Solution 3: ESLint Rule (Предотвратить будущие баги)**

```json
// .eslintrc.json
{
  "rules": {
    "react/button-has-type": [
      "error",
      {
        "button": true,
        "submit": true,
        "reset": true
      }
    ]
  }
}
```

**Теперь ESLint будет выдавать ошибку:**

```typescript
<button onClick={fn}>Click</button>
// ❌ Error: Missing "type" attribute for button element
```

---

### Тестирование исправления

**Test 1: E2E тест для отлова регрессии**

```typescript
// tests/e2e/checkout.spec.ts
test("pressing Enter on shipping form should NOT submit order", async ({
  page,
}) => {
  await page.goto("/checkout");

  // Заполняем адрес доставки
  await page.fill('[name="address"]', "123 Main St");

  // Нажимаем Enter (симулируем поведение пользователя)
  await page.press('[name="address"]', "Enter");

  // Должен перейти к шагу 2 (оплата), НЕ отправить заказ
  await expect(page.locator("h2")).toContainText("Payment Information");

  // Заказ НЕ должен быть создан
  const orders = await db.order.count();
  expect(orders).toBe(0);
});
```

**Test 2: Unit тест для типа кнопки**

```typescript
// components/__tests__/ShippingForm.test.tsx
test('Continue button has type="button"', () => {
  render(<ShippingForm onComplete={jest.fn()} />)

  const button = screen.getByRole('button', { name: /continue/i })
  expect(button).toHaveAttribute('type', 'button')
})
```

---

### Влияние

**До исправления:**

- ~5% заказов размещено случайно
- Пользователи расстроены (приходилось отменять заказы)
- CS команда разбирается с жалобами
- **Потеря дохода** (пользователи не делали повторный заказ после отмены)

**После исправления:**

- 0 случайных отправок
- Лучше UX
- Жалобы в CS ↓
- Добавили ESLint правило → предотвратили 3 похожих бага в следующем спринте!

---

### Чему я научился

✅ **HTML defaults коварны:** Кнопка по умолчанию type="submit" в формах  
✅ **Поведение Enter key:** Отправляет форму кликом по первой кнопке  
✅ **E2E тесты ловят это:** Unit тесты не поймали бы взаимодействие  
✅ **Linting предотвращает это:** ESLint правило = проактивная профилактика  
✅ **Отчеты пользователей это данные:** Паттерн "нажатие Enter" был подсказкой  
✅ **Воспроизведение в production-like окружении:** Localhost не показывал проблему (другие данные)

---

**Best practice теперь:**

```typescript
// Всегда явные типы кнопок
<button type="button">Обычное действие</button>
<button type="submit">Отправить форму</button>

// Или использовать <button> вне <form> когда не отправляем
```

---

## 🎤 Как использовать эти примеры на собеседовании

### STAR Method (Situation, Task, Action, Result)

**Interviewer:** "Расскажите о времени когда вы улучшили качество кода"

**Твой ответ (используя кейс #1 - Testing):**

**Situation:**  
"В e-commerce проекте было 30% test coverage, баги в production каждую неделю, QA тратила 40 часов на manual testing."

**Task:**  
"Мне поручили внедрить shift-left testing культуру и улучшить качество."

**Action:**  
"Сначала составил карту критичных flows (checkout, payment). Добавил E2E тесты для топ-3 flows с Playwright. Внедрил TDD для новых features. Обновил Definition of Done включить tests. Настроил CI/CD с автоматическим тестированием."

**Result:**  
"За 3 месяца: production bugs ↓ 70%, test coverage ↑ до 82%, QA manual testing time ↓ 75%, hotfixes ↓ 80%. Команда стала более уверенной в deployments."

---

**Key Points:**

✅ Конкретные цифры (70% снижение, 82% coverage)  
✅ Business impact (меньше багов, быстрее релизы)  
✅ Team impact (QA больше времени, devs увереннее)  
✅ Systematic approach (аудит → быстрые победы → изменение культуры)

---

## ✅ Final Checklist

**Перед собеседованием:**

- [ ] Перечитал все 6 кейсов
- [ ] Могу рассказать каждый через STAR method
- [ ] Знаю metrics/results для каждого
- [ ] Могу объяснить technical details если спросят
- [ ] Могу показать связь с job requirements (testing, performance, etc.)

**Во время собеседования:**

- [ ] Listen к вопросу (не спеши отвечать)
- [ ] Choose relevant кейс
- [ ] Use STAR структуру
- [ ] Mention specific технологии (Playwright, Yjs, etc.)
- [ ] Emphasize results (числа!)
- [ ] Show team collaboration
- [ ] Be honest про challenges

---

**Удачи! 🚀 Эти кейсы показывают senior-level thinking!**
