# ⚡ Performance Optimization Guide

> **Senior Frontend для Tricentis - Web Vitals, React Performance, Bundle Size**

---

## 🎯 Web Vitals - Core Metrics

Google использует эти метрики для ranking:

### LCP (Largest Contentful Paint)

**Что:** Время до визуализации наибольшего элемента  
**Цель:** < 2.5s  
**Плохо:** > 4s

```typescript
// Измерение
import { getLCP } from "web-vitals";

getLCP(console.log);
// { name: 'LCP', value: 1234, rating: 'good' }
```

**Как улучшить:**

- Optimize images (WebP, lazy loading)
- Preload critical resources (`<link rel="preload">`)
- Server-side rendering
- CDN для static assets

---

### FID (First Input Delay) → INP

**Что:** Время от клика до реакции  
**Цель:** < 100ms (FID) или < 200ms (INP)

**Как улучшить:**

- Code splitting (less JavaScript)
- Web Workers для heavy computations
- `requestIdleCallback` для non-critical tasks
- Debounce/throttle event handlers

---

### CLS (Cumulative Layout Shift)

**Что:** Насколько контент "прыгает" во время загрузки  
**Цель:** < 0.1  
**Плохо:** > 0.25

**Как улучшить:**

```html
<!-- ❌ Плохо -->
<img src="photo.jpg" />

<!-- ✅ Хорошо - размеры указаны -->
<img src="photo.jpg" width="400" height="300" />

<!-- or CSS -->
<img src="photo.jpg" style="aspect-ratio: 4/3; width: 100%" />
```

---

## ⚛️ React Performance

### 1. React.memo - Prevent Unnecessary Renders

```typescript
// ❌ Без memo - re-render на каждое изменение parent
function ListItem({ user }: { user: User }) {
  console.log('Render ListItem');
  return <div>{user.name}</div>;
}

// ✅ С memo - re-render только если props изменились
const ListItem = React.memo(({ user }: { user: User }) => {
  console.log('Render ListItem');
  return <div>{user.name}</div>;
});

// Parent component
function UsersList() {
  const [search, setSearch] = useState('');
  const users = useUsers();

  return (
    <>
      <input value={search} onChange={e => setSearch(e.target.value)} />
      {/* ListItem не re-render когда search меняется */}
      {users.map(user => <ListItem key={user.id} user={user} />)}
    </>
  );
}
```

---

### 2. useMemo - Expensive Calculations

```typescript
function ProductsList({ products }: { products: Product[] }) {
  const [sortBy, setSortBy] = useState('name');

  // ❌ Плохо - recalculate на каждый render
  const sorted = products.sort((a, b) => a[sortBy] > b[sortBy] ? 1 : -1);

  // ✅ Хорошо - memoize результат
  const sorted = useMemo(
    () => products.sort((a, b) => a[sortBy] > b[sortBy] ? 1 : -1),
    [products, sortBy] // Recalculate только когда меняются
  );

  return <>{sorted.map(p => <div key={p.id}>{p.name}</div>)}</>;
}
```

**Когда использовать useMemo:**

- ✅ Сложные вычисления (filtering 10000+ items)
- ✅ Создание objects/arrays которые передаются в memo components
- ❌ Простые операции (1+1) - overhead больше чем benefit

---

### 3. useCallback - Stable Function References

```typescript
function TodoList({ todos }: { todos: Todo[] }) {
  const [filter, setFilter] = useState('all');

  // ❌ Плохо - новая функция на каждый render
  const handleDelete = (id: number) => {
    deleteTodo(id);
  };

  // ✅ Хорошо - stable reference
  const handleDelete = useCallback((id: number) => {
    deleteTodo(id);
  }, []); // No dependencies = never changes

  return (
    <>
      {todos.map(todo => (
        {/* TodoItem.memo не re-render without reason */}
        <TodoItem key={todo.id} todo={todo} onDelete={handleDelete} />
      ))}
    </>
  );
}
```

---

### 4. Virtual Scrolling - Large Lists

```typescript
// Without virtualization: render 10000 items = slow! 🐌
<div>
  {items10000.map(item => <Item key={item.id} {...item} />)}
</div>

// With virtualization: render only visible (20) = fast! ⚡
import { useVirtualizer } from '@tanstack/react-virtual';

function VirtualList({ items }: { items: Item[] }) {
  const parentRef = React.useRef<HTMLDivElement>(null);

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 50, // Item height
  });

  return (
    <div ref={parentRef} style={{ height: '400px', overflow: 'auto' }}>
      <div style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map(virtualItem => (
          <div
            key={virtualItem.index}
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              transform: `translateY(${virtualItem.start}px)`,
            }}
          >
            <Item {...items[virtualItem.index]} />
          </div>
        ))}
      </div>
    </div>
  );
}
```

---

## 📦 Bundle Size Optimization

### 1. Code Splitting - Lazy Loading

```typescript
// ❌ Плохо - весь код загружается сразу
import AdminPanel from './AdminPanel';
import UserDashboard from './UserDashboard';

function App() {
  return user.isAdmin ? <AdminPanel /> : <UserDashboard />;
}

// ✅ Хорошо - lazy load только нужное
const AdminPanel = lazy(() => import('./AdminPanel'));
const UserDashboard = lazy(() => import('./UserDashboard'));

function App() {
  return (
    <Suspense fallback={<Spinner />}>
      {user.isAdmin ? <AdminPanel /> : <UserDashboard />}
    </Suspense>
  );
}
```

**Route-based splitting:**

```typescript
// Next.js App Router - автоматический code splitting!
app/
  page.tsx          → /
  about/page.tsx    → /about
  admin/page.tsx    → /admin
// Каждый route = отдельный bundle
```

---

### 2. Tree Shaking - Remove Dead Code

```typescript
// ❌ Плохо - импортирует весь lodash (70KB)
import _ from "lodash";
const unique = _.uniq(array);

// ✅ Хорошо - только нужная функция (5KB)
import uniq from "lodash/uniq";
const unique = uniq(array);

// or
import { uniq } from "lodash-es";
```

**Config для tree-shaking (Vite):**

```typescript
// vite.config.ts
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ["react", "react-dom"],
          utils: ["lodash-es", "date-fns"],
        },
      },
    },
  },
};
```

---

### 3. Bundle Analysis

```bash
# Webpack
npx webpack-bundle-analyzer dist/stats.json

# Vite
npm i -D rollup-plugin-visualizer
```

```typescript
// vite.config.ts
import { visualizer } from "rollup-plugin-visualizer";

export default {
  plugins: [visualizer({ open: true })],
};
```

**Что искать:**

- 🔴 Duplicate dependencies (bundle весь пакет 2 раза)
- 🔴 Unused code (импортировали, но не использовали)
- 🔴 Large libraries (moment.js → date-fns, lodash → lodash-es)

---

## 🖼️ Image Optimization

### 1. Format & Compression

```html
<!-- ❌ Плохо - PNG 2MB -->
<img src="photo.png" />

<!-- ✅ Хорошо - WebP 200KB -->
<img src="photo.webp" />

<!-- ✅ Еще лучше - responsive + format selection -->
<picture>
  <source srcset="photo.avif" type="image/avif" />
  <source srcset="photo.webp" type="image/webp" />
  <img src="photo.jpg" alt="Photo" />
</picture>
```

**Next.js автоматически:**

```tsx
import Image from "next/image";

<Image
  src="/photo.jpg"
  width={800}
  height={600}
  alt="Photo"
  priority={true} // Для above-the-fold
/>;
// Автоматически: WebP, responsive, lazy load
```

---

### 2. Lazy Loading

```html
<!-- Native lazy loading -->
<img src="photo.jpg" loading="lazy" />

<!-- Intersection Observer для custom logic -->
<script>
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        const img = entry.target;
        img.src = img.dataset.src; // Load image
        observer.unobserve(img);
      }
    });
  });

  document.querySelectorAll("img[data-src]").forEach((img) => {
    observer.observe(img);
  });
</script>
```

---

## 🔧 Webpack/Vite Optimization

### 1. Compression

```typescript
// vite.config.ts
import viteCompression from "vite-plugin-compression";

export default {
  plugins: [
    viteCompression({
      algorithm: "gzip",
      ext: ".gz",
    }),
    viteCompression({
      algorithm: "brotliCompress",
      ext: ".br",
    }),
  ],
};
```

### 2. Preloading

```html
<!-- Critical CSS -->
<link rel="preload" href="/styles/critical.css" as="style" />

<!-- Above-fold fonts -->
<link rel="preload" href="/fonts/Inter.woff2" as="font" crossorigin />

<!-- First route chunk -->
<link rel="modulepreload" href="/dist/Home.js" />
```

---

## 📊 Performance Monitoring

### 1. Lighthouse CI

```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [pull_request]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - run: npm ci && npm run build
      - run: npm install -g @lhci/cli
      - run: lhci autorun
```

```json
// lighthouserc.json
{
  "ci": {
    "assert": {
      "assertions": {
        "first-contentful-paint": ["error", { "maxNumericValue": 2000 }],
        "interactive": ["error", { "maxNumericValue": 3000 }],
        "performance": ["error", { "minScore": 0.9 }]
      }
    }
  }
}
```

---

### 2. Real User Monitoring (RUM)

```typescript
// Send Web Vitals to analytics
import { getCLS, getFID, getLCP } from "web-vitals";

function sendToAnalytics(metric) {
  fetch("/analytics", {
    method: "POST",
    body: JSON.stringify(metric),
  });
}

getCLS(sendToAnalytics);
getFID(sendToAnalytics);
getLCP(sendToAnalytics);
```

---

## 💡 Interview Answers

**Q: "Как оптимизировать React app с 100+ компонентами?"**

"1. **Profiling:** React DevTools Profiler → найти slow components 2. **React.memo:** компоненты которые часто re-render 3. **useMemo/useCallback:** для дорогих вычислений и callbacks 4. **Code splitting:** lazy load routes и heavy features 5. **Virtual scrolling:** для больших списков (1000+ items) 6. **Bundle analysis:** найти и заменить большие библиотеки"

---

**Q: "Web Vitals - что критично?"**

"Три основных:

- **LCP < 2.5s** - быстрая визуал изация контента
- **FID < 100ms** - быстрая реакция на клик
- **CLS < 0.1** - нет прыгания layout

LCP наиважнейшая для SEO. Оптимизация: WebP images, preload fonts, SSR, CDN."

---

**Q: "Bundle 5MB - как уменьшить?"**

"1. **Bundle analyzer** → найти большие пакеты 2. **Tree shaking** → lodash-es вместо lodash 3. **Code splitting** → lazy load routes 4. **Remove unused** → moment.js → date-fns (90% smaller) 5. **Compression** → gzip/brotli 6. **CDN** → для vendor libraries

Цель: Initial bundle < 200KB, Total < 1MB"

---

## 📚 Best Practices

1. **Measure first** - Profiler перед optimization
2. **React.memo** - для lists и slow components
3. **useMemo/useCallback** - когда expensive или props в memo
4. **Code splitting** - lazy routes + heavy features
5. **Virtual scrolling** - lists > 100 items
6. **WebP/AVIF** - images optimization
7. **Tree shaking** - lodash-es, date-fns (not moment)
8. **Bundle < 200KB** - initial load
9. **Lighthouse CI** - автоматический performance check
10. **RUM** - real user metrics (не только lab)

**Rule of Thumb:** "Premature optimization is evil" - сначала **measure**, потом optimize! 🎯
