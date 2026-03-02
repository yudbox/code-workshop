# ♿ Accessibility (a11y) Guide

> **Senior Frontend для Tricentis - WCAG 2.1, ARIA, Enterprise Compliance**

---

## 🎯 Почему важно для Enterprise?

**Legal compliance:** WCAG 2.1 Level AA = обязательно для:

- Государственных контрактов (USA Section 508, EU EAA)
- Финансовых организаций
- Healthcare
- Образовательных платформ

**Не compliance = lawsuit + репутационные риски**

**Bonus:** a11y улучшает UX для всех! (keyboard navigation, clear labels)

---

## 📋 WCAG 2.1 Levels

**Level A:** Минимальный (critical fails)  
**Level AA:** Рекомендованный (enterprise standard) ⭐  
**Level AAA:** Enhanced (gold standard, не обязательный)

**Tricentis требует: Level AA**

---

## 🔑 4 Принципа WCAG (POUR)

**P**erceivable - можно воспринять (see, hear)  
**O**perable - можно использовать (keyboard, mouse, voice)  
**U**nderstandable - понятно (clear language, predictable)  
**R**obust - надежно (работает с assistive tech)

---

## 🎨 1. Color Contrast (PERCEIVABLE)

### Требования WCAG AA:

- **Normal text:** 4.5:1 contrast ratio
- **Large text** (18px+): 3:1 contrast ratio

```css
/* ❌ Плохо - 2.1:1 contrast */
.text {
  color: #999;
  background: #fff;
}

/* ✅ Хорошо - 7:1 contrast */
.text {
  color: #333;
  background: #fff;
}

/* ✅ Еще лучше - 12:1  */
.text {
  color: #000;
  background: #fff;
}
```

**Tools:**

- [WebAIM Contrast Checker](https://webaim.org/resources/contrastchecker/)
- Chrome DevTools (Inspect → Accessibility Tab)
- axe DevTools extension

---

## ⌨️ 2. Keyboard Navigation (OPERABLE)

### Все интерактивные элементы должны работать с keyboard

**Основные клавиши:**

- `Tab` - следующий element
- `Shift+Tab` - предыдущий
- `Enter` / `Space` - activate
- `Escape` - close modal/dropdown
- `Arrow keys` - navigate меню/lists

```tsx
// ❌ Плохо - div не focusable
<div onClick={handleClick}>Click me</div>

// ✅ Хорошо - button focusable by default
<button onClick={handleClick}>Click me</button>

// ✅ Если нужен div (not recommended)
<div
  role="button"
  tabIndex={0}
  onClick={handleClick}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      handleClick();
    }
  }}
>
  Click me
</div>
```

### Focus Management

```tsx
// Modal - trap focus inside
import { useRef, useEffect } from "react";

function Modal({ isOpen, onClose }) {
  const modalRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement>();

  useEffect(() => {
    if (isOpen) {
      // Save previous focus
      previousFocus.current = document.activeElement as HTMLElement;

      // Focus first element in modal
      const firstFocusable = modalRef.current?.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
      ) as HTMLElement;
      firstFocusable?.focus();

      // Trap focus
      const handleTab = (e: KeyboardEvent) => {
        if (e.key !== "Tab") return;

        const focusableElements = modalRef.current?.querySelectorAll(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        );

        const first = focusableElements?.[0] as HTMLElement;
        const last = focusableElements?.[
          focusableElements.length - 1
        ] as HTMLElement;

        if (e.shiftKey && document.activeElement === first) {
          last.focus();
          e.preventDefault();
        } else if (!e.shiftKey && document.activeElement === last) {
          first.focus();
          e.preventDefault();
        }
      };

      document.addEventListener("keydown", handleTab);
      return () => document.removeEventListener("keydown", handleTab);
    } else {
      // Restore focus
      previousFocus.current?.focus();
    }
  }, [isOpen]);

  return isOpen ? (
    <div ref={modalRef} role="dialog" aria-modal="true">
      {/* Modal content */}
      <button onClick={onClose}>Close</button>
    </div>
  ) : null;
}
```

---

## 🏷️ 3. Semantic HTML (UNDERSTANDABLE)

```html
<!-- ❌ Meaning-less divs -->
<div class="header">
  <div class="nav">
    <div class="link">Home</div>
  </div>
</div>

<!-- ✅ Semantic HTML -->
<header>
  <nav>
    <a href="/">Home</a>
  </nav>
</header>
```

**Почему важно:** Screen readers используют семантику для navigation

### Heading Hierarchy

```html
<!-- ❌ Плохо - пропущен h2 -->
<h1>Page Title</h1>
<h3>Subsection</h3>

<!-- ✅ Хорошо - logical order -->
<h1>Page Title</h1>
<h2>Section</h2>
<h3>Subsection</h3>
```

---

## 🎤 4. ARIA (Accessible Rich Internet Applications)

**Golden Rule:** "No ARIA is better than bad ARIA"

### When to Use ARIA

**✅ Используй ARIA когда:**

- Semantic HTML недостаточно (custom widgets)
- Dynamic content updates
- Complex interactions

**❌ НЕ используй ARIA когда:**

- Есть semantic HTML (`<button>` вместо `role="button"`)
- Просто для styling

---

### Common ARIA Attributes - Полный справочник

> **Когда использовать ARIA?** Только когда нативного HTML недостаточно!

**Аналогия:** ARIA - это как субтитры для немых фильмов. HTML элементы уже имеют встроенную "озвучку" для screen readers, но кастомные компоненты нужно "озвучивать" вручную через ARIA.

---

#### 🏷️ Labels - Названия элементов

**Проблема:** Кнопка с иконкой без текста - screen reader не знает что она делает

**Решения:**

**1. aria-label** - Невидимая подпись

**Когда использовать:**

- Кнопка содержит только иконку
- Ссылка с иконкой без текста
- Поисковый input без видимого label

**Аналогия:** Как ценник на товаре - пользователь знает что это, но screen reader читает aria-label

**Пример:**

- `<button aria-label="Закрыть диалог">✕</button>` → Screen reader: "Закрыть диалог, button"
- `<button aria-label="Удалить пользователя"><TrashIcon /></button>` → Screen reader: "Удалить пользователя, button"

**2. aria-labelledby** - Ссылка на видимый элемент

**Когда использовать:**

- У модального окна есть заголовок
- У секции есть heading
- Несколько элементов описывают один элемент

**Аналогия:** Как указатель в книге - "см. глава 5". Screen reader находит элемент по ID и читает его содержимое.

**Пример реальной проблемы:**

```
У тебя модальное окно с заголовком "Confirm Delete"
Без aria-labelledby screen reader скажет: "Dialog"
С aria-labelledby screen reader скажет: "Confirm Delete, Dialog"
```

**Преимущество над aria-label:** Если текст меняется в заголовке, screen reader автоматически читает новый текст!

**3. aria-describedby** - Дополнительное описание

**Когда использовать:**

- Input с требованиями к формату
- Кнопка с дополнительными инструкциями
- Элемент с error message

**Аналогия:** Как сноска в книге - основной текст есть, но есть дополнительная информация

**Разница aria-label vs aria-describedby:**

- **aria-label** - ЧТО это (основное название)
- **aria-describedby** - КАК это использовать (доп. информация)

**Пример реального кейса:**

```
Password input:
- aria-label: "Password" (что это)
- aria-describedby: "Minimum 8 characters, 1 number" (как заполнить)

Screen reader читает:
"Password, edit text, required. Minimum 8 characters, 1 number"
```

---

#### 🔴 aria-live - Динамический контент

**Проблема:** Контент обновился на странице (error message, notification), но screen reader не видит изменений!

**Решение:** aria-live говорит screen reader "следи за этой областью, объявляй изменения"

**Аналогия:** Как спортивный комментатор - он не молчит, когда на поле что-то происходит, он объявляет изменения!

**Три уровня срочности:**

**1. aria-live="off"** (default)

- Не объявлять изменения
- Использовать для статического контента

**2. aria-live="polite"** ⭐ (90% случаев)

- Объявить изменения **когда пользователь закончит** текущее действие
- Не прерывает чтение

**Когда использовать:**

- ✅ Success notifications
- ✅ Form validation errors (не критичные)
- ✅ Loading статусы
- ✅ Обновления списков (new items)

**Пример:**

```
Пользователь читает статью
Появилось уведомление: "New message from John"
aria-live="polite" → подождет пока пользователь дочитает абзац, потом объявит
```

**3. aria-live="assertive"** ⚠️ (редко!)

- Объявить изменения **НЕМЕДЛЕННО**, прервать текущее чтение
- Используй очень осторожно!

**Когда использовать:**

- 🔴 Critical errors (payment failed)
- 🔴 Time-sensitive alerts (session expiring)
- 🔴 Security warnings

**Пример:**

```
Пользователь заполняет форму
Ошибка: "Payment declined"
aria-live="assertive" → сразу прервет и объявит ошибку
```

**Дополнительные атрибуты:**

**aria-atomic="true"** - читать весь контент целиком (не только изменения)

```
<div aria-live="polite" aria-atomic="true">
  Items: 5 selected
</div>
// При изменении с 5→6 screen reader скажет: "Items: 6 selected"
// Без atomic скажет только: "6"
```

**aria-relevant** - что объявлять (additions, removals, text, all)

---

#### 🎭 role - Роли элементов

**Главный вопрос: Когда использовать role?**

**Ответ: ТОЛЬКО когда нативный HTML не подходит!**

**Аналогия:** role - это как актерская роль. Если div играет роль button, ты должен сказать screen reader об этом через role="button"

### Когда это происходит?

**Сценарий 1: Стилизация**

```
Проблема: Нативный <select> сложно стилизовать
Решение: Custom dropdown на <div> + role="listbox"
```

**Сценарий 2: Фреймворки требуют кастомизацию**

```
Radix UI, Headless UI - используют <div> вместо <button> для flexibility
Они добавляют role="button" для screen readers
```

**Сценарий 3: Компонент не существует в HTML**

```
HTML не имеет Tabs, Accordion, Combobox
Строим из <div> + role="tab", role="tabpanel"
```

### Важные Role категории:

**1. Widget Roles** (интерактивные элементы):

- **role="button"** - кликабельный элемент (не `<button>`)
- **role="checkbox"** - custom checkbox
- **role="tab"** - вкладка в табах
- **role="tabpanel"** - контент вкладки
- **role="dialog"** - модальное окно
- **role="menu"** - меню (не navigation!)
- **role="menuitem"** - элемент меню

**2. Landmark Roles** (навигация по странице):

- **role="navigation"** - меню навигации (или `<nav>`)
- **role="main"** - основной контент (или `<main>`)
- **role="banner"** - header (или `<header>`)
- **role="contentinfo"** - footer (или `<footer>`)
- **role="search"** - форма поиска

**3. Live Region Roles**:

- **role="alert"** - важное сообщение (автоматически aria-live="assertive")
- **role="status"** - статус (автоматически aria-live="polite")
- **role="log"** - логи/история (chat messages)

**Золотое правило:**

```
✅ Есть <button>? → Используй <button>
❌ Не используй <div role="button">

✅ Есть <nav>? → Используй <nav>
❌ Не используй <div role="navigation">

Используй role только когда:
- Стилизация невозможна с нативным элементом
- Компонент не существует в HTML
```

---

#### 🎪 aria-expanded / aria-haspopup - Раскрывающиеся элементы

**Проблема:** Dropdown открылся/закрылся, но screen reader не знает об этом!

**aria-expanded** - открыт ли элемент

**Когда использовать:**

- Accordion
- Dropdown меню
- Collapsible sections
- Combobox (autocomplete)

**Значения:**

- `aria-expanded="true"` - открыт
- `aria-expanded="false"` - закрыт

**Без aria-expanded:**

```
Screen reader: "Menu, button"
User clicks
Screen reader: (молчит)
User: "Что-то открылось? Я не знаю!"
```

**С aria-expanded:**

```
Screen reader: "Menu, button, collapsed"
User clicks
Screen reader: "Menu, button, expanded"
User: "Ага, меню открылось!"
```

**aria-haspopup** - говорит что откроется

**Значения:**

- `aria-haspopup="true"` или `"menu"` - откроется меню
- `aria-haspopup="dialog"` - откроется диалог
- `aria-haspopup="listbox"` - откроется список

**Комбинация:**

```
<button aria-haspopup="menu" aria-expanded="false">
  Settings
</button>

Screen reader: "Settings, button, has popup menu, collapsed"
```

---

#### ✅ aria-checked / aria-selected / aria-pressed - Состояния

**aria-checked** - для checkbox/radio (custom)

**Когда использовать:**

- Custom checkbox на `<div>`
- Toggle switch
- Radio button группа

**Значения:**

- `true` - выбран
- `false` - не выбран
- `mixed` - частично выбран (indeterminate)

**aria-selected** - для списков (tabs, listbox)

**Когда использовать:**

- Tabs (текущая вкладка)
- Listbox (выбранный option)
- Grid (выбранная ячейка)

**aria-pressed** - для toggle buttons

**Когда использовать:**

- Bold/Italic кнопки в редакторе
- Favorite button (saved/not saved)
- Filter buttons (active/inactive)

**Разница:**

- **aria-checked** - выбор из списка (многие items)
- **aria-selected** - текущий активный item (один)
- **aria-pressed** - toggle состояние button

---

#### 🚫 aria-disabled vs disabled

**disabled** (HTML атрибут):

- Элемент не focusable
- Не работает keyboard navigation
- Не срабатывает onClick

**aria-disabled="true"**:

- Элемент остается focusable ✅
- Screen reader объявляет "disabled"
- onClick все еще может сработать (нужно блокировать вручную!)

**Когда использовать aria-disabled:**

- Нужно чтобы disabled элемент был в tab order
- Tooltip на disabled button
- Form wizard (показать что шаг disabled, но navigable)

**Best practice:** Используй обычный `disabled` в 90% случаев!

---

#### 🔢 aria-valuemin / aria-valuemax / aria-valuenow - Числовые значения

**Для:** Sliders, Progress bars, Spinbuttons

**Пример:**

```
Volume slider: 0-100
aria-valuemin="0"
aria-valuemax="100"
aria-valuenow="75"

Screen reader: "Volume, slider, 75 percent"
```

**aria-valuetext** - текстовое описание значения

```
Temperature: 20°C
aria-valuenow="20"
aria-valuetext="20 degrees Celsius"
```

---

#### 🔒 aria-required / aria-invalid - Формы

**aria-required="true"** - поле обязательное

**Screen reader объявляет:** "Email, edit text, required"

**aria-invalid="true"** - поле содержит ошибку

**Всегда комбинируй с aria-describedby для error message!**

---

#### 👁️ aria-hidden - Скрытие от screen readers

**Когда использовать:**

- Декоративные иконки (не несут смысла)
- Дубликаты информации
- Визуальные элементы без смысла

**Пример:**

```
<button>
  <TrashIcon aria-hidden="true" />
  Delete
</button>

Screen reader: "Delete, button"
(иконку игнорирует - текст "Delete" достаточно!)
```

**⚠️ Опасность:**

```
<div aria-hidden="true">
  <button>Important action</button>
</div>

Кнопка НЕ ДОСТУПНА для screen readers!
aria-hidden скрывает элемент И всех его детей!
```

---

## 🧩 Когда использовать нативный HTML vs ARIA

**Главное правило:** HTML first, ARIA second!

### Почему нативный HTML лучше?

**1. Встроенная доступность**

```
<button> автоматически дает:
✅ Keyboard focus (Tab)
✅ Keyboard activation (Enter/Space)
✅ Screen reader announcement "button"
✅ Правильная роль
✅ Focusable по умолчанию
```

**2. Меньше кода**

```
Нативный: <button>Click</button>

Custom:
<div
  role="button"
  tabindex="0"
  onClick={handler}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') handler();
  }}
>
  Click
</div>

15+ строк кода = больше bugs!
```

**3. Браузер делает всю работу**

### Когда ARIA необходим?

**Сценарий 1: Стилизация невозможна**

```
Проблема: <select> в разных браузерах выглядит по-разному
Решение: Custom dropdown из <div> + ARIA attributes

Пример: Headless UI, Radix UI делают именно так
```

**Сценарий 2: Компонент не существует в HTML**

```
HTML не имеет:
- Tabs (вкладки)
- Accordion (раскрывающиеся списки)
- Combobox (autocomplete)
- Tooltip
- Tree view

Нужно строить из div + ARIA roles
```

**Сценарий 3: Сложная интерактивность**

```
Drag-and-drop
Сложные таблицы с сортировкой
Multi-select с keyboard navigation

ARIA добавляет дополнительный контекст
```

### Практические примеры замены:

**Dropdown (нативный Select vs Custom)**

**Почему custom?**

- Нативный `<select>` - Safari, Chrome, Firefox выглядят по-разному
- Невозможно добавить иконки к options
- Сложно стилизовать dropdown panel
- Не поддерживает search/filter

**Что теряешь с custom:**

- Автоматический keyboard navigation (нужно писать вручную!)
- Screen reader поддержка (нужно добавить ARIA!)
- Focus management (нужно контролировать!)

**Что добавить:**

```
role="listbox" - на контейнер
role="option" - на каждый item
aria-expanded - открыт/закрыт
aria-activedescendant - текущий focused option
```

**Checkbox (нативный vs Custom)**

**Почему custom?**

- Нативный checkbox выглядит устаревшим
- Невозможно custom анимации
- Цвета браузера по умолчанию

**Что добавить:**

```
role="checkbox"
aria-checked="true/false/mixed"
tabindex="0"
onKeyDown (Space для toggle)
```

**Modal Dialog (нет нативного элемента)**

**HTML не имеет modal, поэтому ARIA обязательный:**

```
role="dialog" - это модальное окно
aria-modal="true" - блокирует фон
aria-labelledby - связь с заголовком
aria-describedby - связь с описанием
Focus trap - JavaScript для удержания focus
```

---

## 🧪 A11y Testing - Полная стратегия

### Пирамида A11y тестирования

```
        /\
       /  \
      / E2E \          10% - Manual Screen Reader Testing
     /--------\
    /          \
   / Integration \     30% - Automated E2E (Playwright + axe)
  /--------------\
 /                \
/   Unit Tests     \   60% - Jest/Vitest + jest-axe + React Testing Library
--------------------
```

**Аналогия:** Как строительство дома:

- **Unit tests** - проверяют каждый кирпич (компонент)
- **Integration** - проверяют стены (страницы)
- **E2E** - проверяют весь дом (приложение)
- **Manual** - заселяется реальный человек и проверяет удобство

---

## Level 1: Unit Testing (60% усилий)

### Jest/Vitest + jest-axe + React Testing Library

**Что тестируем:**

- ✅ Каждый изолированный компонент
- ✅ ARIA attributes правильные
- ✅ Keyboard navigation работает
- ✅ Focus management корректный
- ✅ Screen reader announcements

**Инструменты:**

**1. jest-axe** - автоматические a11y проверки

**Установка:**

```bash
npm install -D jest-axe @testing-library/react @testing-library/jest-dom
```

**Что проверяет автоматически:**

- Color contrast (4.5:1 для Level AA)
- Missing alt text на images
- Form labels (missing или неправильные)
- ARIA attributes (invalid values)
- Keyboard accessibility
- Heading hierarchy
- Duplicate IDs

**Пример теста:**

```tsx
import { render } from "@testing-library/react";
import { axe, toHaveNoViolations } from "jest-axe";

expect.extend(toHaveNoViolations);

test("Button has no a11y violations", async () => {
  const { container } = render(<Button>Submit</Button>);

  const results = await axe(container);
  expect(results).toHaveNoViolations();
});

test("Modal has no a11y violations", async () => {
  const { container } = render(
    <Modal isOpen={true}>
      <Modal.Title>Delete User</Modal.Title>
      <Modal.Body>Are you sure?</Modal.Body>
    </Modal>,
  );

  const results = await axe(container);
  expect(results).toHaveNoViolations();
});
```

**jest-axe ловит:**

```
✅ <img> без alt
✅ <button> без accessible name
✅ <input> без label
✅ Invalid ARIA attributes
✅ Color contrast < 4.5:1
✅ Missing landmark roles
```

**2. React Testing Library - keyboard navigation**

**Что тестируем вручную:**

- Tab navigation
- Enter/Space activation
- Escape закрывает modal
- Arrow keys в меню

**Пример:**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("Modal closes on Escape key", async () => {
  const onClose = jest.fn();
  render(<Modal isOpen={true} onClose={onClose} />);

  await userEvent.keyboard("{Escape}");

  expect(onClose).toHaveBeenCalled();
});

test("Dropdown navigates with Arrow keys", async () => {
  render(<Dropdown options={["Option 1", "Option 2"]} />);

  const trigger = screen.getByRole("button");
  await userEvent.click(trigger);

  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByText("Option 1")).toHaveFocus();

  await userEvent.keyboard("{ArrowDown}");
  expect(screen.getByText("Option 2")).toHaveFocus();
});
```

**3. Testing Library queries - semantic HTML проверки**

**Best practice:** Используй правильные queries!

```tsx
// ❌ Плохо - не проверяет a11y
screen.getByTestId("submit-button");
screen.getByClassName("btn-primary");

// ✅ Хорошо - требует accessible name
screen.getByRole("button", { name: "Submit" });
screen.getByRole("textbox", { name: "Email" });
screen.getByLabelText("Password");

// Если query не находит элемент = a11y проблема!
```

**Иерархия queries (от лучших к худшим):**

1. `getByRole` - проверяет semantic role ⭐
2. `getByLabelText` - проверяет form labels
3. `getByPlaceholderText` - OK для inputs
4. `getByText` - OK для статического контента
5. `getByTestId` - последний resort (не проверяет a11y!)

**Пример проблемы:**

```tsx
// Тест проходит, но a11y сломан!
test("button exists", () => {
  render(<div data-testid="submit">Submit</div>);
  expect(screen.getByTestId("submit")).toBeInTheDocument();
});

// Правильный тест - упадет, потому что <div> не button!
test("button is accessible", () => {
  render(<div data-testid="submit">Submit</div>);
  expect(screen.getByRole("button")).toBeInTheDocument(); // ❌ FAIL
});
```

**Вывод:** Jest/Vitest + jest-axe + React Testing Library **ДОСТАТОЧНО** для 60% a11y проблем! ✅

---

## Level 2: Integration Testing (30% усилий)

### Playwright/Cypress + axe-core

**Что тестируем:**

- ✅ Целые страницы (не изолированные компоненты)
- ✅ Навигация между страницами
- ✅ Focus management при переходах
- ✅ Реальные color contrast в браузере
- ✅ Responsive a11y (mobile vs desktop)

**Почему нужен E2E для a11y?**

**Проблемы которые unit tests не ловят:**

1. **CSS влияет на a11y:**

```css
/* Unit test не видит этого! */
button {
  color: #ccc;
  background: #fff;
}
/* Contrast 1.5:1 - fail! Но jest-axe в unit test не проверяет CSS! */
```

2. **Focus trap ломается между страницами:**

```tsx
// Modal открылся на странице A
// User перешел на страницу B
// Modal не закрылся, focus застрял!
// Unit test этого не поймает
```

3. **Skip links не работают:**

```tsx
// <a href="#main">Skip to main content</a>
// Link есть, но #main не существует на странице!
// Unit test компонента пройдет, но link не работает
```

**Playwright + @axe-core/playwright**

**Установка:**

```bash
npm install -D @playwright/test @axe-core/playwright
```

**Пример:**

```typescript
import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("Homepage has no a11y violations", async ({ page }) => {
  await page.goto("/");

  // Запускаем axe на всей странице с реальным CSS
  const results = await new AxeBuilder({ page }).analyze();

  expect(results.violations).toEqual([]);
});

test("Modal maintains focus trap", async ({ page }) => {
  await page.goto("/users");

  // Открываем modal
  await page.click('button:has-text("Delete User")');

  // Tab должен cycle внутри modal
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");

  // Focus не должен выйти из modal
  const focusedElement = await page.evaluate(
    () => document.activeElement?.tagName,
  );

  const modalElement = await page.locator('[role="dialog"]');
  expect(await modalElement.locator(":focus").count()).toBeGreaterThan(0);
});

test("Skip link works", async ({ page }) => {
  await page.goto("/");

  await page.keyboard.press("Tab"); // Focus на skip link
  await page.keyboard.press("Enter");

  // Проверяем что focus переместился на main content
  const focusedId = await page.evaluate(() => document.activeElement?.id);
  expect(focusedId).toBe("main-content");
});
```

**Что Playwright + axe-core ловит дополнительно:**

```
✅ Реальный color contrast (с учетом CSS)
✅ Hidden content (display: none, visibility: hidden)
✅ Overlapping elements (z-index проблемы)
✅ Responsive issues (mobile touch targets < 44px)
✅ Focus visible в реальном браузере
✅ Animation проблемы (prefers-reduced-motion)
```

**Вывод:** Playwright + axe-core **НУЖЕН** для интеграционного уровня! ✅

---

## Level 3: E2E User Flows (10% усилий)

### Playwright E2E + Real scenarios

**Что тестируем:**

- ✅ Полные user journeys (checkout flow, signup, etc.)
- ✅ Cross-page navigation
- ✅ Сложные interactions

**Пример:**

```typescript
test("Checkout flow is keyboard accessible", async ({ page }) => {
  await page.goto("/cart");

  // Navigate с keyboard только
  await page.keyboard.press("Tab"); // Focus на "Checkout"
  await page.keyboard.press("Enter");

  // Fill форму с keyboard
  await page.keyboard.press("Tab"); // Email field
  await page.keyboard.type("user@example.com");

  await page.keyboard.press("Tab"); // Address
  await page.keyboard.type("123 Main St");

  // Submit
  await page.keyboard.press("Tab"); // Submit button
  await page.keyboard.press("Enter");

  // Verify success message is announced
  const liveRegion = await page.locator('[aria-live="polite"]');
  await expect(liveRegion).toContainText("Order placed successfully");
});
```

---

## Level 4: Manual Testing (Critical!)

### Screen Reader Testing

**Почему автоматическое тестирование недостаточно?**

**jest-axe и Playwright ловят ~57% проблем**

**Что НЕ ловят automated tools:**

- ❌ Плохой порядок чтения контента
- ❌ Слишком много ARIA (verbose)
- ❌ Confusing labels
- ❌ Poor user experience (технически correct, но неудобно)

**Пример:**

```tsx
// Проходит все automated tests ✅
<button aria-label="Click here to submit the form and complete your purchase process">
  Submit
</button>

// Но screen reader читает 10 секунд!
// Лучше просто: aria-label="Submit purchase" ⭐
```

**Как тестировать вручную:**

**1. NVDA (Windows) - FREE!**

```bash
1. Скачать: https://www.nvaccess.org/download/
2. Включить: Ctrl+Alt+N
3. Navigate: Arrow keys
4. Read all: NVDA+Down Arrow
```

**2. VoiceOver (Mac) - Built-in**

```bash
1. Включить: Cmd+F5
2. Navigate: VO+Arrow keys (где VO = Ctrl+Option)
3. Read all: VO+A
4. Web rotor: VO+U (навигация по headings, links, forms)
```

**Что проверять:**

- [ ] Порядок чтения логичный?
- [ ] Labels понятные и краткие?
- [ ] Не слишком много объявлений?
- [ ] Forms понятно как заполнять?
- [ ] Errors понятно как исправить?

---

## 🎯 Итоговая стратегия (для Enterprise)

### Что использовать в Tricentis Product Integration Team:

**1. CI/CD Pipeline:**

```yaml
# .github/workflows/a11y.yml
name: Accessibility Tests
on: [pull_request]

jobs:
  unit-tests:
    - run: npm test # Jest + jest-axe (60% coverage)

  integration-tests:
    - run: npx playwright test # Playwright + axe (30% coverage)

  lighthouse:
    - run: npx lhci autorun # Lighthouse a11y score
```

**2. Pre-commit hooks:**

```json
// package.json
{
  "lint-staged": {
    "*.{ts,tsx}": [
      "eslint --plugin jsx-a11y", // ESLint a11y правила
      "npm test -- --findRelatedTests" // Unit tests с jest-axe
    ]
  }
}
```

**3. Manual testing:**

- PR review с VoiceOver/NVDA
- Monthly полная audit с real users

**Итого stack:**

- ✅ **Jest/Vitest** + **jest-axe** + **React Testing Library** (unit)
- ✅ **Playwright** + **@axe-core/playwright** (integration)
- ✅ **ESLint** + **eslint-plugin-jsx-a11y** (static analysis)
- ✅ **NVDA/VoiceOver** (manual testing)

**Достаточно для WCAG 2.1 Level AA compliance!** 🎯

---

## ✅ Accessibility Checklist

### Basic (Must Have)

- [ ] Color contrast >= 4.5:1 (normal text)
- [ ] All interactive elements keyboard accessible
- [ ] Semantic HTML (`<button>`, `<nav>`, `<main>`)
- [ ] All images have `alt` text
- [ ] Form inputs have `<label>` or `aria-label`
- [ ] Focus visible (outline или custom style)
- [ ] No keyboard traps

### Intermediate

- [ ] Skip links (Skip to main content)
- [ ] Proper heading hierarchy (h1→h2→h3)
- [ ] ARIA labels где нужно
- [ ] Error messages accessible (aria-live, role="alert")
- [ ] Loading states announced (aria-busy)
- [ ] Modals trap focus

### Advanced

- [ ] Screen reader testing (NVDA/VoiceOver)
- [ ] Reduced motion support (`prefers-reduced-motion`)
- [ ] High contrast mode support
- [ ] Automated a11y tests (jest-axe, Playwright)
- [ ] Documentation для keyboard shortcuts

---

## 💡 Interview Answers

**Q: "Что такое WCAG 2.1 AA?"**

"Web Content Accessibility Guidelines Level AA - стандарт accessibility для enterprise. Требует:

- Contrast 4.5:1 для текста
- Keyboard navigation
- Screen reader support
- Semantic HTML

Обязательный для государственных контрактов, финансов, healthcare. Non-compliance = lawsuit."

---

**Q: "Как сделать dropdown accessible?"**

```tsx
<button aria-haspopup="true" aria-expanded={isOpen} onClick={toggle}>
  Menu
</button>;
{
  isOpen && (
    <ul role="menu">
      <li role="menuitem">
        <button>Item</button>
      </li>
    </ul>
  );
}
```

" Plus keyboard: Enter/Space открыть, Escape закрыть, Arrow keys navigate items, Tab выход из меню."

---

**Q: "ARIA - когда использовать?"**

"First rule: No ARIA лучше чем bad ARIA.

Используй:

- Custom widgets (`role="tab"`, `role="dialog"`)
- Dynamic updates (`aria-live="polite"`)
- Когда semantic HTML недостаточно

НЕ используй:

- Есть `<button>` → не нужен `role="button"`
- Только для styling

Всегда test с screen reader!"

---

## 📚 Best Practices

1. **Semantic HTML first** - `<button>` вместо `<div role="button">`
2. **Labels everywhere** - forms, icons, custom controls
3. **Keyboard navigation** - Tab, Enter, Escape, Arrows
4. **Focus management** - visible focus, trap в modals
5. **Color contrast** - 4.5:1 minimum
6. **ARIA sparingly** - только когда нужно
7. **Test tools** - axe DevTools, jest-axe
8. **Screen reader** - test с NVDA/VoiceOver
9. **Automated tests** - CI integration
10. **Documentation** - keyboard shortcuts, a11y features

**Remember:** Accessibility = better UX для всех! 🎯

---

## 📋 Полный список ARIA атрибутов

### Labels & Descriptions

```typescript
'aria-label': string                    // Невидимая подпись элемента
'aria-labelledby': string              // ID видимого элемента с подписью
'aria-describedby': string             // ID элемента с дополнительным описанием
'aria-description': string             // Прямое описание (новый атрибут)
```

### States & Properties

```typescript
'aria-checked': boolean | 'mixed'      // Состояние checkbox/radio
'aria-selected': boolean               // Выбран ли item в списке/tabs
'aria-pressed': boolean | 'mixed'      // Состояние toggle button
'aria-expanded': boolean               // Открыт/закрыт раскрывающийся элемент
'aria-hidden': boolean                 // Скрыть от screen readers
'aria-disabled': boolean               // Disabled но focusable
'aria-readonly': boolean               // Только чтение
'aria-required': boolean               // Обязательное поле
'aria-invalid': boolean | string       // Поле содержит ошибку
'aria-busy': boolean                   // Элемент загружается
'aria-current': string                 // Текущий элемент (page, step, location, date, time, true)
'aria-grabbed': boolean                // Для drag-and-drop (deprecated)
'aria-haspopup': boolean | string      // Есть popup (menu, dialog, listbox, tree, grid)
'aria-modal': boolean                  // Модальное окно (блокирует фон)
```

### Relationships

```typescript
'aria-controls': string                // ID элемента который контролируется
'aria-owns': string                    // ID дочернего элемента (не DOM child)
'aria-activedescendant': string        // ID активного потомка (для listbox, tree)
'aria-flowto': string                  // ID следующего элемента в navigation flow
'aria-details': string                 // ID элемента с детальной информацией
'aria-errormessage': string            // ID элемента с error message
```

### Live Regions

```typescript
'aria-live': 'off' | 'polite' | 'assertive'  // Объявлять изменения
'aria-atomic': boolean                        // Читать весь контент или только изменения
'aria-relevant': string                       // Что объявлять (additions, removals, text, all)
```

### Values (для sliders, progress bars)

```typescript
'aria-valuemin': number                // Минимальное значение
'aria-valuemax': number                // Максимальное значение
'aria-valuenow': number                // Текущее значение
'aria-valuetext': string               // Текстовое описание значения
```

### Levels & Sizes

```typescript
'aria-level': number                   // Уровень в иерархии (heading, list)
'aria-posinset': number                // Позиция в множестве (3 of 10)
'aria-setsize': number                 // Размер множества
'aria-colcount': number                // Количество колонок в таблице
'aria-colindex': number                // Индекс колонки
'aria-colspan': number                 // Colspan ячейки
'aria-rowcount': number                // Количество строк в таблице
'aria-rowindex': number                // Индекс строки
'aria-rowspan': number                 // Rowspan ячейки
```

### Drag & Drop

```typescript
'aria-dropeffect': string              // Тип drop (copy, move, link, execute, popup, none)
```

### Keyboard

```typescript
'aria-keyshortcuts': string            // Keyboard shortcuts для элемента
```

### Multiline & Autocomplete

```typescript
'aria-multiline': boolean              // Textarea многострочный
'aria-multiselectable': boolean        // Можно выбрать несколько items
'aria-autocomplete': string            // Тип autocomplete (inline, list, both, none)
'aria-orientation': string             // Ориентация (horizontal, vertical)
'aria-placeholder': string             // Placeholder text
```

### Sort & Filter

```typescript
'aria-sort': string                    // Направление сортировки (ascending, descending, none, other)
```

---

## 🏷️ Семантические HTML теги → ARIA эквиваленты

**Используй нативный HTML! Но если нужен `<div>`, добавь ARIA:**

```typescript
// Navigation
<nav>                          → <div role="navigation">
<header>                       → <div role="banner">
<footer>                       → <div role="contentinfo">
<main>                         → <div role="main">
<aside>                        → <div role="complementary">
<section>                      → <div role="region" aria-labelledby="heading-id">

// Interactive
<button>                       → <div role="button" tabindex="0">
<a href="#">                   → <div role="link" tabindex="0">
<input type="checkbox">        → <div role="checkbox" aria-checked="false" tabindex="0">
<input type="radio">           → <div role="radio" aria-checked="false" tabindex="0">
<select>                       → <div role="listbox">
<option>                       → <div role="option" aria-selected="false">

// Forms
<form>                         → <div role="form" aria-label="Form name">
<label>                        → <div role="label"> (редко!)
<input type="text">            → <div role="textbox" contenteditable="true">
<input type="search">          → <div role="searchbox" contenteditable="true">
<textarea>                     → <div role="textbox" aria-multiline="true" contenteditable="true">

// Content
<article>                      → <div role="article">
<h1>                          → <div role="heading" aria-level="1">
<h2>                          → <div role="heading" aria-level="2">
<ul> / <ol>                   → <div role="list">
<li>                          → <div role="listitem">
<table>                       → <div role="table">
<thead>                       → <div role="rowgroup">
<tr>                          → <div role="row">
<th>                          → <div role="columnheader">
<td>                          → <div role="cell">
<img alt="text">              → <div role="img" aria-label="text">
<figure>                      → <div role="figure">
<figcaption>                  → <div role="caption"> (или aria-label на figure)

// Status & Alerts
<dialog>                      → <div role="dialog" aria-modal="true">
<output>                      → <div role="status" aria-live="polite">
<progress>                    → <div role="progressbar" aria-valuenow="50" aria-valuemin="0" aria-valuemax="100">
<meter>                       → <div role="meter" aria-valuenow="5" aria-valuemin="0" aria-valuemax="10">

// Complex widgets (нет в HTML)
<div role="alert">                                  // Критичное сообщение (aria-live="assertive")
<div role="alertdialog">                            // Modal alert
<div role="menu">                                   // Меню приложения
<div role="menubar">                                // Горизонтальное меню
<div role="menuitem">                               // Item в меню
<div role="menuitemcheckbox">                       // Checkbox в меню
<div role="menuitemradio">                          // Radio в меню
<div role="tab">                                    // Вкладка
<div role="tabpanel">                               // Контент вкладки
<div role="tablist">                                // Контейнер вкладок
<div role="tooltip">                                // Tooltip
<div role="tree">                                   // Древовидный список
<div role="treeitem">                               // Item в дереве
<div role="grid">                                   // Интерактивная таблица
<div role="gridcell">                               // Editable ячейка
<div role="combobox">                               // Autocomplete dropdown
<div role="slider">                                 // Slider
<div role="spinbutton">                             // Number input с кнопками
<div role="switch">                                 // Toggle switch
<div role="searchbox">                              // Search input
<div role="feed">                                   // Infinite scroll feed
<div role="log">                                    // Chat messages, logs
<div role="marquee">                                // Live updates (Twitter feed)
<div role="timer">                                  // Countdown timer
<div role="status">                                 // Status message (aria-live="polite")
```

**⚠️ Важно:** Когда заменяешь нативный HTML на `<div>`, нужно добавить:

1. **role** - роль элемента
2. **tabindex="0"** - для focusable элементов
3. **keyboard handlers** - Enter, Space, Escape, Arrows
4. **ARIA states** - aria-expanded, aria-checked, aria-selected
5. **ARIA labels** - aria-label или aria-labelledby

**Пример полной замены `<button>`:**

```tsx
// Нативный HTML (5 строк)
<button onClick={handleClick}>
  Click me
</button>

// Custom div (25+ строк)
<div
  role="button"
  tabindex="0"
  onClick={handleClick}
  onKeyDown={(e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }}
  style={{ cursor: 'pointer' }}
>
  Click me
</div>
```

**Вывод:** Используй нативный HTML где возможно! 🎯

---

## 📝 ШПАРГАЛКА

**WCAG 2.1 AA - Основы:**

- Контраст: 4.5:1 текст, 3:1 крупный текст
- Все интерактивные элементы доступны с клавиатуры (Tab/Enter/Space/Esc)
- Alt text для изображений (пустой для декоративных)
- Labels для всех form inputs
- Focus visible: 2px outline + 2px offset

**ARIA (только когда нет семантического HTML):**

- role, aria-label, aria-labelledby, aria-describedby
- aria-live для динамических обновлений
- aria-expanded, aria-hidden, aria-disabled для состояний

**Тестирование:**

- Автоматика: jest-axe + Lighthouse
- Ручное: клавиатура + NVDA/JAWS/VoiceOver
- 44×44px минимум для touch targets

**Золотое правило:** Семантический HTML прежде всего! `<button>` лучше чем `<div role="button">`
