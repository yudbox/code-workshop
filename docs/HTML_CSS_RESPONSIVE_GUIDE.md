# Руководство по HTML, CSS и Адаптивному Дизайну

## Обзор

Это руководство охватывает современные практики работы с HTML5, CSS3, адаптивной версткой и лучшие паттерны, используемые в проекте европейских продуктовых сетей. Проект обслуживает миллионы пользователей на различных устройствах, требуя строгих стандартов кроссбраузерной совместимости и responsive design.

---

## Содержание

1. [Semantic HTML5](#semantic-html5)
2. [CSS Методологии и Организация](#css-методологии-и-организация)
3. [Адаптивный Дизайн (Responsive Design)](#адаптивный-дизайн-responsive-design)
4. [Modern CSS Layout (Flexbox & Grid)](#modern-css-layout-flexbox--grid)
5. [CSS Variables и Theming](#css-variables-и-theming)
6. [CSS-in-JS (Styled Components)](#css-in-js-styled-components)
7. [Performance Best Practices](#performance-best-practices)
8. [Кроссбраузерная Совместимость](#кроссбраузерная-совместимость)

---

## 1. Semantic HTML5

### Почему Семантический HTML Важен?

**Аналогия с Книгой:**

Представьте, что вы пишете книгу. Есть два подхода:

**Плохой подход (только `<div>`):**

```
<div>Название книги</div>
<div>Глава 1</div>
<div>Параграф текста</div>
<div>Картинка</div>
<div>Подпись к картинке</div>
```

Это как написать книгу где всё — просто текст без форматирования. Читатель (браузер, поисковик, screen reader) не понимает, что важно, а что нет.

**Хороший подход (семантический HTML):**

```
<h1>Название книги</h1>
<h2>Глава 1</h2>
<p>Параграф текста</p>
<figure>
  <img>Картинка</img>
  <figcaption>Подпись</figcaption>
</figure>
```

Теперь структура понятна всем!

**Преимущества Семантического HTML:**

1. **SEO (Поисковая Оптимизация)** 📈
   - Google лучше понимает контент
   - Выше позиции в поиске
   - Rich snippets в результатах

2. **Accessibility (Доступность)** ♿
   - Screen readers правильно читают контент
   - Слепые пользователи могут навигировать
   - `<nav>` → "навигация", `<main>` → "основной контент"

3. **Maintainability (Поддержка)** 🛠️
   - Код легко читать
   - Структура понятна новым разработчикам
   - Быстрее находить баги

4. **Performance (Производительность)** ⚡
   - Браузер оптимизирует рендеринг
   - Меньше CSS для стилизации
   - Быстрее парсинг

**Таблица Сравнения:**

| Задача              | Без семантики              | Семантический HTML          |
| ------------------- | -------------------------- | --------------------------- |
| Навигация           | `<div class="navigation">` | `<nav>`                     |
| Основной контент    | `<div class="content">`    | `<main>`                    |
| Заголовки           | `<div class="title">`      | `<h1>`, `<h2>`              |
| Статья              | `<div class="article">`    | `<article>`                 |
| Картинка с подписью | `<div><img><div>`          | `<figure><img><figcaption>` |

**Реальный Пример Влияния:**

До семантического HTML:

```html
<div class="header"><!-- Screen reader: "группа" --></div>
```

После:

```html
<header><!-- Screen reader: "заголовок баннера, ориентир" --></header>
```

Слепой пользователь может нажать клавишу для перехода между ориентирами (`<header>`, `<nav>`, `<main>`, `<footer>`) — это как "телепортация" по странице!

### Структурные Элементы

Используйте семантические HTML5 элементы для правильной структуры документа:

```html
<!DOCTYPE html>
<html lang="ru">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Delhaize - Online Grocery</title>
    <meta name="description" content="Order groceries online with same-day delivery" />
  </head>
  <body>
    <!-- Главный заголовок и навигация -->
    <header>
      <nav aria-label="Main navigation">
        <ul>
          <li><a href="/products">Products</a></li>
          <li><a href="/deals">Deals</a></li>
          <li><a href="/cart">Cart</a></li>
        </ul>
      </nav>
    </header>

    <!-- Основной контент -->
    <main>
      <!-- Раздел с промо-баннерами -->
      <section aria-labelledby="promotions-heading">
        <h2 id="promotions-heading">Current Promotions</h2>
        <div class="promotions-grid">
          <!-- Промо карточки -->
        </div>
      </section>

      <!-- Раздел с продуктами -->
      <section aria-labelledby="products-heading">
        <h2 id="products-heading">Featured Products</h2>

        <!-- Отдельный продукт как article -->
        <article>
          <header>
            <h3>Organic Apples</h3>
          </header>
          <figure>
            <img src="apples.jpg" alt="Red organic apples" />
            <figcaption>Premium quality from local farms</figcaption>
          </figure>
          <p>Fresh, crisp organic apples perfect for snacking.</p>
          <footer>
            <p>Price: <data value="2.99">€2.99</data> per kg</p>
            <button type="button">Add to Cart</button>
          </footer>
        </article>
      </section>

      <!-- Боковая информация -->
      <aside aria-labelledby="tips-heading">
        <h2 id="tips-heading">Shopping Tips</h2>
        <p>Save more with our weekly deals!</p>
      </aside>
    </main>

    <!-- Подвал с доп. информацией -->
    <footer>
      <section aria-labelledby="contact-heading">
        <h2 id="contact-heading">Contact Us</h2>
        <address>
          Email: <a href="mailto:support@delhaize.be">support@delhaize.be</a><br />
          Phone: <a href="tel:+3212345678">+32 1 234 5678</a>
        </address>
      </section>

      <small>&copy; 2026 Ahold Delhaize. All rights reserved.</small>
    </footer>
  </body>
</html>
```

### Формы и Inputs

```html
<!-- Форма поиска с правильными типами и labels -->
<form role="search" action="/search" method="get">
  <label for="search-input">Search products</label>
  <input
    id="search-input"
    type="search"
    name="q"
    placeholder="Enter product name..."
    autocomplete="off"
    required
  />
  <button type="submit">Search</button>
</form>

<!-- Форма чекаута с различными типами inputs -->
<form action="/checkout" method="post">
  <fieldset>
    <legend>Delivery Information</legend>

    <!-- Text input -->
    <div>
      <label for="name">Full Name</label>
      <input
        type="text"
        id="name"
        name="name"
        autocomplete="name"
        required
        aria-describedby="name-help"
      />
      <small id="name-help">Enter your first and last name</small>
    </div>

    <!-- Email input -->
    <div>
      <label for="email">Email</label>
      <input
        type="email"
        id="email"
        name="email"
        autocomplete="email"
        required
        aria-invalid="false"
      />
    </div>

    <!-- Tel input -->
    <div>
      <label for="phone">Phone Number</label>
      <input
        type="tel"
        id="phone"
        name="phone"
        autocomplete="tel"
        pattern="[0-9]{10}"
        placeholder="0412345678"
      />
    </div>

    <!-- Date input -->
    <div>
      <label for="delivery-date">Delivery Date</label>
      <input type="date" id="delivery-date" name="deliveryDate" min="2026-02-21" max="2026-03-20" />
    </div>
  </fieldset>

  <fieldset>
    <legend>Delivery Options</legend>

    <!-- Radio buttons -->
    <div role="radiogroup" aria-labelledby="delivery-legend">
      <span id="delivery-legend">Choose delivery method:</span>

      <label>
        <input type="radio" name="delivery" value="standard" checked />
        Standard Delivery (Free)
      </label>

      <label>
        <input type="radio" name="delivery" value="express" />
        Express Delivery (+€5.99)
      </label>

      <label>
        <input type="radio" name="delivery" value="pickup" />
        Store Pickup (Free)
      </label>
    </div>

    <!-- Checkbox -->
    <label>
      <input type="checkbox" name="newsletter" />
      Subscribe to newsletter
    </label>
  </fieldset>

  <!-- Select dropdown -->
  <div>
    <label for="time-slot">Delivery Time Slot</label>
    <select id="time-slot" name="timeSlot" required>
      <option value="">Select a time slot</option>
      <option value="morning">Morning (8:00 - 12:00)</option>
      <option value="afternoon">Afternoon (12:00 - 18:00)</option>
      <option value="evening">Evening (18:00 - 21:00)</option>
    </select>
  </div>

  <!-- Textarea -->
  <div>
    <label for="notes">Delivery Notes</label>
    <textarea
      id="notes"
      name="notes"
      rows="4"
      maxlength="500"
      placeholder="Any special instructions for delivery..."
    ></textarea>
  </div>

  <button type="submit">Complete Order</button>
</form>
```

### Специальные HTML5 Элементы

```html
<!-- Details/Summary для accordion -->
<details>
  <summary>Product Ingredients</summary>
  <ul>
    <li>Organic wheat flour</li>
    <li>Water</li>
    <li>Sea salt</li>
  </ul>
</details>

<!-- Dialog для модальных окон (нативный) -->
<dialog id="cart-modal">
  <h2>Shopping Cart</h2>
  <p>Your cart has 3 items.</p>
  <button onclick="document.getElementById('cart-modal').close()">Close</button>
</dialog>

<!-- Time element -->
<p>
  Delivery scheduled for
  <time datetime="2026-02-25T14:00"> Tuesday, February 25th at 2:00 PM </time>
</p>

<!-- Progress bar -->
<label for="upload-progress">Upload progress:</label>
<progress id="upload-progress" value="70" max="100">70%</progress>

<!-- Meter для оценок -->
<label for="rating">Customer rating:</label>
<meter id="rating" min="0" max="5" value="4.5" low="2" high="4" optimum="5">
  4.5 out of 5 stars
</meter>

<!-- Mark для подсветки поисковых результатов -->
<p>
  Search results for "organic":
  <mark>Organic</mark> Apples are available in store.
</p>
```

---

## 2. CSS Методологии и Организация

### BEM (Block Element Modifier)

```css
/* Block - независимый компонент */
.product-card {
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 16px;
}

/* Element - часть блока */
.product-card__image {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.product-card__title {
  font-size: 18px;
  font-weight: 600;
  margin: 12px 0 8px;
}

.product-card__price {
  font-size: 20px;
  color: var(--color-primary);
}

.product-card__button {
  width: 100%;
  padding: 12px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

/* Modifier - вариация блока или элемента */
.product-card--featured {
  border-color: var(--color-primary);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.product-card--out-of-stock {
  opacity: 0.6;
}

.product-card__button--disabled {
  background: #ccc;
  cursor: not-allowed;
}
```

### CSS Modules (Используется в проекте)

```css
/* Button.module.css */
.button {
  padding: 12px 24px;
  border-radius: 4px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
}

/* Composition - переиспользование */
.buttonPrimary {
  composes: button;
  background: var(--color-primary);
  color: white;
}

.buttonPrimary:hover {
  background: var(--color-primary-dark);
}

.buttonSecondary {
  composes: button;
  background: transparent;
  border: 2px solid var(--color-primary);
  color: var(--color-primary);
}

.buttonLarge {
  composes: button;
  padding: 16px 32px;
  font-size: 18px;
}
```

```javascript
// Button.jsx
import styles from './Button.module.css';

export const Button = ({ variant = 'primary', size = 'medium', children }) => {
  const className = variant === 'primary' ? styles.buttonPrimary : styles.buttonSecondary;

  const sizeClass = size === 'large' ? styles.buttonLarge : '';

  return <button className={`${className} ${sizeClass}`.trim()}>{children}</button>;
};
```

### Организация CSS Файлов

```
styles/
├── base/
│   ├── reset.css          # CSS reset/normalize
│   ├── typography.css     # Типографика
│   └── variables.css      # CSS переменные
├── layout/
│   ├── grid.css           # Grid система
│   ├── container.css      # Container
│   └── spacing.css        # Margin/padding utilities
├── components/
│   ├── button.css
│   ├── card.css
│   └── modal.css
├── pages/
│   ├── home.css
│   ├── products.css
│   └── checkout.css
└── utilities/
    ├── visibility.css     # Show/hide utilities
    ├── text.css           # Text utilities
    └── colors.css         # Color utilities
```

---

## 3. Адаптивный Дизайн (Responsive Design)

### Что Такое Responsive Design?

**Проблема:**

```
2010 год: Все сидят за десктопами с мониторами 1024×768
2026 год:
  - iPhone 15 Pro: 393×852
  - iPad Pro: 1024×1366
  - Desktop: 1920×1080
  - Ultra-wide: 3440×1440
  - Fold-able phones: 280×653 → 717×1812 (раскладывается!)
```

**Как дизайнить для ВСЕХ этих устройств?**

**Плохой Подход (Fixed Width):**

```css
.website {
  width: 1200px; /* Фиксированная ширина */
}
```

**Что происходит:**

- На телефоне (393px): Контент обрезается, горизонтальный скролл 📱❌
- На ultra-wide (3440px): Огромные пустые поля слева/справа 🖥️😕

**Хороший Подход (Responsive):**

```css
.website {
  width: 100%; /* Адаптируется к экрану */
  max-width: 1440px; /* Не слишком широко */
  margin: 0 auto; /* Центрирование */
}
```

**Аналогия с Водой:**

Responsive design — это как вода:

- Налейте воду в узкий стакан → она принимает форму стакана
- Налейте в широкую тарелку → она растекается по тарелке
- Ваш контент должен быть как вода — адаптироваться к любому "сосуду" (экрану)

**3 Столпа Responsive Design:**

1. **Fluid Grid (Гибкая Сетка)** 🔲

   ```css
   /* Вместо: width: 300px */
   width: 33.333%; /* Относительная ширина */
   ```

2. **Flexible Images (Гибкие Изображения)** 🖼️

   ```css
   img {
     max-width: 100%;
     height: auto;
   }
   ```

3. **Media Queries (Медиа-запросы)** 📺
   ```css
   @media (max-width: 768px) {
     /* Стили для телефонов */
   }
   ```

**Mobile-First vs Desktop-First:**

**Desktop-First (Старый подход):**

```css
.card {
  width: 300px;
} /* Десктоп по умолчанию */

@media (max-width: 768px) {
  .card {
    width: 100%;
  } /* Адаптация для mobile */
}
```

❌ Проблема: Mobile загружает все desktop стили + override

**Mobile-First (Современный подход):**

```css
.card {
  width: 100%;
} /* Mobile по умолчанию */

@media (min-width: 768px) {
  .card {
    width: 300px;
  } /* Улучшение для desktop */
}
```

✅ Преимущество: Mobile загружает только нужное, desktop добавляет

**Статистика (Почему Mobile-First):**

```
Трафик e-commerce:
- 📱 Mobile: 65%
- 💻 Desktop: 30%
- 📟 Tablet: 5%

Первое впечатление:
- 53% пользователей уходят, если сайт грузится > 3 секунды
- Mobile пользователи более нетерпеливы
```

### Breakpoints (Из проекта)

```css
/* CSS Variables для breakpoints */
:root {
  --breakpoint-xs: 320px; /* Mobile portrait */
  --breakpoint-sm: 576px; /* Mobile landscape */
  --breakpoint-md: 768px; /* Tablet */
  --breakpoint-lg: 1024px; /* Desktop */
  --breakpoint-xl: 1280px; /* Large desktop */
  --breakpoint-xxl: 1440px; /* Extra large desktop */
}
```

### Mobile-First Подход

```css
/* Base styles - mobile по умолчанию */
.product-grid {
  display: grid;
  grid-template-columns: 1fr; /* Single column на mobile */
  gap: 16px;
  padding: 16px;
}

.product-card {
  padding: 12px;
}

.product-card__image {
  height: 200px;
}

/* Tablet - 768px+ */
@media (min-width: 768px) {
  .product-grid {
    grid-template-columns: repeat(2, 1fr); /* 2 columns */
    gap: 24px;
    padding: 24px;
  }

  .product-card {
    padding: 16px;
  }

  .product-card__image {
    height: 250px;
  }
}

/* Desktop - 1024px+ */
@media (min-width: 1024px) {
  .product-grid {
    grid-template-columns: repeat(3, 1fr); /* 3 columns */
    gap: 32px;
    padding: 32px;
  }

  .product-card__image {
    height: 300px;
  }
}

/* Large Desktop - 1280px+ */
@media (min-width: 1280px) {
  .product-grid {
    grid-template-columns: repeat(4, 1fr); /* 4 columns */
    max-width: 1440px;
    margin: 0 auto;
  }
}
```

### Адаптивная Типографика

**Проблема Фиксированных Размеров:**

```
Десктоп (1920px):              Mobile (393px):
┌────────────────────┐         ┌──────┐
│ Заголовок 48px     │         │Заголо│  ← 48px слишком большой!
│ Текст 16px         │         │вок 48│     Не влезает
│                    │         │px    │
│ Читается отлично! │         │Текст │  ← 16px слишком мелкий!
└────────────────────┘         │16px  │     Глаза устают
                               └──────┘
```

**Зачем Нужна Адаптивная Типографика?**

1. **Читабельность на Всех Устройствах** 📖
   - Desktop: Можно использовать крупный текст (пользователь далеко от экрана)
   - Mobile: Умеренный размер (экран близко к глазам)
   - Tablet: Средний размер (промежуточное расстояние)

2. **Thumb-Friendly (Для Touch)** 👍
   - Минимальный размер кликабельного элемента: **44×44px** (рекомендация Apple)
   - Минимальный размер текста для чтения: **16px** (чтобы браузер не зумил)
   - Оптимальная длина строки: **45-75 символов** (для комфортного чтения)

3. **Accessibility** ♿
   - Пользователи с плохим зрением могут увеличить текст
   - Fluid типографика адаптируется, не ломая layout

**Сравнение Подходов:**

| Подход             | Desktop (1920px)           | Mobile (393px)     | Проблемы                 |
| ------------------ | -------------------------- | ------------------ | ------------------------ |
| **Фиксированный**  | `font-size: 48px`          | `font-size: 48px`  | ❌ Огромный на mobile    |
| **Media Queries**  | `48px` → `@media` → `24px` | `24px`             | ⚠️ Резкий скачок размера |
| **Viewport Units** | `font-size: 2.5vw`         | `font-size: 2.5vw` | ❌ Неконтролируемый рост |
| **Fluid (clamp)**  | `clamp(24px, 2vw, 48px)`   | Плавно 24px→48px   | ✅ Идеально!             |

**Как Работает `clamp()`:**

```css
font-size: clamp(MIN, PREFERRED, MAX);
                 ↓       ↓        ↓
              Минимум  Идеал  Максимум
```

**Визуализация:**

```
Ширина экрана:    320px         768px        1920px
                   ↓              ↓             ↓
font-size:      24px ━━━━━━━ 36px ━━━━━━━ 48px
                   ↑              ↑             ↑
                  MIN         PREFERRED        MAX

На 320px: clamp выбирает 24px (MIN)
На 768px: clamp вычисляет 36px (PREFERRED)
На 1920px: clamp ограничивает 48px (MAX)
```

**Формула Вычисления Preferred Size:**

```
Предпочитаемый размер = BASE + (VIEWPORT_WIDTH * SCALE)

Пример: clamp(1rem, 0.9rem + 0.5vw, 1.5rem)
- BASE: 0.9rem
- SCALE: 0.5vw (0.5% от ширины viewport)

На 768px: 0.9rem + (768 * 0.005) = 0.9rem + 3.84px ≈ 1.14rem
На 1920px: 0.9rem + (1920 * 0.005) = 0.9rem + 9.6px = 1.5rem (ограничено MAX)
```

### Имплементация для Touch Приложений

```css
/* Touch-оптимизированная типографика */
:root {
  /* Body text - НИКОГДА не меньше 16px на mobile */
  --font-size-body: clamp(
    1rem,
    /* MIN: 16px - критично для iOS Safari */ 0.9rem + 0.5vw,
    /* PREFERRED: плавный рост */ 1.125rem /* MAX: 18px на больших экранах */
  );

  /* Headings с более агрессивным масштабированием */
  --font-size-h1: clamp(
    1.75rem,
    /* MIN: 28px на mobile (читаемо) */ 1.5rem + 2.5vw,
    /* PREFERRED: быстрый рост */ 3rem /* MAX: 48px на desktop */
  );

  --font-size-h2: clamp(1.5rem, /* 24px */ 1.2rem + 1.5vw, 2.25rem /* 36px */);

  --font-size-h3: clamp(1.25rem, /* 20px */ 1rem + 1vw, 1.875rem /* 30px */);

  /* UI элементы (кнопки, labels) */
  --font-size-button: clamp(
    1rem,
    /* 16px - минимум для touch target */ 0.95rem + 0.25vw,
    1.125rem /* 18px */
  );

  /* Small text (captions, footnotes) */
  --font-size-small: clamp(0.875rem, /* 14px - не меньше! */ 0.8rem + 0.375vw, 1rem /* 16px */);

  /* Touch-specific line heights */
  --line-height-tight: 1.25; /* Заголовки */
  --line-height-normal: 1.5; /* Mobile body text */
  --line-height-relaxed: 1.75; /* Desktop body text */
}

/* Применение для touch-устройств */
body {
  font-size: var(--font-size-body);
  line-height: var(--line-height-normal);

  /* Улучшение читабельности на mobile */
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* Заголовки с touch-оптимизацией */
h1 {
  font-size: var(--font-size-h1);
  line-height: var(--line-height-tight);
  margin-top: 0;
  margin-bottom: clamp(0.5rem, 2vw, 1.5rem);
}

h2 {
  font-size: var(--font-size-h2);
  line-height: var(--line-height-tight);
  margin-bottom: clamp(0.375rem, 1.5vw, 1.25rem);
}

h3 {
  font-size: var(--font-size-h3);
  line-height: 1.3;
  margin-bottom: clamp(0.25rem, 1vw, 1rem);
}

/* Body text с адаптивным line-height */
p {
  font-size: var(--font-size-body);
  line-height: var(--line-height-normal);
  max-width: 65ch; /* Оптимальная длина строки */
  margin-bottom: clamp(0.75rem, 2vw, 1.25rem);
}

/* Desktop: больше line-height для комфорта */
@media (min-width: 1024px) {
  p {
    line-height: var(--line-height-relaxed);
  }
}

/* Кнопки с touch-friendly размерами */
button,
.button {
  font-size: var(--font-size-button);
  min-height: 44px; /* iOS touch target */
  min-width: 44px;
  padding: clamp(0.5rem, 2vw, 0.75rem) clamp(1rem, 3vw, 1.5rem);
  line-height: 1.5;
}

/* Links с достаточным размером для тапа */
a {
  font-size: inherit;
  padding: 0.5rem 0.25rem;
  margin: -0.5rem -0.25rem;
  -webkit-tap-highlight-color: rgba(0, 0, 0, 0.1);
}

/* Small text */
small,
.text-small {
  font-size: var(--font-size-small);
  line-height: 1.4;
}

/* Caption text для изображений */
figcaption {
  font-size: var(--font-size-small);
  line-height: 1.4;
  margin-top: 0.5rem;
  color: var(--color-gray-600);
}
```

**Touch-специфичные Правила:**

```css
/* Правило 1: Минимум 16px для body text */
body {
  font-size: 16px; /* iOS Safari зумит если < 16px */
}

/* Правило 2: Touch targets минимум 44×44px */
.touch-target {
  min-width: 44px;
  min-height: 44px;
  padding: 12px;
}

/* Правило 3: Расстояние между targets минимум 8px */
.button-group {
  display: flex;
  gap: 8px;
}

/* Правило 4: Увеличенный line-height на mobile */
@media (max-width: 768px) {
  p {
    line-height: 1.6;
  }

  a {
    padding: 0.25rem 0;
    margin: -0.25rem 0;
  }
}
```

**Практический Пример: Product Card**

```css
.product-card {
  padding: clamp(1rem, 3vw, 1.5rem);
}

.product-card__title {
  font-size: clamp(1.125rem, 1rem + 0.625vw, 1.5rem);
  line-height: 1.3;
  margin-bottom: 0.5rem;
  padding: 0.25rem 0;
}

.product-card__price {
  font-size: clamp(1.25rem, 1.1rem + 0.75vw, 1.75rem);
  font-weight: 700;
  color: var(--color-primary);
  line-height: 1.2;
}

.product-card__description {
  font-size: clamp(0.875rem, 0.85rem + 0.25vw, 1rem);
  line-height: 1.6;
  color: var(--color-gray-700);
  max-width: 55ch;
}

.product-card__button {
  font-size: clamp(1rem, 0.95rem + 0.25vw, 1.125rem);
  min-height: 44px;
  padding: 0.75rem 1.5rem;
  font-weight: 600;
}
```

**Чеклист Адаптивной Типографики:**

- [ ] Body text минимум 16px на mobile
- [ ] Touch targets минимум 44×44px
- [ ] Line-height минимум 1.5 для body text
- [ ] Максимальная длина строки 65-75 символов
- [ ] Использование `clamp()` для плавных переходов
- [ ] Расстояние между touch targets минимум 8px
- [ ] Тестирование на реальных устройствах
- [ ] Проверка с увеличенным системным шрифтом
- [ ] Contrast ratio минимум 4.5:1 (WCAG AA)
- [ ] Нет горизонтального скролла при зуме 200%

````

### Адаптивные Изображения

```html
<!-- Picture element с разными источниками -->
<picture>
  <!-- WebP для modern browsers -->
  <source
    srcset="product-mobile.webp 1x, product-mobile@2x.webp 2x"
    type="image/webp"
    media="(max-width: 767px)"
  />
  <source
    srcset="product-desktop.webp 1x, product-desktop@2x.webp 2x"
    type="image/webp"
    media="(min-width: 768px)"
  />

  <!-- Fallback JPEG -->
  <source srcset="product-mobile.jpg 1x, product-mobile@2x.jpg 2x" media="(max-width: 767px)" />
  <source srcset="product-desktop.jpg 1x, product-desktop@2x.jpg 2x" media="(min-width: 768px)" />

  <!-- Fallback img -->
  <img src="product-desktop.jpg" alt="Organic Apples" width="800" height="600" loading="lazy" />
</picture>

<!-- Srcset для responsive изображений -->
<img
  src="product-800.jpg"
  srcset="
    product-400.jpg   400w,
    product-800.jpg   800w,
    product-1200.jpg 1200w,
    product-1600.jpg 1600w
  "
  sizes="
    (max-width: 767px) 100vw,
    (max-width: 1023px) 50vw,
    33vw
  "
  alt="Product"
  loading="lazy"
/>
````

### Container Queries (Modern)

```css
/* Container query - адаптация к размеру контейнера, не viewport */
.product-card-container {
  container-type: inline-size;
  container-name: product-card;
}

.product-card {
  display: flex;
  flex-direction: column;
}

/* Когда контейнер > 400px */
@container product-card (min-width: 400px) {
  .product-card {
    flex-direction: row;
  }

  .product-card__image {
    width: 40%;
  }

  .product-card__content {
    width: 60%;
  }
}
```

### Адаптивная Навигация

```css
/* Mobile menu */
.nav {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  background: white;
  z-index: 1000;
}

.nav__toggle {
  display: block;
  padding: 12px;
  background: none;
  border: none;
  cursor: pointer;
}

.nav__menu {
  display: none;
  position: absolute;
  top: 100%;
  left: 0;
  width: 100%;
  background: white;
  box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
}

.nav__menu--open {
  display: block;
}

.nav__list {
  list-style: none;
  padding: 0;
  margin: 0;
}

.nav__item {
  border-bottom: 1px solid #eee;
}

.nav__link {
  display: block;
  padding: 16px 20px;
  color: #333;
  text-decoration: none;
}

/* Desktop */
@media (min-width: 1024px) {
  .nav__toggle {
    display: none; /* Скрыть hamburger */
  }

  .nav__menu {
    display: flex !important; /* Всегда показывать */
    position: static;
    width: auto;
    box-shadow: none;
  }

  .nav__list {
    display: flex;
    gap: 8px;
  }

  .nav__item {
    border: none;
  }

  .nav__link {
    padding: 8px 16px;
  }
}
```

---

## 4. Modern CSS Layout (Flexbox & Grid)

### Эволюция CSS Layouts

**История Боли:**

```
1995-2005: Tables для layout
┌─────────────────────────┐
│ <table>                 │
│   <tr>                  │
│     <td>Header</td>     │ ❌ Семантически неправильно
│   </tr>                 │ ❌ Accessibility кошмар
│   <tr>                  │ ❌ Медленный рендеринг
│     <td>Content</td>    │
│   </tr>                 │
│ </table>                │
└─────────────────────────┘

2005-2015: Float + Clear
.column {
  float: left;            ❌ Hacky решение
  width: 33.333%;         ❌ Clearfix костыли
}                         ❌ Vertical centering = hell
.clearfix::after {...}

2015-2020: Flexbox
.container {
  display: flex;          ✅ Одномерный layout
}                         ✅ Centering легко
                          ⚠️ 2D layouts сложно

2020+: CSS Grid
.container {
  display: grid;          ✅ Двумерный layout
  grid-template-columns;  ✅ Мощный и гибкий
}                         ✅ Responsive без media queries
```

**Когда Использовать Что:**

**Flexbox = Одномерный (1D)**

```
Используйте для:
→ → → Горизонтальные списки (навигация)
↓     Вертикальные списки (sidebar меню)
↓     Центрирование элементов
↓     Распределение пространства
```

**Grid = Двумерный (2D)**

```
Используйте для:
┌─┬─┬─┐  Product grids
├─┼─┼─┤  Page layouts
├─┼─┼─┤  Сложные структуры
└─┴─┴─┘
```

**Аналогия:**

- **Flexbox** = Расставить книги на полке (одна линия)
- **Grid** = Шахматная доска (ряды И колонки)

**Combo Power:** Часто используют вместе!

```html
<div style="display: grid">
  <!-- Grid для overall layout -->
  <header style="display: flex">
    <!-- Flex для header items -->
    <logo />
    <nav style="display: flex" />
    <!-- Flex для menu items -->
    <actions />
  </header>

  <main style="display: grid">
    <!-- Grid для product cards -->
    <card style="display: flex" />
    <!-- Flex внутри каждой card -->
  </main>
</div>
```

### Flexbox Patterns

#### **Horizontal Centering**

```css
.center-horizontal {
  display: flex;
  justify-content: center;
}
```

#### **Vertical Centering**

```css
.center-vertical {
  display: flex;
  align-items: center;
  min-height: 100vh;
}
```

#### **Perfect Centering**

```css
.center-both {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 400px;
}
```

#### **Space Between Layout (Header)**

```css
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 24px;
}

.header__logo {
  /* Логотип слева */
}

.header__actions {
  display: flex;
  gap: 16px;
  /* Кнопки справа */
}
```

#### **Card Layout**

```css
.card {
  display: flex;
  flex-direction: column;
  height: 100%;
}

.card__image {
  flex-shrink: 0;
}

.card__content {
  flex: 1; /* Растягивается на доступное пространство */
  padding: 16px;
}

.card__footer {
  flex-shrink: 0;
  padding: 16px;
  border-top: 1px solid #eee;
}
```

#### **Equal Width Columns**

```css
.columns {
  display: flex;
  gap: 24px;
}

.column {
  flex: 1; /* Все колонки равной ширины */
}
```

#### **Wrapping Grid**

```css
.flex-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
}

.flex-grid__item {
  flex: 1 1 300px; /* Grow, shrink, base 300px */
  /* Автоматически переносится на новую строку */
}
```

### CSS Grid Patterns

#### **Basic Grid**

```css
.grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

/* Адаптивно */
@media (max-width: 1023px) {
  .grid {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 767px) {
  .grid {
    grid-template-columns: 1fr;
  }
}
```

#### **Auto-fit Grid (Responsive без media queries)**

```css
.auto-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}

/* Карточки автоматически подстраиваются под доступное пространство:
   - Широкий экран: 4-5 колонок
   - Средний: 2-3 колонки
   - Узкий: 1 колонка
   Всё без media queries! */
```

#### **Holy Grail Layout**

```css
.layout {
  display: grid;
  grid-template-areas:
    'header header header'
    'sidebar main aside'
    'footer footer footer';
  grid-template-columns: 200px 1fr 200px;
  grid-template-rows: auto 1fr auto;
  min-height: 100vh;
  gap: 16px;
}

.header {
  grid-area: header;
}

.sidebar {
  grid-area: sidebar;
}

.main {
  grid-area: main;
}

.aside {
  grid-area: aside;
}

.footer {
  grid-area: footer;
}

/* Mobile - stack vertically */
@media (max-width: 1023px) {
  .layout {
    grid-template-areas:
      'header'
      'main'
      'sidebar'
      'aside'
      'footer';
    grid-template-columns: 1fr;
  }
}
```

#### **Asymmetric Grid**

```css
.feature-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-auto-rows: 200px;
  gap: 16px;
}

.feature-card--large {
  grid-column: span 2;
  grid-row: span 2;
}

.feature-card--wide {
  grid-column: span 2;
}

.feature-card--tall {
  grid-row: span 2;
}
```

#### **Grid + Flexbox Combo**

```css
/* Grid для overall layout */
.products-section {
  display: grid;
  grid-template-columns: 250px 1fr;
  gap: 32px;
}

.filters {
  /* Sidebar filters */
}

.products {
  /* Flexbox для product cards */
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.product-card {
  flex: 1 1 calc(33.333% - 16px);
  min-width: 280px;
}
```

---

## 5. CSS Variables и Theming

### Зачем Нужны CSS Variables?

**Проблема Без Variables:**

```css
/* button.css */
.button {
  background: #e31837; /* Красный Delhaize */
  border: 1px solid #e31837;
}

.button:hover {
  background: #c00020; /* Темнее */
}

/* card.css */
.card {
  border: 1px solid #e31837;
}

/* badge.css */
.badge {
  background: #e31837;
}

/* 50+ файлов используют #e31837... */
```

**Что происходит, когда маркетинг решает изменить бренд-цвет?**

```
Маркетинг: "Давайте сменим красный на синий!"
Разработчик: "Нужно изменить 847 строк в 52 файлах..."
Время: 2 дня работы + тестирование
Риск: Пропустить несколько мест = баги
Результат: 😭
```

**Решение: CSS Variables**

```css
:root {
  --color-primary: #e31837; /* Одна строка! */
}

.button {
  background: var(--color-primary);
}
.card {
  border: 1px solid var(--color-primary);
}
.badge {
  background: var(--color-primary);
}
```

**Смена цвета бренда:**

```css
:root {
  --color-primary: #0070cd; /* Всё обновилось! */
}

Время: 10 секунд
Файлов изменено: 1
Риск: 0%
Результат: 🎉
```

**Аналогия с Переменными в Коде:**

```javascript
// ❌ Плохо - Magic numbers повсюду
function calculatePrice() {
  const tax = price * 0.21;
  const shipping = weight * 0.21;
  const total = subtotal * 1.21;
}
// Что если налог изменится на 19%? Менять 3 места!

// ✅ Хорошо - Одна переменная
const TAX_RATE = 0.21;
function calculatePrice() {
  const tax = price * TAX_RATE;
  const shipping = weight * TAX_RATE;
  const total = subtotal * (1 + TAX_RATE);
}
// Изменить налог? Одна строка!
```

CSS Variables работают точно так же!

**Преимущества CSS Variables:**

1. **DRY (Don't Repeat Yourself)** 🔁

   ```css
   /* Вместо копипасты значений */
   --spacing-base: 16px;
   margin: var(--spacing-base);
   ```

2. **Динамическое Изменение** 🎨

   ```javascript
   // Можно менять через JavaScript!
   document.documentElement.style.setProperty('--color-primary', '#0070cd');
   ```

3. **Наследование** 👨‍👩‍👧

   ```css
   .dark-section {
     --text-color: white; /* Дети наследуют */
   }
   ```

4. **Calc() Works!** 🧮
   ```css
   --spacing: 16px;
   margin: calc(var(--spacing) * 2); /* 32px */
   ```

**Real-World Пример: Dark Mode**

```css
/* Light mode (default) */
:root {
  --bg: white;
  --text: black;
}

/* Dark mode */
[data-theme='dark'] {
  --bg: black;
  --text: white;
}

/* Все компоненты автоматически адаптируются! */
body {
  background: var(--bg);
  color: var(--text);
}
```

Переключение темы:

```javascript
const toggleTheme = () => {
  const current = document.documentElement.getAttribute('data-theme');
  document.documentElement.setAttribute('data-theme', current === 'dark' ? 'light' : 'dark');
};
```

**Multi-Brand в Одной Кодовой Базе:**

Наш проект обслуживает 4 бренда:

- 🇧🇪 Delhaize (красный)
- 🇳🇱 Albert Heijn (синий)
- 🇷🇴 Mega Image (зелёный)
- 🇷🇸 Maxi (красный)

Без CSS Variables:

```
4 отдельные кодовые базы
4× усилий на разработку
4× усилий на поддержку
4× багов
```

С CSS Variables:

```css
/* Одна кодовая база! */
[data-brand='delhaize'] {
  --primary: #e31837;
}
[data-brand='albert'] {
  --primary: #0070cd;
}
[data-brand='mega-image'] {
  --primary: #00a651;
}
[data-brand='maxi'] {
  --primary: #e31837;
}
```

### Design Tokens (Из проекта)

```css
:root {
  /* Colors - Brand */
  --color-primary: #e31837;
  --color-primary-dark: #c00020;
  --color-primary-light: #ff4d5c;

  --color-secondary: #00a651;
  --color-accent: #ffb81c;

  /* Colors - Neutrals */
  --color-white: #ffffff;
  --color-black: #000000;
  --color-gray-50: #f9fafb;
  --color-gray-100: #f3f4f6;
  --color-gray-200: #e5e7eb;
  --color-gray-300: #d1d5db;
  --color-gray-400: #9ca3af;
  --color-gray-500: #6b7280;
  --color-gray-600: #4b5563;
  --color-gray-700: #374151;
  --color-gray-800: #1f2937;
  --color-gray-900: #111827;

  /* Colors - Semantic */
  --color-success: #10b981;
  --color-warning: #f59e0b;
  --color-error: #ef4444;
  --color-info: #3b82f6;

  /* Typography */
  --font-family-base: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-family-heading: 'Inter', sans-serif;
  --font-family-mono: 'Fira Code', 'Courier New', monospace;

  --font-size-xs: 0.75rem; /* 12px */
  --font-size-sm: 0.875rem; /* 14px */
  --font-size-base: 1rem; /* 16px */
  --font-size-lg: 1.125rem; /* 18px */
  --font-size-xl: 1.25rem; /* 20px */
  --font-size-2xl: 1.5rem; /* 24px */
  --font-size-3xl: 1.875rem; /* 30px */
  --font-size-4xl: 2.25rem; /* 36px */

  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  --line-height-tight: 1.25;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.75;

  /* Spacing */
  --spacing-1: 0.25rem; /* 4px */
  --spacing-2: 0.5rem; /* 8px */
  --spacing-3: 0.75rem; /* 12px */
  --spacing-4: 1rem; /* 16px */
  --spacing-5: 1.25rem; /* 20px */
  --spacing-6: 1.5rem; /* 24px */
  --spacing-8: 2rem; /* 32px */
  --spacing-10: 2.5rem; /* 40px */
  --spacing-12: 3rem; /* 48px */
  --spacing-16: 4rem; /* 64px */

  /* Border Radius */
  --radius-sm: 0.25rem; /* 4px */
  --radius-md: 0.5rem; /* 8px */
  --radius-lg: 0.75rem; /* 12px */
  --radius-xl: 1rem; /* 16px */
  --radius-full: 9999px; /* Fully rounded */

  /* Shadows */
  --shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
  --shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  --shadow-lg: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
  --shadow-xl: 0 20px 25px -5px rgba(0, 0, 0, 0.1);

  /* Transitions */
  --transition-fast: 150ms;
  --transition-base: 200ms;
  --transition-slow: 300ms;
  --transition-easing: cubic-bezier(0.4, 0, 0.2, 1);

  /* Z-index layers */
  --z-dropdown: 1000;
  --z-sticky: 1020;
  --z-fixed: 1030;
  --z-modal-backdrop: 1040;
  --z-modal: 1050;
  --z-toast: 1060;
  --z-tooltip: 1070;
}
```

### Dark Mode Support

```css
/* Light theme (default) */
:root {
  --bg-primary: var(--color-white);
  --bg-secondary: var(--color-gray-50);
  --text-primary: var(--color-gray-900);
  --text-secondary: var(--color-gray-600);
  --border-color: var(--color-gray-200);
}

/* Dark theme */
[data-theme='dark'] {
  --bg-primary: var(--color-gray-900);
  --bg-secondary: var(--color-gray-800);
  --text-primary: var(--color-white);
  --text-secondary: var(--color-gray-300);
  --border-color: var(--color-gray-700);
}

/* Automatic via prefers-color-scheme */
@media (prefers-color-scheme: dark) {
  :root:not([data-theme='light']) {
    --bg-primary: var(--color-gray-900);
    --bg-secondary: var(--color-gray-800);
    --text-primary: var(--color-white);
    --text-secondary: var(--color-gray-300);
    --border-color: var(--color-gray-700);
  }
}

/* Использование */
body {
  background: var(--bg-primary);
  color: var(--text-primary);
}

.card {
  background: var(--bg-secondary);
  border: 1px solid var(--border-color);
}
```

### Multi-brand Theming (Из проекта)

```css
/* Base theme */
:root {
  --brand-primary: #e31837;
  --brand-name: 'Delhaize';
}

/* Delhaize */
[data-brand='delhaize'] {
  --brand-primary: #e31837;
  --brand-secondary: #c00020;
}

/* Albert Heijn */
[data-brand='albert'] {
  --brand-primary: #0070cd;
  --brand-secondary: #005aa3;
}

/* Mega Image */
[data-brand='mega-image'] {
  --brand-primary: #00a651;
  --brand-secondary: #008541;
}

/* Maxi */
[data-brand='maxi'] {
  --brand-primary: #e31837;
  --brand-secondary: #c00020;
}

/* Использование */
.button-primary {
  background: var(--brand-primary);
}

.button-primary:hover {
  background: var(--brand-secondary);
}
```

---

## 6. CSS-in-JS (Styled Components)

### Базовое Использование (Из проекта)

```javascript
import styled from 'styled-components';

// Базовый styled component
export const Button = styled.button`
  padding: 12px 24px;
  background: var(--color-primary);
  color: white;
  border: none;
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: background var(--transition-base) var(--transition-easing);

  &:hover {
    background: var(--color-primary-dark);
  }

  &:focus {
    outline: 2px solid var(--color-primary);
    outline-offset: 2px;
  }

  &:disabled {
    background: var(--color-gray-300);
    cursor: not-allowed;
  }
`;

// Styled component с props
export const Card = styled.div`
  background: white;
  border-radius: var(--radius-lg);
  padding: var(--spacing-6);
  box-shadow: ${(props) => (props.$elevated ? 'var(--shadow-lg)' : 'var(--shadow-sm)')};
  border: ${(props) => (props.$bordered ? '1px solid var(--color-gray-200)' : 'none')};
`;

// Использование
<Card $elevated $bordered>
  <h2>Product Card</h2>
</Card>;
```

### CSS Helper и Variants

```javascript
import styled, { css } from 'styled-components';

// Переиспользуемый CSS block
const baseButtonStyles = css`
  padding: 12px 24px;
  border: none;
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-semibold);
  cursor: pointer;
  transition: all var(--transition-base) var(--transition-easing);
`;

// Button с вариантами
export const Button = styled.button`
  ${baseButtonStyles}

  /* Variants через props */
  ${(props) => {
    switch (props.$variant) {
      case 'primary':
        return css`
          background: var(--color-primary);
          color: white;

          &:hover {
            background: var(--color-primary-dark);
          }
        `;
      case 'secondary':
        return css`
          background: transparent;
          color: var(--color-primary);
          border: 2px solid var(--color-primary);

          &:hover {
            background: var(--color-primary);
            color: white;
          }
        `;
      case 'ghost':
        return css`
          background: transparent;
          color: var(--color-gray-700);

          &:hover {
            background: var(--color-gray-100);
          }
        `;
      default:
        return css`
          background: var(--color-gray-200);
          color: var(--color-gray-700);
        `;
    }
  }}
  
  /* Sizes */
  ${(props) =>
    props.$size === 'large' &&
    css`
      padding: 16px 32px;
      font-size: var(--font-size-lg);
    `}
  
  ${(props) =>
    props.$size === 'small' &&
    css`
      padding: 8px 16px;
      font-size: var(--font-size-sm);
    `}
  
  /* States */
  ${(props) =>
    props.$isLoading &&
    css`
      opacity: 0.6;
      cursor: wait;
    `}
  
  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
`;

// Использование
<Button $variant="primary" $size="large">
  Add to Cart
</Button>;
```

### Extending Components

```javascript
// Базовый button
const BaseButton = styled.button`
  padding: 12px 24px;
  border-radius: var(--radius-md);
  cursor: pointer;
`;

// Расширение с добавлением стилей
const PrimaryButton = styled(BaseButton)`
  background: var(--color-primary);
  color: white;
  border: none;
`;

const IconButton = styled(BaseButton)`
  padding: 8px;
  width: 40px;
  height: 40px;
  display: flex;
  align-items: center;
  justify-content: center;
`;
```

### Theming через ThemeProvider

```javascript
import { ThemeProvider } from 'styled-components';

const theme = {
  colors: {
    primary: '#e31837',
    secondary: '#00a651',
  },
  spacing: {
    small: '8px',
    medium: '16px',
    large: '24px',
  },
  breakpoints: {
    mobile: '768px',
    desktop: '1024px',
  },
};

// App wrapper
<ThemeProvider theme={theme}>
  <App />
</ThemeProvider>;

// Использование theme в компонентах
const Button = styled.button`
  padding: ${(props) => props.theme.spacing.medium};
  background: ${(props) => props.theme.colors.primary};

  @media (min-width: ${(props) => props.theme.breakpoints.mobile}) {
    padding: ${(props) => props.theme.spacing.large};
  }
`;
```

---

## 7. Performance Best Practices

### Почему CSS Performance Важен?

**Проблема: "CSS Не Может Быть Медленным, Правда?"**

Неправильно! Плохой CSS может убить производительность.

**Real-World Статистика:**

```
Amazon: 100ms задержки = -1% продаж
Google: 500ms медленнее = -20% трафика
Walmart: 1s быстрее = +2% конверсия

Ваш e-commerce сайт:
- Средний чек: €50
- 10,000 посетителей/день
- Конверсия: 2%

Без оптимизации CSS: 500ms загрузка
С оптимизацией: 200ms загрузка (-300ms)

Результат: +0.6% конверсия = +60 заказов/день
= +€3,000/день = +€1,095,000/год 💰
```

**Что Замедляет CSS:**

1. **Тяжёлые Селекторы** 🐌

   ```css
   /* ❌ ОЧЕНЬ медленно */
   div > div > div > p {
   } /* 4 уровня */
   [class*='btn'] {
   } /* Wildcard */
   * {
     box-sizing: border-box;
   } /* Все элементы! */

   почемумедленно: -Браузер проверяет КАЖДЫЙ элемент - Итерация сверху-вниз по DOM - 1000 элементов
     = 1000 проверок;
   ```

2. **Forced Reflow (Layout Thrashing)** ⚡

   ```javascript
   // ❌ КАТАСТРОФИЧЕСКИ медленно
   for (let i = 0; i < 1000; i++) {
     element.style.width = '100px';  // Принудительный layout
     const width = element.offsetWidth; // Чтение layout
     // Layout → Read → Layout → Read (1000 раз!)
   }

   Каждый layout = 10-50ms
   1000 layouts = 10-50 СЕКУНД! 💀
   ```

3. **Дорогие CSS Properties** 💸

   ```css
   /* Медленные свойства (вызывают layout): */
   width, height, padding, margin, border
   top, left, right, bottom
   font-size, line-height

   /* Быстрые свойства (GPU accelerated): */
   transform, opacity
   ```

**Как Браузер Рендерит CSS:**

```
1. Parse HTML → DOM tree
2. Parse CSS → CSSOM tree
3. Combine → Render tree
4. Layout (Calculate positions) ← МЕДЛЕННО! 🐌
5. Paint (Draw pixels)         ← МЕДЛЕННО! 🎨
6. Composite (Layers)          ← БЫСТРО! ⚡
```

**3 Стадии Рендеринга:**

**Layout (Reflow)** - Самый дорогой!

```css
/* Эти properties вызывают Layout: */
width: 200px; /* Нужно пересчитать все позиции */
margin-left: 10px;
padding: 20px;

время: ~10-50ms на пересчёт всей страницы;
```

**Paint** - Средняя стоимость

```css
/* Эти properties вызывают Paint: */
color: red; /* Нужно перерисовать пиксели */
background: blue;
box-shadow: ...;

время: ~5-20ms;
```

**Composite** - Дёшево!

```css
/* Эти properties НЕ вызывают Layout/Paint: */
transform: translateX(10px); /* GPU делает! */
opacity: 0.5;

время: ~1-2ms ⚡;
```

**Визуализация Impact:**

```
Изменение width:
Layout → Paint → Composite = 50ms + 10ms + 2ms = 62ms

Изменение transform:
Composite only = 2ms

🎯 transform в 31 раз быстрее!
```

**Аналогия с Ремонтом Квартиры:**

**Layout (reflow)** = Снести стену

- Нужно пересчитать всю планировку
- Переместить мебель
- Заново всё расставить
- Дорого и долго 💰⏱️

**Paint** = Перекрасить стену

- Не меняем планировку
- Только новый цвет
- Средняя стоимость 💸

**Composite (transform)** = Передвинуть картину

- Планировка та же
- Цвет стен тот же
- Просто другое место
- Быстро и дёшево ⚡

### CSS Performance

```css
/* ❌ Плохо: Дорогой селектор */
* {
  box-sizing: border-box; /* Применяется ко всем элементам */
}

div > div > div > p {
  color: red; /* Глубокая вложенность */
}

/* ✅ Хорошо: Efficient селекторы */
*,
*::before,
*::after {
  box-sizing: border-box; /* Одно правило для всех */
}

.article-text {
  color: var(--text-primary); /* Прямой class selector */
}

/* ❌ Плохо: Принудительный reflow */
.animate-width {
  transition: width 0.3s; /* Вызывает layout */
}

/* ✅ Хорошо: Transform (GPU accelerated) */
.animate-scale {
  transition: transform 0.3s;
}

.animate-scale:hover {
  transform: scale(1.1); /* Не вызывает reflow */
}
```

### CSS Containment

```css
/* Оптимизация для независимых секций */
.product-card {
  contain: layout style paint;
  /* Браузер знает, что стили внутри не влияют на внешний layout */
}

.sidebar {
  contain: layout;
  /* Layout изменения внутри не влияют на страницу */
}
```

### Will-change для Smooth Animations

```css
/* Предупреждение браузера о будущих изменениях */
.modal {
  will-change: transform, opacity;
  /* Браузер оптимизирует рендеринг заранее */
}

.modal--visible {
  transform: translateY(0);
  opacity: 1;
}

/* Убирать will-change после анимации */
.modal--animated {
  will-change: auto;
}
```

### Content-visibility для Lazy Rendering

```css
/* Откладывает рендеринг off-screen контента */
.product-card {
  content-visibility: auto;
  contain-intrinsic-size: 300px 400px; /* Placeholder size */
}

/* Результат: Браузер не рендерит карточки вне viewport,
   значительно ускоряя initial load */
```

### Critical CSS

```html
<!-- Inline critical CSS в <head> -->
<head>
  <style>
    /* Above-the-fold styles */
    body {
      margin: 0;
      font-family: sans-serif;
    }
    .header {
      background: #e31837;
      color: white;
      padding: 16px;
    }
    .hero {
      min-height: 400px;
      background: #f5f5f5;
    }
  </style>

  <!-- Async load остального CSS -->
  <link
    rel="preload"
    href="/styles/main.css"
    as="style"
    onload="this.onload=null;this.rel='stylesheet'"
  />
  <noscript><link rel="stylesheet" href="/styles/main.css" /></noscript>
</head>
```

---

## 8. Кроссбраузерная Совместимость

### Browserslist Configuration

```json
// package.json
{
  "browserslist": ["> 0.5%", "last 2 versions", "Firefox ESR", "not dead", "not IE 11"]
}
```

### CSS Feature Detection

```css
/* Flexbox fallback */
.container {
  display: block; /* Fallback */
}

@supports (display: flex) {
  .container {
    display: flex;
  }
}

/* Grid fallback */
.grid {
  display: block;
}

@supports (display: grid) {
  .grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
  }
}

/* CSS Variables fallback */
.button {
  background: #e31837; /* Fallback */
  background: var(--color-primary, #e31837);
}
```

### Vendor Prefixes (Автоматически via Autoprefixer)

```css
/* Написано в коде: */
.box {
  display: flex;
  user-select: none;
}

/* Autoprefixer добавит префиксы: */
.box {
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-user-select: none;
  -moz-user-select: none;
  -ms-user-select: none;
  user-select: none;
}
```

### Polyfills

```javascript
// polyfills.js
// Object.fromEntries (для старых браузеров)
if (!Object.fromEntries) {
  Object.fromEntries = function (entries) {
    const obj = {};
    for (const [key, value] of entries) {
      obj[key] = value;
    }
    return obj;
  };
}

// IntersectionObserver (для lazy loading)
import 'intersection-observer';

// ResizeObserver
import 'resize-observer-polyfill';
```

---

## Чеклист

### HTML

- [ ] Semantic HTML5 элементы используются правильно
- [ ] `<head>` содержит правильные meta tags
- [ ] Forms с правильными labels и input types
- [ ] ARIA attributes где необходимо
- [ ] Alt text для всех изображений
- [ ] `lang` attribute на `<html>`

### CSS Organization

- [ ] Consistent naming (BEM или CSS Modules)
- [ ] Логическая структура файлов
- [ ] CSS Variables для reusable values
- [ ] No inline styles
- [ ] No !important (кроме критичных cases)

### Responsive Design

- [ ] Mobile-first подход
- [ ] Breakpoints согласованы
- [ ] Touch targets минимум 44×44px
- [ ] Адаптивная типографика
- [ ] Тестировано на разных устройствах
- [ ] Responsive images с srcset

### Layout

- [ ] Flexbox для 1D layouts
- [ ] Grid для 2D layouts
- [ ] No hardcoded heights (используйте min-height)
- [ ] Scroll behavior оптимизирован

### Performance

- [ ] Critical CSS inline
- [ ] CSS bundle < 50KB gzipped
- [ ] No unused CSS
- [ ] content-visibility для long lists
- [ ] GPU-accelerated animations (transform, opacity)

### Accessibility

- [ ] Keyboard navigation работает
- [ ] Focus indicators видны
- [ ] Color contrast WCAG AA (4.5:1)
- [ ] Screen reader tested
- [ ] Semantic HTML structure

### Cross-browser

- [ ] Tested в Chrome, Firefox, Safari, Edge
- [ ] Browserslist configured
- [ ] Autoprefixer включён
- [ ] Feature detection где нужно
- [ ] Graceful degradation

---

## Ключевые Выводы

### HTML Best Practices

1. **Semantic First**: Используйте правильные HTML5 элементы
2. **Accessibility**: Labels, ARIA, alt text - обязательно
3. **Forms**: Правильные input types и автозаполнение
4. **Performance**: Defer/async scripts, lazy load images

### CSS Organization

1. **BEM или CSS Modules**: Consistent naming
2. **Variables**: Centralized design tokens
3. **No Inline Styles**: Maintainability
4. **Scoping**: Avoid global styles conflicts

### Responsive Design

1. **Mobile-First**: Базовые стили для mobile, расширение для desktop
2. **Breakpoints**: 768px (tablet), 1024px (desktop), 1280px (large)
3. **Fluid Typography**: clamp() для адаптивного размера
4. **Flexible Grid**: auto-fit/auto-fill для responsive без media queries

### Modern Layout

1. **Flexbox**: Для одномерных layouts (навигация, toolbars)
2. **Grid**: Для двумерных layouts (product grids, page layouts)
3. **Combo**: Grid для overall, Flexbox для components
4. **No Floats**: Используйте modern layout methods

### Performance

1. **Critical CSS**: Inline above-the-fold стили
2. **Efficient Selectors**: Class selectors > tag selectors
3. **GPU Acceleration**: transform и opacity для анимаций
4. **content-visibility**: Для lazy rendering off-screen контента

---

**Следующее Руководство**: [Руководство по Оптимизации Производительности](./PERFORMANCE_OPTIMIZATION_GUIDE.md)
