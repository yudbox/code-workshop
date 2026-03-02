# Руководство по Оптимизации Производительности

## Обзор

Это руководство документирует стратегии оптимизации производительности, лучшие практики и реальные реализации для проекта европейских продуктовых сетей. Приложение обслуживает миллионы пользователей через несколько брендов, требуя строгих стандартов производительности для Web Vitals и пользовательского опыта.

---

## Содержание

1. [Метрики и Цели Производительности](#метрики-и-цели-производительности)
2. [Оптимизация Размера Бандла](#оптимизация-размера-бандла)
3. [Code Splitting и Lazy Loading](#code-splitting-и-lazy-loading)
4. [Паттерны Производительности React](#паттерны-производительности-react)
5. [Оптимизации Next.js](#оптимизации-nextjs)
6. [Оптимизация Изображений и Ресурсов](#оптимизация-изображений-и-ресурсов)
7. [Производительность GraphQL](#производительность-graphql)
8. [Мониторинг и Измерение](#мониторинг-и-измерение)

---

## 1. Метрики и Цели Производительности

### Цели Core Web Vitals

| **Метрика**                        | **Цель** | **Описание**                 |
| ---------------------------------- | -------- | ---------------------------- |
| **LCP** (Largest Contentful Paint) | < 2.5s   | Основной контент виден       |
| **FID** (First Input Delay)        | < 100ms  | Отзывчивость интерактивности |
| **CLS** (Cumulative Layout Shift)  | < 0.1    | Визуальная стабильность      |
| **FCP** (First Contentful Paint)   | < 1.8s   | Начальный рендер             |
| **TTI** (Time to Interactive)      | < 3.8s   | Полностью интерактивен       |

### Цели Размера Бандла

- **Начальный JS Бандл**: < 200 KB (gzipped)
- **Общий JS**: < 500 KB (gzipped)
- **CSS**: < 50 KB (gzipped)
- **Изображения**: WebP с адаптивными размерами

---

## 2. Оптимизация Размера Бандла

### Конфигурация Tree Shaking

```json
// package.json
{
  "sideEffects": ["./src/utils/dayjs.js", "*.css"]
}
```

**Почему:** Позволяет webpack устранить неиспользуемые экспорты, уменьшая размер бандла.

### Оптимизация Импортов

#### **❌ Плохо: Полный Импорт Библиотеки**

```javascript
import _ from 'lodash';
import { Button, Modal, Dropdown } from '@haldron/stellar';
```

#### **✅ Хорошо: Прямой Импорт**

```javascript
import debounce from 'lodash/debounce';
import throttle from 'lodash/throttle';
import { Button } from '@haldron/stellar/button';
import { Modal } from '@haldron/stellar/modal';
```

### Webpack Bundle Analyzer

```bash
# Анализ размера бандла
pnpm add -D webpack-bundle-analyzer
```

```javascript
// next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({
  // ... other config
});
```

```bash
# Запустить анализ
ANALYZE=true pnpm build

# Откроется в браузере интерактивная визуализация:
# - Размер каждого модуля
# - Размер сжатого (gzipped) vs исходного
# - Цветовое кодирование по размеру
```

**Что искать в Bundle Analyzer:**

- 🔴 **Большие библиотеки**: > 50KB gzipped (возможна замена или динамический импорт)
- 🟡 **Дублирование**: Одна и та же библиотека несколько раз (проблема versioning)
- 🟢 **Оптимальные модули**: < 20KB gzipped каждый
- 🔵 **Vendor chunks**: Должны быть отдельно от app code

#### Практический Пример Анализа

```bash
# 1. Соберите bundle с анализом
ANALYZE=true pnpm build

# 2. Найдите проблемы
# Пример вывода:
# ├─ node_modules
# │  ├─ moment (288 KB)           # 🔴 ПРОБЛЕМА: Слишком большой
# │  ├─ lodash (72 KB)            # 🟡 ВНИМАНИЕ: Можно оптимизировать
# │  ├─ react (45 KB)             # 🟢 ОК
# │  ├─ @haldron/stellar (120 KB) # 🟡 Проверить импорты

# 3. Оптимизируйте
# moment → dayjs (экономия ~280 KB)
# lodash → lodash/method (экономия ~60 KB)
# @haldron/stellar → прямые импорты (экономия ~80 KB)

# 4. Проверьте результат
ANALYZE=true pnpm build
# Новый bundle: -420 KB! 🎉
```

### Bundle Size Tracking в CI/CD

```json
// package.json
{
  "scripts": {
    "analyze": "ANALYZE=true pnpm build",
    "size": "bundlesize",
    "size:check": "bundlesize --enable-github-checks"
  },
  "bundlesize": [
    {
      "path": ".next/static/chunks/pages/**/*.js",
      "maxSize": "200 KB",
      "compression": "gzip"
    },
    {
      "path": ".next/static/chunks/framework-*.js",
      "maxSize": "50 KB",
      "compression": "gzip"
    },
    {
      "path": ".next/static/chunks/main-*.js",
      "maxSize": "30 KB",
      "compression": "gzip"
    },
    {
      "path": ".next/static/css/**/*.css",
      "maxSize": "50 KB",
      "compression": "gzip"
    }
  ]
}
```

```yaml
# .github/workflows/bundle-size.yml
name: Bundle Size Check

on: [pull_request]

jobs:
  bundle-size:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Install dependencies
        run: pnpm install

      - name: Build
        run: pnpm build

      - name: Check bundle size
        run: pnpm size:check
        env:
          CI: true

      - name: Comment PR
        uses: andresz1/size-limit-action@v1
        with:
          github_token: ${{ secrets.GITHUB_TOKEN }}
```

### Next.js Bundle Analysis Commands

```bash
# Детальный анализ production build
pnpm build

# Вывод покажет:
# Page                                       Size     First Load JS
# ┌ ○ /                                      5.2 kB          85 kB
# ├ ○ /404                                   194 B           80 kB
# ├ ○ /products                              15 kB          95 kB
# ├ ○ /products/[id]                         8.3 kB          88 kB
#
# λ  (Server)  server-side renders at runtime
# ○  (Static)  automatically rendered as static HTML
# ●  (SSG)     automatically generated as static HTML + JSON

# Размеры указаны для JavaScript (gzipped)
# First Load JS = shared bundles + page-specific bundle
```

### Динамические Импорты для Больших Зависимостей

```javascript
// ❌ Плохо: Статический импорт (добавляется в основной бандл)
import Quagga from 'quagga';

// ✅ Хорошо: Динамический импорт (отдельный chunk)
const BarcodeScanner = () => {
  const [Quagga, setQuagga] = useState(null);

  useEffect(() => {
    import('quagga').then((module) => {
      setQuagga(module.default);
    });
  }, []);

  return Quagga ? <Scanner quagga={Quagga} /> : <Loading />;
};
```

---

## 3. Code Splitting и Lazy Loading

### Code Splitting по Маршрутам (Next.js)

```javascript
// pages/products/[id].js
// Автоматически разделяется Next.js
export default function ProductPage() {
  return <ProductDetails />;
}
```

### Code Splitting на Уровне Компонентов

#### **Использование @loadable/component (Стандарт Проекта)**

```javascript
// Real example from haldron package.json
import loadable from '@loadable/component';

const ProductDetailsModal = loadable(() => import('@haldron/complex/product-details-modal'));

const ProductCard = ({ product }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div>
      <button onClick={() => setIsModalOpen(true)}>View Details</button>

      {isModalOpen && (
        <ProductDetailsModal product={product} onClose={() => setIsModalOpen(false)} />
      )}
    </div>
  );
};
```

**Почему @loadable/component:**

- Поддержка SSR (в отличие от React.lazy)
- Возможности предзагрузки
- Контроль loading fallback

#### **Предзагрузка при Hover**

```javascript
const HeavyComponent = loadable(() => import('./heavy-component'));

const TriggerButton = () => {
  const handleMouseEnter = () => {
    // Предзагрузить компонент при hover
    HeavyComponent.preload();
  };

  return <button onMouseEnter={handleMouseEnter}>Open Heavy Component</button>;
};
```

### Компоненты Ниже Сгиба (Below-the-Fold)

```javascript
import { useInView } from 'react-intersection-observer';

const LazyFooter = loadable(() => import('./footer'));

const Page = () => {
  const { ref, inView } = useInView({
    triggerOnce: true,
    rootMargin: '200px', // Загрузить за 200px до видимости
  });

  return (
    <div>
      <main>...</main>
      <div ref={ref}>{inView && <LazyFooter />}</div>
    </div>
  );
};
```

---

## 4. Паттерны Производительности React

### Мемоизация

#### **useMemo для Дорогих Вычислений**

```javascript
const ProductList = ({ products, filters }) => {
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => p.price >= filters.minPrice)
      .filter((p) => p.category === filters.category)
      .sort((a, b) => a.price - b.price);
  }, [products, filters]);

  return (
    <div>
      {filteredProducts.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
```

#### **useCallback для Обработчиков Событий**

```javascript
const ProductCard = ({ product, onAddToCart }) => {
  // ❌ Плохо: Создает новую функцию при каждом рендере
  const handleClick = () => {
    onAddToCart(product.id);
  };

  // ✅ Хорошо: Мемоизированная функция
  const handleClick = useCallback(() => {
    onAddToCart(product.id);
  }, [product.id, onAddToCart]);

  return <button onClick={handleClick}>Add to Cart</button>;
};
```

#### **React.memo для Чистых Компонентов**

```javascript
// Реальный пример из haldron
export const Button = React.memo(
  React.forwardRef(({ children, onClick, ...props }, ref) => {
    return (
      <ButtonContainer ref={ref} onClick={onClick} {...props}>
        {children}
      </ButtonContainer>
    );
  }),
);

// Перерендерится только при изменении props
```

### Виртуализация для Больших Списков

```javascript
import { FixedSizeList } from 'react-window';

const ProductListVirtualized = ({ products }) => {
  const Row = ({ index, style }) => (
    <div style={style}>
      <ProductCard product={products[index]} />
    </div>
  );

  return (
    <FixedSizeList height={600} itemCount={products.length} itemSize={120} width="100%">
      {Row}
    </FixedSizeList>
  );
};
```

### Debouncing & Throttling

```javascript
import debounce from 'lodash/debounce';
import throttle from 'lodash/throttle';

const SearchInput = () => {
  const [query, setQuery] = useState('');

  // Debounce search API call
  const debouncedSearch = useMemo(
    () =>
      debounce((value) => {
        fetchSearchResults(value);
      }, 300),
    [],
  );

  const handleChange = (e) => {
    const value = e.target.value;
    setQuery(value);
    debouncedSearch(value);
  };

  useEffect(() => {
    return () => {
      debouncedSearch.cancel();
    };
  }, [debouncedSearch]);

  return <input value={query} onChange={handleChange} />;
};
```

### Avoiding Inline Functions & Objects

```javascript
// ❌ Bad: Creates new object on every render
<ProductCard style={{ padding: 16 }} />

// ✅ Good: Define outside component
const cardStyle = { padding: 16 };
<ProductCard style={cardStyle} />

// ❌ Bad: Inline function breaks memoization
<Button onClick={() => console.log('click')} />

// ✅ Good: useCallback
const handleClick = useCallback(() => console.log('click'), []);
<Button onClick={handleClick} />
```

---

## 5. Next.js Optimizations

### Next.js Bundle Optimization

#### **modularizeImports для Оптимизации Импортов**

```javascript
// next.config.js
module.exports = {
  // Автоматическая оптимизация импортов из библиотек
  modularizeImports: {
    '@haldron/stellar': {
      transform: '@haldron/stellar/{{member}}',
    },
    lodash: {
      transform: 'lodash/{{member}}',
    },
    '@mui/material': {
      transform: '@mui/material/{{member}}',
    },
  },
};

// Теперь это:
import { Button, Modal } from '@haldron/stellar';

// Автоматически преобразуется в:
import Button from '@haldron/stellar/button';
import Modal from '@haldron/stellar/modal';
```

#### **optimizePackageImports для Популярных Библиотек**

```javascript
// next.config.js
module.exports = {
  experimental: {
    // Оптимизирует импорты из популярных библиотек
    optimizePackageImports: ['@haldron/stellar', 'lodash', 'date-fns', 'lucide-react', 'recharts'],
  },
};
```

#### **SWC Минификация (Быстрее Terser)**

```javascript
// next.config.js
module.exports = {
  swcMinify: true, // Включено по умолчанию в Next.js 13+

  compiler: {
    // Удаление console.* в production
    removeConsole: {
      exclude: ['error', 'warn'],
    },

    // Оптимизация styled-components (если используется)
    styledComponents: {
      displayName: true,
      ssr: true,
      fileName: false,
      minify: true,
      transpileTemplateLiterals: true,
      pure: true,
    },
  },
};
```

#### **Отключение Source Maps в Production**

```javascript
// next.config.js
module.exports = {
  productionBrowserSourceMaps: false, // Экономит ~30-40% bundle size

  // Если нужны source maps только для monitoring (Sentry)
  webpack: (config, { dev, isServer }) => {
    if (!dev && !isServer) {
      config.devtool = 'hidden-source-map'; // Source map без ссылки в bundle
    }
    return config;
  },
};
```

#### **Output File Tracing (Уменьшение Docker Image)**

```javascript
// next.config.js
module.exports = {
  output: 'standalone', // Только необходимые файлы для production

  // Результат: .next/standalone содержит минимальный набор файлов
  // Уменьшает Docker image size на 200-300 MB
};
```

```dockerfile
# Dockerfile оптимизация
FROM node:18-alpine AS runner
WORKDIR /app

# Копируем только standalone build
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public

CMD ["node", "server.js"]
```

#### **Webpack Bundle Customization**

```javascript
// next.config.js
module.exports = {
  webpack: (config, { dev, isServer }) => {
    // Замена больших библиотек на легкие альтернативы
    if (!isServer) {
      config.resolve.alias = {
        ...config.resolve.alias,
        moment: 'dayjs', // dayjs в 33 раза меньше moment
      };
    }

    // Игнорировать ненужные локали (для date libraries)
    config.plugins.push(
      new webpack.IgnorePlugin({
        resourceRegExp: /^\.\/locale$/,
        contextRegExp: /moment$/,
      }),
    );

    return config;
  },
};
```

### Image Optimization

```javascript
import Image from 'next/image';

// ✅ Automatic optimization, lazy loading, WebP conversion
<Image
  src="/products/product-123.jpg"
  alt="Product name"
  width={400}
  height={300}
  placeholder="blur"
  blurDataURL={product.blurDataUrl}
  priority={isAboveFold} // Disable lazy loading for LCP images
/>;
```

### Font Optimization

```javascript
// pages/_app.js
import { Inter } from 'next/font/google';

const inter = Inter({
  subsets: ['latin'],
  display: 'swap', // Prevent FOIT (Flash of Invisible Text)
  preload: true,
});

export default function App({ Component, pageProps }) {
  return (
    <main className={inter.className}>
      <Component {...pageProps} />
    </main>
  );
}
```

### Third-Party Scripts Optimization

```javascript
import Script from 'next/script';

export default function Page() {
  return (
    <>
      {/* ❌ Плохо: Блокирует рендеринг */}
      <script src="https://connect.facebook.net/en_US/sdk.js" />

      {/* ✅ Хорошо: Оптимизированная загрузка */}

      {/* Стратегия 1: afterInteractive (default) - после гидратации */}
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"
        strategy="afterInteractive"
      />

      {/* Стратегия 2: lazyOnload - когда браузер не занят */}
      <Script
        src="https://connect.facebook.net/en_US/sdk.js"
        strategy="lazyOnload"
        onLoad={() => {
          console.log('Facebook SDK loaded');
        }}
      />

      {/* Стратегия 3: beforeInteractive - критичные скрипты */}
      <Script src="/scripts/polyfills.js" strategy="beforeInteractive" />

      {/* Inline scripts */}
      <Script id="analytics" strategy="afterInteractive">
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', 'GA_MEASUREMENT_ID');
        `}
      </Script>
    </>
  );
}
```

### CSS Optimization

#### **CSS Modules (Рекомендовано для Next.js)**

```javascript
// components/Button.module.css
.button {
  background: var(--color-primary);
  padding: 1rem 2rem;
}

.buttonLarge {
  composes: button;
  padding: 1.5rem 3rem;
}

// Button.jsx
import styles from './Button.module.css';

export const Button = ({ size = 'medium' }) => (
  <button className={size === 'large' ? styles.buttonLarge : styles.button}>
    Click me
  </button>
);

// Результат:
// - Автоматический code splitting CSS по компонентам
// - Scoped styles, нет конфликтов
// - Tree-shaking неиспользуемых стилей
```

#### **Critical CSS Extraction**

```javascript
// next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({
  // Next.js автоматически извлекает critical CSS
  // Дополнительная оптимизация через _document.js
});

// pages/_document.js
import Document, { Html, Head, Main, NextScript } from 'next/document';

class MyDocument extends Document {
  render() {
    return (
      <Html>
        <Head>
          {/* Critical CSS inline для LCP */}
          <style dangerouslySetInnerHTML={{ __html: this.props.criticalCss }} />
        </Head>
        <body>
          <Main />
          <NextScript />
        </body>
      </Html>
    );
  }
}

export default MyDocument;
```

#### **Styled Components Optimization (если используется)**

```javascript
// next.config.js
module.exports = {
  compiler: {
    styledComponents: {
      displayName: true,
      ssr: true,
      fileName: false,
      minify: true,
      transpileTemplateLiterals: true,
      pure: true, // Удаляет неиспользуемые стили
    },
  },
};

// babel.config.json (для дополнительной оптимизации)
{
  "plugins": [
    [
      "babel-plugin-styled-components",
      {
        "ssr": true,
        "displayName": true,
        "preprocess": false,
        "minify": true,
        "transpileTemplateLiterals": true,
        "pure": true
      }
    ]
  ]
}
```

### App Router Optimizations (Next.js 14+)

#### **Partial Prerendering (Experimental)**

```javascript
// next.config.js
module.exports = {
  experimental: {
    ppr: true, // Partial Prerendering
  },
};

// app/products/page.js
import { Suspense } from 'react';

export default function ProductsPage() {
  return (
    <div>
      {/* Статическая часть - prerender */}
      <header>
        <h1>Products</h1>
      </header>

      {/* Динамическая часть - stream после */}
      <Suspense fallback={<ProductListSkeleton />}>
        <ProductList />
      </Suspense>
    </div>
  );
}
```

#### **Server Actions для Меньшего Client Bundle**

```javascript
// app/actions.js
'use server';

export async function addToCart(productId) {
  // Выполняется на сервере - не добавляется в client bundle
  const db = await connectToDatabase();
  await db.cart.insert({ productId, userId: getCurrentUser() });
  revalidatePath('/cart');
}

// app/components/AddToCartButton.jsx
('use client');

import { addToCart } from '../actions';

export function AddToCartButton({ productId }) {
  return <button onClick={() => addToCart(productId)}>Add to Cart</button>;
}

// Результат: Вся логика работы с БД на сервере, меньше JS на клиенте
```

#### **Route Groups для Shared Layouts (без nested routes)**

```
app/
  (marketing)/
    layout.js      # Shared layout для marketing
    page.js        # /
    about/page.js  # /about
  (shop)/
    layout.js      # Shared layout для shop
    products/page.js  # /products
    cart/page.js      # /cart

# Route groups не добавляются в URL
# Но позволяют разделить layouts и уменьшить bundle per route
```

### Edge Runtime Optimization

```javascript
// app/api/products/route.js
export const runtime = 'edge'; // Вместо 'nodejs'

export async function GET(request) {
  // Edge Runtime:
  // - Меньший cold start (~50ms vs ~500ms)
  // - Ограниченный Node.js API (нет fs, crypto)
  // - Меньший размер bundle

  const products = await fetch('https://api.example.com/products', {
    next: { revalidate: 60 }, // ISR на Edge
  });

  return Response.json(await products.json());
}
```

```javascript
// pages/api/products.js (Pages Router)
export const config = {
  runtime: 'edge',
};

export default async function handler(req) {
  // Edge Middleware - выполняется близко к пользователю
  const products = await fetchProducts();
  return new Response(JSON.stringify(products), {
    headers: {
      'content-type': 'application/json',
      'cache-control': 'public, s-maxage=60, stale-while-revalidate=300',
    },
  });
}
```

### API Routes Caching

```javascript
// pages/api/products/[id].js
export default function handler(req, res) {
  res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');

  const product = getProduct(req.query.id);
  res.status(200).json(product);
}
```

### Static Generation (SSG)

```javascript
// pages/products/[id].js
export async function getStaticProps({ params }) {
  const product = await fetchProduct(params.id);

  return {
    props: { product },
    revalidate: 3600, // Revalidate every hour (ISR)
  };
}

export async function getStaticPaths() {
  const products = await fetchTopProducts();

  return {
    paths: products.map((p) => ({ params: { id: p.id } })),
    fallback: 'blocking', // Generate other pages on-demand
  };
}
```

### Server Components (Next.js 14)

```javascript
// app/products/page.js (React Server Component)
async function ProductsPage() {
  const products = await fetchProducts(); // Runs on server

  return (
    <div>
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
```

---

## 6. Image & Asset Optimization

### Responsive Images

```javascript
<Image
  src="/products/product-123.jpg"
  alt="Product"
  width={800}
  height={600}
  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
  // Generates multiple sizes automatically
/>
```

### WebP with Fallback

```javascript
<picture>
  <source srcSet="/images/product.webp" type="image/webp" />
  <source srcSet="/images/product.jpg" type="image/jpeg" />
  <img src="/images/product.jpg" alt="Product" />
</picture>
```

### SVG Optimization

```bash
# optimize-svg.js (from project root)
# Uses svgo.config.js configuration
pnpm run optimize-svg
```

```javascript
// svgo.config.js
module.exports = {
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          removeViewBox: false,
          cleanupIds: false,
        },
      },
    },
    'removeDimensions',
    'removeXMLNS',
  ],
};
```

### Lazy Loading Images

```javascript
<img
  src="product.jpg"
  alt="Product"
  loading="lazy" // Native browser lazy loading
/>
```

---

## 7. GraphQL Performance

### Query Optimization

#### **Field Selection**

```javascript
// ❌ Bad: Over-fetching
const GET_PRODUCTS = gql`
  query GetProducts {
    products {
      id
      name
      description
      price
      images
      reviews
      specifications
      seller
      category
      # ... 20 more fields
    }
  }
`;

// ✅ Good: Request only needed fields
const GET_PRODUCTS = gql`
  query GetProducts {
    products {
      id
      name
      price
      imageUrl
    }
  }
`;
```

#### **Pagination**

```javascript
const GET_PRODUCTS = gql`
  query GetProducts($offset: Int!, $limit: Int!) {
    products(offset: $offset, limit: $limit) {
      items {
        id
        name
        price
      }
      totalCount
      hasMore
    }
  }
`;
```

#### **Fragment Caching**

```javascript
const PRODUCT_FRAGMENT = gql`
  fragment ProductFields on Product {
    id
    name
    price
    imageUrl
  }
`;

const GET_PRODUCTS = gql`
  query GetProducts {
    products {
      ...ProductFields
    }
  }
  ${PRODUCT_FRAGMENT}
`;

const GET_PRODUCT = gql`
  query GetProduct($id: ID!) {
    product(id: $id) {
      ...ProductFields
      description
      specifications
    }
  }
  ${PRODUCT_FRAGMENT}
`;
```

### Apollo Client Cache Configuration

```javascript
import { InMemoryCache } from '@apollo/client';

const cache = new InMemoryCache({
  typePolicies: {
    Query: {
      fields: {
        products: {
          keyArgs: ['categoryId', 'filters'],
          merge(existing = { items: [] }, incoming) {
            return {
              ...incoming,
              items: [...existing.items, ...incoming.items],
            };
          },
        },
      },
    },
    Product: {
      keyFields: ['id'],
    },
  },
});
```

### Batch Queries

```javascript
import { BatchHttpLink } from '@apollo/client/link/batch-http';

const link = new BatchHttpLink({
  uri: '/graphql',
  batchMax: 10, // Max 10 queries per batch
  batchInterval: 20, // Wait 20ms for batching
});
```

### Persisted Queries

```javascript
import { createPersistedQueryLink } from '@apollo/client/link/persisted-queries';
import { sha256 } from 'crypto-hash';

const persistedQueriesLink = createPersistedQueryLink({ sha256 });

// Sends hash instead of full query text
// Server responds with cached result or requests full query
```

---

## 8. Monitoring & Measurement

### Web Vitals Monitoring

```javascript
// pages/_app.js
import { useReportWebVitals } from 'next/web-vitals';

export function reportWebVitals(metric) {
  const { id, name, label, value } = metric;

  // Send to analytics
  if (typeof window !== 'undefined' && window.gtag) {
    window.gtag('event', name, {
      event_category: label === 'web-vital' ? 'Web Vitals' : 'Next.js custom metric',
      value: Math.round(name === 'CLS' ? value * 1000 : value),
      event_label: id,
      non_interaction: true,
    });
  }

  // Log in development
  if (process.env.NODE_ENV === 'development') {
    console.log(`[${name}]:`, value);
  }
}

export default function App({ Component, pageProps }) {
  useReportWebVitals(reportWebVitals);

  return <Component {...pageProps} />;
}
```

### Performance API

```javascript
// Measure custom timing
performance.mark('product-list-start');

// ... render products

performance.mark('product-list-end');
performance.measure('product-list-render', 'product-list-start', 'product-list-end');

const measure = performance.getEntriesByName('product-list-render')[0];
console.log(`Product list rendered in ${measure.duration}ms`);
```

### React DevTools Profiler

```javascript
import { Profiler } from 'react';

const onRenderCallback = (id, phase, actualDuration, baseDuration, startTime, commitTime) => {
  console.log(`${id} (${phase}) took ${actualDuration}ms`);
};

<Profiler id="ProductList" onRender={onRenderCallback}>
  <ProductList />
</Profiler>;
```

### Lighthouse CI

```yaml
# .github/workflows/lighthouse.yml
name: Lighthouse CI
on: [pull_request]

jobs:
  lighthouse:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - name: Run Lighthouse CI
        uses: treosh/lighthouse-ci-action@v9
        with:
          urls: |
            http://localhost:3000
            http://localhost:3000/products
          uploadArtifacts: true
          temporaryPublicStorage: true
```

### Bundle Size Monitoring

```json
// package.json
{
  "scripts": {
    "analyze": "ANALYZE=true next build",
    "size": "bundlesize"
  },
  "bundlesize": [
    {
      "path": ".next/static/**/*.js",
      "maxSize": "200kb"
    }
  ]
}
```

---

## Чеклист Производительности

### Время Сборки (Build Time)

- [ ] Tree shaking включен (`sideEffects` в package.json)
- [ ] Bundle analyzer проверен (`ANALYZE=true pnpm build`)
- [ ] Прямые импорты вместо barrel imports
- [ ] Динамические импорты для больших зависимостей
- [ ] `modularizeImports` настроен для библиотек компонентов
- [ ] Source maps отключены в production (`productionBrowserSourceMaps: false`)
- [ ] SWC minification включена (`swcMinify: true`)
- [ ] `removeConsole` настроен для production

### Bundle Size

- [ ] Размер начального бандла < 200 KB (gzipped)
- [ ] Общий размер JS < 500 KB (gzipped)
- [ ] CSS размер < 50 KB (gzipped)
- [ ] Замена больших библиотек (moment → dayjs)
- [ ] Игнорирование ненужных локалей
- [ ] Bundle size limits настроены (`bundlesize` в package.json)

### Runtime Performance

- [ ] React.memo для чистых компонентов
- [ ] useMemo для дорогих вычислений
- [ ] useCallback для обработчиков событий
- [ ] Виртуализация для длинных списков (1000+ элементов)
- [ ] Debounce/throttle для пользовательских вводов
- [ ] Избегайте inline functions и objects в render
- [ ] Error boundaries для graceful degradation

### Code Splitting

- [ ] Route-based splitting (автоматически в Next.js)
- [ ] Component-based splitting с @loadable/component
- [ ] Предзагрузка при hover для критичных компонентов
- [ ] Below-the-fold компоненты lazy loaded
- [ ] Intersection Observer для условной загрузки

### Next.js Специфичное

#### Изображения и Ресурсы

- [ ] `next/image` используется для всех изображений
- [ ] Правильные `width`, `height`, `sizes` указаны
- [ ] `priority` установлен для LCP изображений
- [ ] `placeholder="blur"` для улучшенного UX
- [ ] WebP формат с fallback

#### Шрифты

- [ ] `next/font` используется вместо `@import`
- [ ] `display: 'swap'` для предотвращения FOIT
- [ ] Только нужные subsets загружаются
- [ ] Font preloading включён

#### CSS

- [ ] CSS Modules используются для component styles
- [ ] Critical CSS извлечён и inline в `_document.js`
- [ ] Styled-components оптимизирован (если используется)
- [ ] Неиспользуемые стили удалены (tree-shaking)

#### Scripts

- [ ] `next/script` используется для third-party скриптов
- [ ] Правильная стратегия выбрана (`afterInteractive`, `lazyOnload`)
- [ ] Analytics скрипты загружаются `lazyOnload`
- [ ] Inline скрипты оптимизированы

#### Rendering Strategy

- [ ] Статическая генерация (SSG) где возможно
- [ ] ISR (Incremental Static Regeneration) для динамического контента
- [ ] `revalidate` правильно настроен
- [ ] Server Components используются (App Router)
- [ ] Server Actions вместо API routes где возможно
- [ ] Edge Runtime для API routes с низкой latency

#### Build Optimization

- [ ] `output: 'standalone'` для Docker deployment
- [ ] `swcMinify: true` включено
- [ ] `compiler.removeConsole` настроен
- [ ] `optimizePackageImports` для популярных библиотек

### GraphQL

- [ ] Выборка полей оптимизирована (только нужные)
- [ ] Пагинация реализована
- [ ] Query batching включен
- [ ] Конфигурация кэша проверена
- [ ] Fragment caching используется
- [ ] Persisted queries для популярных запросов

### Мониторинг

- [ ] Отслеживание Web Vitals (LCP, FID, CLS)
- [ ] Lighthouse CI в pipeline
- [ ] Лимиты размера бандла применены
- [ ] Performance API для custom timing
- [ ] React DevTools Profiler в development
- [ ] Error tracking настроен (Sentry/Datadog)
- [ ] Real User Monitoring (RUM) включён

### Caching Strategy

- [ ] API routes с правильными `Cache-Control` headers
- [ ] Static assets с long-term caching
- [ ] Service Worker для offline support (если нужно)
- [ ] CDN caching настроен
- [ ] Browser caching оптимизирован

---

## Ключевые Выводы

### Размер Бандла (Bundle Size)

1. **Tree Shaking**: Явное объявление `sideEffects` в package.json
2. **Прямые Импорты**: Избегайте barrel файлов для больших библиотек
3. **Code Splitting**: По маршрутам + по компонентам с @loadable/component
4. **modularizeImports**: Автоматическая оптимизация импортов из библиотек
5. **Source Maps**: Отключайте в production для уменьшения bundle на 30-40%
6. **Замена Библиотек**: moment → dayjs (33x меньше), full lodash → lodash/method
7. **SWC Minification**: Быстрее Terser на 7x, лучшее сжатие

### Производительность React

1. **Мемоизация**: React.memo, useMemo, useCallback стратегически (не везде!)
2. **Виртуализация**: Для списков с 1000+ элементами (react-window)
3. **Lazy Loading**: Компоненты ниже сгиба с Intersection Observer
4. **Избегайте**: Inline functions/objects, неконтролируемые перерендеры
5. **Error Boundaries**: Для предотвращения полного краша приложения

### Next.js Оптимизации

#### Изображения

1. **next/image**: Автоматическая WebP конвертация, lazy loading, sizing
2. **priority**: Для LCP изображений (above-the-fold)
3. **sizes**: Responsive sizing для правильного srcset
4. **placeholder="blur"**: Улучшенный UX при загрузке

#### Шрифты

1. **next/font**: Оптимизация Google/локальных шрифтов
2. **display: 'swap'**: Предотвращение FOIT (Flash of Invisible Text)
3. **preload**: Автоматический preload critical fonts

#### Scripts

1. **next/script**: Оптимизированная загрузка third-party скриптов
2. **strategy="lazyOnload"**: Для analytics, social widgets (низкий приоритет)
3. **strategy="afterInteractive"**: Для GTM, feature flags (средний приоритет)
4. **strategy="beforeInteractive"**: Только для критичных polyfills

#### CSS

1. **CSS Modules**: Scoped styles, автоматический code splitting
2. **Critical CSS**: Inline в \_document.js для faster FCP
3. **Styled Components**: Используй compiler optimization в next.config.js

#### Build & Deployment

1. **output: 'standalone'**: Минимальный production build (на 200-300MB меньше)
2. **swcMinify**: Быстрая минификация вместо Terser
3. **removeConsole**: Автоматическое удаление console.\* в production
4. **Edge Runtime**: Для API routes с низкой latency (~50ms cold start)

#### Rendering Strategy

1. **SSG + ISR**: Лучший вариант для большинства страниц
2. **Server Components**: Уменьшают client bundle (App Router)
3. **Server Actions**: Логика на сервере вместо API routes
4. **Partial Prerendering**: Статика + streaming динамики (experimental)

### GraphQL

1. **Выборка Полей**: Запрашивайте только нужные данные (избегайте over-fetching)
2. **Пагинация**: Cursor-based или offset (limit 20-50 items per page)
3. **Batching**: Уменьшайте network roundtrips (BatchHttpLink)
4. **Cache Configuration**: InMemoryCache с правильными typePolicies
5. **Fragment Caching**: Переиспользование общих полей
6. **Persisted Queries**: Отправка hash вместо полного query text

### Мониторинг

1. **Core Web Vitals**: LCP < 2.5s, FID < 100ms, CLS < 0.1
2. **Real User Monitoring**: Отслеживание реальной производительности
3. **Bundle Size Limits**: Автоматические CI checks с bundlesize
4. **Lighthouse CI**: Автоматизированные performance checks в PR
5. **Performance API**: Custom timing для критичных операций

### Приоритеты Оптимизации

#### Высокий Приоритет (Делать Всегда)

- ✅ Tree shaking и sideEffects
- ✅ next/image для всех изображений
- ✅ next/font для шрифтов
- ✅ SSG/ISR где возможно
- ✅ Code splitting по роутам
- ✅ Прямые импорты из библиотек

#### Средний Приоритет (Делать для Крупных Проектов)

- ⚠️ Component-level code splitting
- ⚠️ React.memo для дорогих компонентов
- ⚠️ GraphQL query batching
- ⚠️ Edge Runtime для API routes
- ⚠️ Webpack/bundle customization

#### Низкий Приоритет (Делать для Оптимизации Bottlenecks)

- 💡 Virtualization для длинных списков
- 💡 Service Workers для offline
- 💡 Persisted queries
- 💡 Custom webpack caching
- 💡 Micro-frontends

### Типичные Ошибки (Anti-Patterns)

❌ **Избыточная Мемоизация**: React.memo везде (overhead без выгоды)
❌ **Преждевременная Оптимизация**: Optimizing всё до измерения
❌ **Barrel Imports**: `import { Button } from '@lib'` для больших библиотек
❌ **Source Maps в Production**: Увеличивает bundle на 30-40%
❌ **Inline Styles**: `<div style={{...}}>` создаёт новый объект каждый рендер
❌ **Large Images без next/image**: Нет автоматической оптимизации
❌ **Moment.js**: 33x больше чем dayjs
❌ **Все Third-party Скрипты в Head**: Блокируют рендеринг

### Процесс Оптимизации

1. **Измерь**: Lighthouse, Web Vitals, Bundle Analyzer
2. **Определи Bottleneck**: Что именно медленно?
3. **Оптимизируй**: Применяй техники из этого гайда
4. **Проверь**: Re-measure и сравни с baseline
5. **Документируй**: Записывай результаты и решения
6. **Мониторь**: Continuous monitoring в production

---

**Следующее Руководство**: [Руководство по Доступности](./ACCESSIBILITY_GUIDE.md)
