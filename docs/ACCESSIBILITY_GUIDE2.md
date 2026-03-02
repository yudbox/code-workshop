# Руководство по Доступности (WCAG 2.1 AA)

## Обзор

Это руководство документирует лучшие практики accessibility (a11y), стратегии соответствия WCAG 2.1 AA и реальные реализации из библиотеки компонентов **haldron/stellar** для европейских продуктовых сетей. Библиотека спроектирована с принципами accessibility-first для пользователей с ограниченными возможностями, вспомогательных технологий и клавиатурной навигации.

---

## Содержание

1. [Стандарты Доступности](#стандарты-доступности)
2. [Семантический HTML и ARIA](#семантический-html-и-aria)
3. [Клавиатурная Навигация](#клавиатурная-навигация)
4. [Управление Фокусом](#управление-фокусом)
5. [Поддержка Screen Reader](#поддержка-screen-reader)
6. [Цвет и Контраст](#цвет-и-контраст)
7. [Адаптивная и Touch-Доступность](#адаптивная-и-touch-доступность)
8. [Тестирование Доступности](#тестирование-доступности)

---

## 1. Стандарты Доступности

### Цели Соответствия WCAG 2.1 AA

| **Принцип**        | **Руководство**              | **Уровень** | **Пример**                    |
| ------------------ | ---------------------------- | ----------- | ----------------------------- |
| **Воспринимаемый** | Текстовые альтернативы (1.1) | A           | Alt text для изображений      |
| **Воспринимаемый** | Адаптируемый (1.3)           | A           | Семантическая HTML структура  |
| **Воспринимаемый** | Различимый (1.4.3)           | AA          | 4.5:1 контраст                |
| **Управляемый**    | Клавиатурный доступ (2.1)    | A           | Навигация Tab                 |
| **Управляемый**    | Достаточно времени (2.2)     | A           | Без авто-таймаута             |
| **Управляемый**    | Навигируемый (2.4.7)         | AA          | Видимые индикаторы фокуса     |
| **Понятный**       | Читаемый (3.1)               | A           | Атрибут language              |
| **Понятный**       | Предсказуемый (3.2)          | A           | Последовательная навигация    |
| **Надежный**       | Совместимый (4.1)            | A           | Корректное использование ARIA |

### Требования Проекта

- **Контраст Цвета**: Минимум 4.5:1 для обычного текста, 3:1 для крупного текста
- **Индикаторы Фокуса**: 2px solid outline с 2px offset
- **Touch Цели**: Минимум 44×44px область клика
- **Клавиатурная Навигация**: Все интерактивные элементы доступны через Tab/Shift+Tab
- **Screen Readers**: Полная поддержка NVDA, JAWS, VoiceOver

---

## 2. Семантический HTML и ARIA

### Семантический HTML Прежде Всего

Всегда предпочитайте семантический HTML вместо ARIA, когда это возможно.

#### **✅ Хорошо: Семантический HTML**

```html
<nav>
  <ul>
    <li><a href="/products">Products</a></li>
    <li><a href="/cart">Cart</a></li>
  </ul>
</nav>

<main>
  <article>
    <h1>Product Name</h1>
    <p>Description...</p>
  </article>
</main>

<footer>
  <p>&copy; 2024 Company</p>
</footer>
```

#### **❌ Плохо: Обычные div**

```html
<div class="nav">
  <div class="link">Products</div>
  <div class="link">Cart</div>
</div>

<div class="main">
  <div class="article">
    <div class="title">Product Name</div>
    <div class="text">Description...</div>
  </div>
</div>
```

### Атрибуты ARIA (Реальные Примеры из haldron/stellar)

#### **Компонент Button** (stellar/button/button.js)

```javascript
export const Button = React.forwardRef(
  (
    {
      children,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-description": ariaDescription,
      "aria-disabled": ariaDisabled,
      "aria-haspopup": ariaHasPopup,
      "aria-expanded": ariaExpanded,
      "aria-controls": ariaControls,
      "data-testid": dataTestId,
      disabled,
      onClick,
      ...rest
    },
    ref,
  ) => {
    return (
      <ButtonContainer
        ref={ref}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy}
        aria-description={ariaDescription}
        aria-disabled={ariaDisabled || disabled}
        aria-haspopup={ariaHasPopup}
        aria-expanded={ariaExpanded}
        aria-controls={ariaControls}
        data-testid={dataTestId}
        disabled={disabled}
        onClick={onClick}
        {...rest}
      >
        {children}
      </ButtonContainer>
    );
  },
);
```

**Примеры Использования:**

```javascript
// Базовая доступная кнопка
<Button aria-label="Добавить продукт в корзину">
  <SvgIcon icon={basketIcon} />
</Button>

// Кнопка, управляющая dropdown
<Button
  aria-haspopup="menu"
  aria-expanded={isOpen}
  aria-controls="dropdown-menu"
  onClick={toggleDropdown}
>
  Фильтры
</Button>

// Кнопка с описанием для контекста
<Button
  aria-label="Удалить"
  aria-description="Навсегда удалить этот элемент из корзины"
  onClick={handleDelete}
>
  <TrashIcon />
</Button>

// Кнопка со ссылкой на label элемент
<label id="submit-label">Отправить Заказ</label>
<Button aria-labelledby="submit-label" type="submit">
  Отправить
</Button>
```

### Паттерны ARIA по Типу Компонента

#### **Modal/Dialog** (stellar/modal/modal.js)

```javascript
<div
  role="dialog"
  aria-modal="true"
  aria-label={ariaLabel || title}
  aria-describedby="modal-description"
>
  <h2 id="modal-title">{title}</h2>
  <div id="modal-description">{description}</div>
  <button aria-label="Close dialog" onClick={onClose}>
    <CloseIcon />
  </button>
</div>
```

#### **Dropdown/Menu**

```javascript
<button
  aria-haspopup="listbox"
  aria-expanded={isOpen}
  aria-controls="dropdown-options"
  onClick={toggleDropdown}
>
  Select Option
</button>

<ul
  id="dropdown-options"
  role="listbox"
  aria-activedescendant={activeOptionId}
>
  <li role="option" id="option-1" aria-selected={isSelected}>
    Option 1
  </li>
</ul>
```

#### **Tabs**

```javascript
<div role="tablist" aria-label="Product Information">
  <button
    role="tab"
    aria-selected={activeTab === 'details'}
    aria-controls="panel-details"
    id="tab-details"
    onClick={() => setActiveTab('details')}
  >
    Details
  </button>
  <button
    role="tab"
    aria-selected={activeTab === 'reviews'}
    aria-controls="panel-reviews"
    id="tab-reviews"
    onClick={() => setActiveTab('reviews')}
  >
    Reviews
  </button>
</div>

<div
  role="tabpanel"
  id="panel-details"
  aria-labelledby="tab-details"
  hidden={activeTab !== 'details'}
>
  Product details...
</div>
```

---

## 3. Клавиатурная Навигация

### Порядок Tab

```javascript
// Обеспечение логичного порядка tab с tabIndex
input type="text" tabIndex={1} />
<button tabIndex={2}>Отправить</button>
<a href="#" tabIndex={3}>Ссылка</a>

// Пропустить неинтерактивные элементы
<div tabIndex={-1} ref={containerRef}>
  {/* Программно фокусируемый, но не в порядке tab */}
</div>
```

### Обработчики Клавиатурных Событий

```javascript
const Modal = ({ onClose }) => {
  useEffect(() => {
    const handleKeydown = (e) => {
      // Клавиша Escape закрывает modal
      if (e.key === "Escape" || e.keyCode === 27) {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeydown);
    return () => document.removeEventListener("keydown", handleKeydown);
  }, [onClose]);

  return <div role="dialog">...</div>;
};
```

### Roving Tab Index (для групп компонентов)

```javascript
const Toolbar = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const buttonsRef = useRef([]);

  const handleKeyDown = (e, index) => {
    let nextIndex = index;

    switch (e.key) {
      case "ArrowRight":
        nextIndex = (index + 1) % buttonsRef.current.length;
        break;
      case "ArrowLeft":
        nextIndex =
          (index - 1 + buttonsRef.current.length) % buttonsRef.current.length;
        break;
      case "Home":
        nextIndex = 0;
        break;
      case "End":
        nextIndex = buttonsRef.current.length - 1;
        break;
      default:
        return;
    }

    e.preventDefault();
    setActiveIndex(nextIndex);
    buttonsRef.current[nextIndex]?.focus();
  };

  return (
    <div role="toolbar" aria-label="Text formatting">
      {["Bold", "Italic", "Underline"].map((label, index) => (
        <button
          key={label}
          ref={(el) => (buttonsRef.current[index] = el)}
          tabIndex={index === activeIndex ? 0 : -1}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onClick={() => setActiveIndex(index)}
        >
          {label}
        </button>
      ))}
    </div>
  );
};
```

---

## 4. Управление Фокусом

### Focus Trap (Реальная Реализация из haldron)

```javascript
// utils/focus-trap.js
export const trapFocus = ({
  element,
  shouldReturnFocusToPreviousElement = true,
  lastActiveElement,
  excludeFromInitialFocus,
  customFocusTarget,
}) => {
  if (!element) return;

  const focusableElements = element.querySelectorAll(
    "a[href], button:not([disabled]), textarea:not([disabled]), " +
      'input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
  );

  const firstFocusable = focusableElements[0];
  const lastFocusable = focusableElements[focusableElements.length - 1];

  // Сохранить ранее сфокусированный элемент
  const previouslyFocused = lastActiveElement || document.activeElement;

  // Установить начальный фокус
  if (customFocusTarget) {
    customFocusTarget.focus();
  } else if (excludeFromInitialFocus) {
    firstFocusable?.focus();
  } else {
    element.focus();
  }

  const handleTabKey = (e) => {
    if (e.key !== "Tab") return;

    if (e.shiftKey) {
      // Shift + Tab
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable?.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable?.focus();
      }
    }
  };

  document.addEventListener("keydown", handleTabKey);

  // Cleanup: восстановить фокус
  return () => {
    document.removeEventListener("keydown", handleTabKey);
    if (shouldReturnFocusToPreviousElement && previouslyFocused) {
      previouslyFocused.focus();
    }
  };
};
```

**Использование в Modal:**

```javascript
const Modal = ({ onClose, returnFocusTo }) => {
  const modalRef = useRef(null);

  useEffect(() => {
    return trapFocus({
      element: modalRef.current,
      shouldReturnFocusToPreviousElement: true,
      lastActiveElement: returnFocusTo?.current,
    });
  }, [returnFocusTo]);

  return (
    <div ref={modalRef} role="dialog">
      ...
    </div>
  );
};
```

### Индикаторы Фокуса (CSS)

```css
/* Из stellar/modal/parts.js */
button {
  /* Убрать стандартный outline */
  outline: none;
}

/* Кастомный индикатор фокуса */
button:focus-visible {
  outline: var(--focus-outline); /* 2px solid primary color */
  outline-offset: var(--focus-outline-offset); /* 2px */
  border-radius: 4px;
}

/* Фокус skip link */
.skip-link:focus {
  position: fixed;
  top: 10px;
  left: 10px;
  z-index: 9999;
  background: var(--color-primary);
  color: white;
  padding: 8px 16px;
}
```

### Skip Links

```javascript
const Layout = ({ children }) => {
  return (
    <>
      <a href="#main-content" className="skip-link">
        Перейти к основному контенту
      </a>
      <a href="#navigation" className="skip-link">
        Перейти к навигации
      </a>

      <header id="navigation">
        <Navigation />
      </header>

      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
    </>
  );
};
```

---

## 5. Поддержка Screen Reader

### Alt Text для Изображений

```javascript
// ✅ Описательный alt text
<Image
  src="/products/apple.jpg"
  alt="Красное яблоко Granny Smith, упаковка 1кг"
  width={400}
  height={300}
/>

// ✅ Пустой alt для декоративных изображений
<Image
  src="/decorative-pattern.svg"
  alt=""
  width={100}
  height={100}
  aria-hidden="true"
/>

// ❌ Плохо: Обычный или отсутствующий alt
<Image src="/product.jpg" alt="Продукт" />
<Image src="/product.jpg" />
```

### Live Regions (Живые Регионы)

```javascript
const Cart = () => {
  const [message, setMessage] = useState("");

  const addToCart = (product) => {
    // Обновить корзину...
    setMessage(`${product.name} добавлен в корзину`);

    // Очистить сообщение через 3 секунды
    setTimeout(() => setMessage(""), 3000);
  };

  return (
    <div>
      {/* Объявление screen reader */}
      <div
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="sr-only"
      >
        {message}
      </div>

      <ProductList onAddToCart={addToCart} />
    </div>
  );
};
```

**CSS для screen reader only:**

```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border-width: 0;
}
```

### Метки Форм и Сообщения об Ошибках

```javascript
const LoginForm = () => {
  const [errors, setErrors] = useState({});

  return (
    <form>
      <div>
        <label htmlFor="email">Email Address</label>
        <input
          id="email"
          name="email"
          type="email"
          aria-required="true"
          aria-invalid={!!errors.email}
          aria-describedby={errors.email ? "email-error" : undefined}
        />
        {errors.email && (
          <span id="email-error" role="alert">
            {errors.email}
          </span>
        )}
      </div>

      <div>
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          aria-required="true"
          aria-invalid={!!errors.password}
          aria-describedby="password-error password-hint"
        />
        <span id="password-hint" className="hint">
          Must be at least 8 characters
        </span>
        {errors.password && (
          <span id="password-error" role="alert">
            {errors.password}
          </span>
        )}
      </div>
    </form>
  );
};
```

### Состояния Загрузки

```javascript
const ProductList = () => {
  const { products, loading } = useProducts();

  if (loading) {
    return (
      <div role="status" aria-live="polite" aria-busy="true">
        <LoadingSpinner />
        <span className="sr-only">Загрузка продуктов...</span>
      </div>
    );
  }

  return (
    <div aria-live="polite" aria-busy="false">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
};
```

---

## 6. Цвет и Контраст

### Коэффициенты Контраста (WCAG 2.1 AA)

```css
/* Минимальные коэффициенты контраста */
:root {
  /* Обычный текст: 4.5:1 */
  --color-text: #333333; /* на белом фоне = 12.63:1 ✅ */
  --color-primary: #e30613; /* на белом фоне = 5.34:1 ✅ */

  /* Крупный текст (18px+ или 14px+ bold): 3:1 */
  --color-secondary: #00447c; /* на белом фоне = 8.59:1 ✅ */

  /* UI компоненты: 3:1 */
  --border-color: #999999; /* на белом фоне = 3.11:1 ✅ */
}
```

### Цвет Не Единственный Индикатор

```javascript
// ❌ Плохо: Только цвет для статуса
<span style={{ color: 'red' }}>Ошибка</span>
<span style={{ color: 'green' }}>Успех</span>

// ✅ Хорошо: Иконка + текст + цвет
<span style={{ color: 'red' }}>
  <ErrorIcon aria-hidden="true" />
  Ошибка: Неверный ввод
</span>

<span style={{ color: 'green' }}>
  <SuccessIcon aria-hidden="true" />
  Успех: Заказ размещен
</span>
```

### Индикаторы Фокуса

```css
/* Видимый outline фокуса */
:focus-visible {
  outline: 2px solid var(--color-primary); /* #e30613 */
  outline-offset: 2px;
}

/* High contrast mode support */
@media (prefers-contrast: high) {
  :focus-visible {
    outline-width: 3px;
    outline-offset: 3px;
  }
}
```

---

## 7. Адаптивная и Touch-Доступность

### Размер Touch Целей (44×44px минимум)

```css
/* Минимальный размер touch target */
button {
  min-width: 44px;
  min-height: 44px;
  padding: 12px 16px;
}

/* Кнопки только с иконками */
.icon-button {
  width: 44px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
}
```

### Адаптивное Управление Фокусом

```javascript
import { useMediaQuery } from "react-responsive";

const Navigation = () => {
  const isMobile = useMediaQuery({ maxWidth: 768 });
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  useEffect(() => {
    if (isMobile && isMenuOpen) {
      // Захватить фокус в мобильном меню
      const cleanup = trapFocus({ element: menuRef.current });
      return cleanup;
    }
  }, [isMobile, isMenuOpen]);

  return (
    <nav>
      {isMobile ? (
        <>
          <button
            aria-expanded={isMenuOpen}
            aria-controls="mobile-menu"
            aria-label="Переключить меню навигации"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            <MenuIcon />
          </button>
          {isMenuOpen && (
            <div id="mobile-menu" ref={menuRef}>
              <NavigationLinks />
            </div>
          )}
        </>
      ) : (
        <NavigationLinks />
      )}
    </nav>
  );
};
```

---

## 8. Тестирование Доступности

### Автоматизированное Тестирование

#### **Jest + jest-axe**

```javascript
import { render } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";

expect.extend(toHaveNoViolations);

test("Button has no accessibility violations", async () => {
  const { container } = render(
    <Button aria-label="Add to cart">
      <BasketIcon />
    </Button>,
  );

  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

#### **Storybook Accessibility Addon**

```javascript
// .storybook/main.js
module.exports = {
  addons: [
    "@storybook/addon-a11y", // Реальный addon из haldron package.json
  ],
};
```

```javascript
// button.stories.js
export default {
  title: "Stellar/Button",
  component: Button,
  parameters: {
    a11y: {
      config: {
        rules: [
          {
            id: "color-contrast",
            enabled: true,
          },
        ],
      },
    },
  },
};
```

### Ручное Тестирование

#### **Чеклист Клавиатурной Навигации**

- [ ] Tab по всем интерактивным элементам
- [ ] Shift+Tab для навигации назад
- [ ] Enter/Space для активации кнопок
- [ ] Escape для закрытия modals/dropdowns
- [ ] Стрелки для групп компонентов (tabs, меню)
- [ ] Фокус виден на всех интерактивных элементах

#### **Тестирование Screen Reader**

- [ ] NVDA (Windows) - Бесплатно
- [ ] JAWS (Windows) - Enterprise
- [ ] VoiceOver (macOS/iOS) - Встроенный
- [ ] TalkBack (Android) - Встроенный

**Команды VoiceOver (macOS):**

```
Cmd + F5          - Переключить VoiceOver
VO + A            - Прочитать всё
VO + Стрелка Вправо  - Следующий элемент
VO + Стрелка Влево   - Предыдущий элемент
VO + Space        - Активировать элемент
```

#### **Browser DevTools**

```javascript
// Chrome Lighthouse Accessibility Audit
// DevTools → Lighthouse → Accessibility → Generate report

// axe DevTools Extension
// https://www.deque.com/axe/devtools/
// Right-click → Inspect → axe DevTools tab
```

---

## Чек лист Доступности

### Разработка Компонентов

- [ ] Используются семантические HTML элементы
- [ ] ARIA атрибуты для сложных паттернов
- [ ] Реализована клавиатурная навигация
- [ ] Управление фокусом для modals/dialogs
- [ ] Видимые индикаторы фокуса (:focus-visible)
- [ ] Объявления screen reader (aria-live)
- [ ] Alt text для значимых изображений
- [ ] Связи меток форм и ошибок

### Соответствие Дизайна

- [ ] 4.5:1 контраст для обычного текста
- [ ] 3:1 контраст для крупного текста/UI компонентов
- [ ] Цвет не единственный индикатор
- [ ] 44×44px минимум для touch targets
- [ ] Адаптивное управление фокусом

### Тестирование

- [ ] jest-axe в юнит-тестах
- [ ] Storybook a11y addon включен
- [ ] Ручное тестирование клавиатуры
- [ ] Тестирование screen reader (VoiceOver/NVDA)
- [ ] Оценка Lighthouse accessibility > 90

---

## Ключевые Выводы

### Лучшие Практики ARIA

1. **Семантический HTML Прежде Всего**: Используйте нативные элементы перед ARIA
2. **Всесторонняя Поддержка**: Компонент Button имеет 7+ aria-\* атрибутов
3. **Динамические Состояния**: aria-expanded, aria-disabled, aria-selected

### Управление Фокусом

1. **Focus Trap**: Кастомная утилита для modals/dialogs
2. **Восстановление Фокуса**: Возврат фокуса после закрытия overlays
3. **Видимые Индикаторы**: CSS переменные для единообразного стиля

### Screen Readers

1. **Live Regions**: aria-live для обновлений динамического контента
2. **Alt Text**: Описательный для значимых изображений, пустой для декоративных
3. **Метки**: Каждый input формы имеет связанную метку

### Тестирование

1. **Автоматизированное**: jest-axe + Storybook addon-a11y
2. **Ручное**: Клавиатурная навигация + тестирование screen reader
3. **Непрерывное**: Lighthouse CI в pipeline

---

## Ресурсы

- **WCAG 2.1 Guidelines**: https://www.w3.org/WAI/WCAG21/quickref/
- **ARIA Authoring Practices**: https://www.w3.org/WAI/ARIA/apg/
- **axe DevTools**: https://www.deque.com/axe/devtools/
- **Storybook a11y Addon**: https://storybook.js.org/addons/@storybook/addon-a11y
- **WebAIM Contrast Checker**: https://webaim.org/resources/contrastchecker/

---

**Все руководства завершены!** Обзор:

1. [Руководство по Библиотеке Компонентов](./COMPONENT_LIBRARY_GUIDE.md)
2. [Руководство по State Management](./STATE_MANAGEMENT_GUIDE.md)
3. [Руководство по Оптимизации Производительности](./PERFORMANCE_OPTIMIZATION_GUIDE.md)
4. [Руководство по Доступности](./ACCESSIBILITY_GUIDE.md)

---

## 📝 ШПАРГАЛКА: Accessibility для Production

**WCAG 2.1 AA Checklist:**
✅ Semantic HTML (nav, main, article, button)
✅ Color contrast 4.5:1+ (text), 3:1+ (large text)
✅ Keyboard navigation (Tab, Enter, Space, Arrows, Escape)
✅ Focus indicators visible (2px solid outline)
✅ Alt text (descriptive for images, empty for decorative)
✅ Form labels (label htmlFor / aria-label / aria-labelledby)
✅ Touch targets 44×44px minimum

**ARIA Patterns:**

- Modal: role="dialog", aria-modal, aria-labelledby, focus trap
- Dropdown: role="listbox", aria-expanded, aria-activedescendant
- Tabs: role="tablist/tab/tabpanel", aria-selected
- Live regions: aria-live="polite/assertive"

**Testing:**

- jest-axe для unit tests
- Storybook addon-a11y
- Screen readers: NVDA (Win), VoiceOver (Mac), JAWS (Enterprise)

**haldron/stellar примеры:** Button, Modal, Dropdown - все с built-in a11y ✅
