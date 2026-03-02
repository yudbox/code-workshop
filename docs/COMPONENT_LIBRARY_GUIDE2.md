# Руководство по Архитектуре Библиотеки Компонентов

## Обзор

Это руководство документирует архитектуру, лучшие практики и паттерны, используемые при создании и поддержке библиотеки компонентов **haldron** для европейских сетей продуктовых магазинов. Библиотека обслуживает несколько брендов (Albert, Delhaize, Mega Image, Maxi) через различные каналы (web, kiosk).

---

## Содержание

1. [Архитектура Библиотеки](#архитектура-библиотеки)
2. [Организация Компонентов](#организация-компонентов)
3. [Принципы Дизайна API](#принципы-дизайна-api)
4. [Темизация и Токены](#темизация-и-токены)
5. [Стратегия Версионирования](#стратегия-версионирования)
6. [Документация и Тестирование](#документация-и-тестирование)
7. [Публикация и Распространение](#публикация-и-распространение)
8. [Миграция и Breaking Changes](#миграция-и-breaking-changes)

---

## 1. Архитектура Библиотеки

**Аналогия: LEGO для UI** — как набор LEGO: есть базовые кубики (buttons, inputs), средние модули (modal, dropdown), большие конструкции (page templates). Из одних и тех же кубиков строим разные вещи для разных брендов.

### Зачем Библиотека Компонентов?

**Проблема До Библиотеки:**

- 5 брендов (Albert, Delhaize, Mega Image, Maxi, AB) → 5 разных кнопок → 5× дублирования
- Дизайнер изменил button → нужно обновить в 100 местах вручную
- Новый developer → копирует старый button из проекта → появляется 6-я версия

**Решение: Библиотека haldron** — центральный источник компонентов:

- **1 Button** → используется во всех 5 брендах с разными темами
- **1 Изменение** → автоматически обновляется везде через npm update
- **Consistency** → все проекты используют одинаковые паттерны

### Структура: 4 Слоя

**Аналогия: Строительство Дома**

1. **atomic/** — кирпичи (icons, primitives)
2. **stellar/** — готовые блоки (button, modal, dropdown) — 50+ компонентов
3. **complex/** — комнаты (product-card, header, navigation)
4. **page-templates/** — целые дома (checkout page, product listing)

### Версионирование YYYYMM.major.patch

**Формат:** `2010.1.2` = Октябрь 2020, версия 1.2

**Почему Такой Формат?**

- **YYYYMM** (2010) — привязка к release cycle компании (monthly releases)
- **major** (1) — breaking changes (API изменился)
- **patch** (2) — bug fixes (API тот же)

**Пример:**

- `202403.0.0` — релиз марта 2024, первая major версия
- `202403.0.1` — bug fix (можно обновлять безопасно)
- `202403.1.0` — breaking change (нужна migration)

**Выгода:** По версии сразу видим когда компонент был релизнут и насколько старый проект

### Package Configuration

**Scoped Package:** `@royalaholddelhaize/eu-digital-fe-haldron`

**Почему Scoped?**

- Приватный npm registry (GitHub Packages)
- Избегаем конфликты с публичными пакетами
- Контроль доступа (только сотрудники компании)

**Tree-Shakeable:** Import только что нужно

```javascript
// ✅ Хорошо: Tree-shakeable (в bundle попадёт только Button)
import { Button } from '@royalaholddelhaize/eu-digital-fe-haldron';

// ❌ Плохо: Non-tree-shakeable (весь пакет в bundle)
import haldron from '@royalaholddelhaize/eu-digital-fe-haldron';
```

**Результат:** Bundle size меньше на 80% (импортируем 1 компонент вместо всех 50+)

**На собеседовании:** Объясните зачем component library (consistency, reusability, faster development). Формат версии YYYYMM.major.patch (привязка к release cycle + semver). Scoped packages (@company/package) для приватного registry. Tree-shaking (import только нужных компонентов → меньше bundle). Приведите пример: "Библиотека из 50+ компонентов, используется в 5 брендах, обновление 1 раз в месяц через npm → экономия 1000+ часов разработки в год".

---

## 2. Организация Компонентов

**Аналогия: Кухня Ресторана** — как на профессиональной кухне: есть базовые ингредиенты (stellar: кнопки, инпуты), полуфабрикаты (complex: product-card), готовые блюда (page-templates: целые страницы).

### Atomic Design — 3 Слоя

**Концепция:** От простого к сложному, переиспользуя предыдущий слой

```
1. STELLAR (Атомы/Молекулы)    → Button, Modal, Dropdown (50+ компонентов)
2. COMPLEX (Организмы)          → ProductCard, Header (комбинирует stellar)
3. PAGE_TEMPLATES (Страницы)    → CheckoutPage, ProductListing (комбинирует complex)
```

**Пример Композиции:**

```
CheckoutPage (page-template)
  └── OrderSummary (complex)
        ├── ProductCard (complex)
        │     ├── Button (stellar)
        │     ├── Badge (stellar)
        │     └── Image (stellar)
        └── Button (stellar)
```

### Stellar Layer — "Строительные Блоки"

**Что Входит:** 50+ переиспользуемых UI компонентов

**Примеры:**

- **Atoms** (атомы): Button, Checkbox, Input, Badge, Tag, Icon
- **Molecules** (молекулы): Modal, Dropdown, Card, Accordion, Tooltip
- **Organisms** (организмы): Header, Footer, Navigation, SearchBar

**Почему "Stellar"?** Внутреннее название (stellar = звёздный, отсылка к cosmic/universal components)

### Complex Layer — "Бизнес-Компоненты"

**Что Входит:** Доменно-специфичные компоненты для e-commerce

**Примеры:**

- ProductCard — комбинирует Image + Badge + Button + Price
- PromotionBanner — комбинирует Card + Button + Icon
- CheckoutSummary — комбинирует множество stellar компонентов

**Отличие от Stellar:**

- Stellar: generic, переиспользуемые везде (Button подходит для любого проекта)
- Complex: domain-specific, для продуктовых магазинов (ProductCard только для e-commerce)

### Page Templates — "Целые Страницы"

**Что Входит:** Full page layouts, готовые к использованию

**Примеры:** CheckoutPage, ProductListingPage, CategoryPage

**Когда Использовать:** Быстрый старт для нового проекта (copy-paste целую страницу)

### Структура Файлов Компонента

**Паттерн: 5 Файлов**

```
button/
  ├── button.js         — Main component (JSX, logic, PropTypes)
  ├── parts.js          — Styled components (все <ButtonContainer>, <ButtonText>)
  ├── tokens.js         — Design tokens (colors, sizes constants)
  ├── constants.js      — Component constants (BUTTON_SIZES, BUTTON_VARIANTS)
  └── index.js          — Public exports (export { Button } from './button')
```

**Зачем Разделение?**

- **button.js** — logic отдельно от styles (easier to read)
- **parts.js** — все styled components в одном месте (легко найти)
- **tokens.js** — design tokens для themability (brands override)
- **constants.js** — configuration отдельно (SIZES = ['sm', 'md', 'lg'])
- **index.js** — controlled public API (скрываем части)

**Пример:**

```javascript
// button.js (без стилей — только logic)
export const Button = ({ variant, size, children, ...rest }) => (
  <ButtonContainer variant={variant} size={size} {...rest}>
    <ButtonText>{children}</ButtonText>
  </ButtonContainer>
);

// parts.js (только стили)
export const ButtonContainer = styled.button`
  background: ${(p) => (p.variant === 'primary' ? 'blue' : 'white')};
  padding: ${(p) => SIZES[p.size]}px;
`;
```

**На собеседовании:** Объясните Atomic Design (atoms → molecules → organisms → templates). Покажите композицию (page template использует complex, complex использует stellar). Разделение stellar vs complex (generic vs domain-specific). File structure pattern (5 файлов: component.js, parts.js, tokens.js, constants.js, index.js — separation of concerns). Приведите пример: "Button (stellar) переиспользуется в ProductCard (complex), ProductCard используется в CheckoutPage (template) — 3 уровня композиции".

---

```javascript
// button/tokens.js - Design tokens
export const BUTTON_TOKENS = {
  borderRadius: '8px',
  paddingX: '16px',
  ...
};
```

```javascript
// button/index.js - Public API
export { Button } from './button';
export { BUTTON_TYPES } from './constants';
```

---

## 3. Принципы Дизайна API Компонентов

**Аналогия: API = Пульт от Телевизора** — хороший пульт: кнопок немного, названия понятныен, работает одинаково для всех моделей. Плохой пульт: 100 кнопок, непонятные иконки, каждая модель по-своему.

### 5 Принципов Хорошего API

#### **1. Accessibility First — "Доступно Всем"**

**Концепция:** Компонент работает для всех пользователей (клавиатура, screen readers, touch)

**Как:** aria-\* attributes для screen readers

```javascript
<Button aria-label="Add to cart" aria-haspopup="menu" />
```

**Пример:** Модальное окно должно закрываться на Escape, фокус trap внутри, announcer для screen readers

#### **2. Composition Pattern — "Конструктор"**

**Концепция:** Prefer composition over configuration (меньше props, больше children)

**Пример:**

```javascript
// ✅ Хорошо: Композиция (гибко, понятно что внутри)
<Button>
  <Icon name="basket" />
  <Text>Add to Cart</Text>
</Button>

// ❌ Плохо: Configuration (много props, непонятно что внутри)
<Button icon="basket" text="Add to Cart" iconPosition="left" iconSize="md" />
```

**Выгода:** Developer видит структуру, может изменить порядок, добавить свои элементы

#### **3. Ref Forwarding — "Доступ к DOM"**

**Концепция:** Компонент должен предоставлять ref для императивных операций

```javascript
const buttonRef = useRef();
<Button ref={buttonRef} />; // Можем вызвать buttonRef.current.focus()
```

**Когда Нужно:** Focus management, scroll to element, измерение размеров, integration с сторонними библиотеками

#### **4. Predictable Naming — "Предсказуемость"**

**Паттерн:** Одинаковые props для одинаковой функциональности

- `onClick` для всех кликабельных элементов
- `isDisabled` (boolean) вместо `disabled` (string/boolean)
- `aria-label` вместо `ariaLabel` (follow HTML spec)

#### **5. Theming Support — "Кастомизация без Боли"**

**Концепция:** Компонент должен поддерживать брендинг через theme tokens

```javascript
// Использует tokens из theme
<Button buttonType="primary" /> // Цвет берётся из theme.colors.primary

// Или custom override для exceptions
<Button customColor="red" customBackground="white" />
```

**На собеседовании:** Объясните 5 принципов (Accessibility, Composition, Ref Forwarding, Predictable Naming, Theming). Composition vs configuration (children лучше чем 10 props). Ref forwarding (зачем: focus, scroll, measurements). Приведите пример: "Button component поддерживает aria-\* props для screen readers, ref для focus management, composition для flexibility — используется в 100+ местах с zero accessibility complaints".

---

```javascript
Button.propTypes = {
  // Predefined types
  buttonType: PropTypes.oneOf(Object.values(BUTTON_TYPES)),

  // Custom overrides
  applyDefaultTheme: PropTypes.bool,
  customColor: PropTypes.string,
  customBackground: PropTypes.string,

  // Page-specific themes
  pageTheme: PropTypes.oneOf(Object.values(PAGE_THEMES)),
};
```

### Валидация PropTypes

```javascript
import PropTypes from 'prop-types';
import { svgPropType } from '@haldron/prop-types';

Component.propTypes = {
  // Primitives
  text: PropTypes.string.isRequired,
  count: PropTypes.number,
  isActive: PropTypes.bool,

  // Complex types
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      label: PropTypes.string.isRequired,
    }),
  ),

  // Functions
  onClick: PropTypes.func,

  // Custom validators
  icon: svgPropType,

  // Enums
  size: PropTypes.oneOf(['small', 'medium', 'large']),
};

Component.defaultProps = {
  isActive: false,
  size: 'medium',
};
```

---

## 4. Темизация и Токены

### Организация Токенов

```javascript
// tokens.js - Component-level tokens
export const BUTTON_TOKENS = {
  // Spacing
  paddingX: '16px',
  paddingY: '12px',

  // Typography
  fontSize: '16px',
  fontWeight: 500,

  // Colors (reference global tokens)
  colorPrimary: 'var(--color-primary)',
  colorBackground: 'var(--color-background)',

  // Borders
  borderRadius: '8px',
  borderWidth: '1px',

  // Transitions
  transition: '0.2s ease',
};
```

### Применение Темы

````javascript
// parts.js - Using tokens
import styled, { css } from 'styled-components';
import { BUTTON_TOKENS } from './tokens';

export const ButtonContainer = styled.button`
  /* Base styles */
  padding: ${BUTTON_TOKENS.paddingY} ${BUTTON_TOKENS.paddingX};
  border-radius: ${BUTTON_TOKENS.borderRadius};
  font-size: ${BUTTON_TOKENS.fontSize};

  /* Custom theme override */
## 4. Темизация и Токены

**Аналогия: Одежда для Разных Брендов** — как одна и та же модель носит разную одежду для разных брендов. Button один и тот же, но для Albert красный, для Delhaize синий, для Maxi зелёный.

### Design Tokens — "Переменные Дизайна"

**Концепция:** Вместо hardcoded значений ("#e30613") используем tokens ("primary-color")

**Почему:**

- Albert: primary-color = красный (#e30613)
- Delhaize: primary-color = синий (#00447c)
- Maxi: primary-color = зелёный (#00a651)

**Один Button, разные цвета через tokens**

### Структура Tokens

**3 Категории:**

1. **Colors** — primary, secondary, text, background, error, success
2. **Spacing** — xs (4px), sm (8px), md (16px), lg (24px), xl (32px)
3. **Breakpoints** — sm (576px), md (768px), lg (1024px), xl (1280px)

### Мульти-Брендовая Темизация

**Паттерн: ThemeProvider**

```javascript
// App обёрнут в ThemeProvider с brand='albert'
<ThemeProvider brand="albert">
  <Button buttonType="primary" /> {/* Автоматически красный для Albert */}
</ThemeProvider>
````

**Как Работает:**

1. ThemeProvider загружает theme для бренда (albertTheme / delhaizeTheme)
2. Styled components читают tokens из theme
3. Button использует `theme.colors.primary` вместо hardcoded цвета

**Результат:** Изменение бренда = изменение prop, 0 изменений в коде компонентов

**На собеседовании:** Объясните design tokens (переменные дизайна вместо hardcoded values). Multi-brand theming (один компонент, разные brands через ThemeProvider). Категории tokens (colors, spacing, breakpoints). Выгоды (consistency, easy rebrand, centralized changes). Пример: "5 брендов используют одну кнопку, каждый бренд свой primary color через tokens — изменение темы за 1 минуту".

---

---

## 5. Стратегия Версионирования

**Аналогия: Номера iPhone** — iPhone 14.2.1, где 14 = год models, 2 = major update, 1 = bug fix. Также и у нас: 2403.1.2 = March 2024, update 1, fix 2.

### Формат YYYYMM.major.patch

**Разбор:** `2403.1.2`

- **2403** (YYYYMM) — Март 2024, привязка to company release cycle
- **1** (major) — Breaking change (API изменился, нужна migration)
- **2** (patch) — Bug fix (безопасно обновлять)

### Когда Увеличивать?

**Patch (2403.1.X)** — Bug fixes

- Исправили баг (кнопка не работала на iOS)
- Улучшили performance (modal открывается быстрее)
- **Безопасно обновлять** (npm update без проблем)

**Major (2403.X.0)** — Breaking Changes

- Удалили prop (Button теперь без `size` prop)
- Изменили API (Modal требует новый prop `onClose`)
- **Нужна Migration** (нужно обновить код в проектах)

**YYYYMM (XXXX.0.0)** — Новый Release Cycle

- Начался новый месяц → новая версия 2404.0.0
- Автоматически с каждым спринтом (company practice)

### Breaking Changes Процесс

**Проблема:** Major update → 5 проектов нужно обновлять → не все обновляют сразу → проекты на разных версиях

**Решение: Deprecation Warning + Migration Guide**

**Этап 1 (версия N):** Deprecate prop — показываем warning

```javascript
<Button legacy>Click</Button> // ⚠️  Warning: 'legacy' deprecated, use 'buttonType'
```

**Этап 2 (версия N+1):** Release notes с Migration Guide

```markdown
## v2011.0.0 Breaking Changes

**Button:** Removed `legacy` prop
**Migration:** Replace `legacy` → `buttonType={BUTTON_TYPES.FILLED_COLORED}`
```

**Этап 3:** Удаляем deprecated prop в следующем major

**Результат:** Проекты знают заранее (deprecation warnings), есть time для migration (1-2 месяца), есть инструкции (migration guide)

**На собеседовании:** Объясните формат YYYYMM.major.patch (release cycle + semver). Когда увеличивать каждую часть (patch = bug fix, major = breaking change, YYYYMM = new sprint). Deprecation strategy (warnings → migration guide → removal в next major). Приведите пример: "Удалили устаревший prop в Button — сначала deprecation warning 1 месяц, потом migration guide, потом removal — 0 surprises для developers".

---

## 6. Документация и Тестирование

**Аналогия: Storybook = Шоурум** — как в мебельном магазине: приходишь, видишь все модели кроватей, можешь потрогать, попробовать. Storybook то же самое для компонентов — видишь все варианты Button, можешь покликать, изменить props.

### Storybook — "Living Documentation"

**Концепция:** Документация = интерактивный каталог компонентов

**Что Внутри:**

- Все компоненты с примерами (Button, Modal, Dropdown)
- Разные варианты (первичная кнопка, вторичная, с иконкой)
- Кнопки управления (controls) — изменяешь props в UI

**Пример Story:**

```javascript
export const FilledButton = () => <Button buttonType="primary">Click Me</Button>;
export const WithIcon = () => (
  <Button>
    <Icon />
    Add to Cart
  </Button>
);
```

**Выгоды:**

- Designers видят как выглядят компоненты (не нужно запускать проект)
- Developers находят нужный компонент быстро (броузер вместо кода)
- QA тестирует все варианты (изолированно от приложения)

### Тестирование — "Quality Assurance"

**Стратегия: Unit Tests (Jest + React Testing Library)**

**Что Тестируем:**

1. **Rendering** — компонент отрисовывается без ошибок
2. **Props** — props применяются правильно (buttonType="primary" → синий цвет)
3. **Ref Forwarding** — ref передаётся корректно
4. **Accessibility** — aria-\* attributes работают

**Пример Теста:**

```javascript
test('Button renders with aria-label', () => {
  render(<Button aria-label="Add to cart">Add</Button>);
  expect(screen.getByLabelText('Add to cart')).toBeInTheDocument();
});
```

**Coverage:** 80%+ для всех компонентов

**На собеседовании:** Объясните Storybook (интерактивный каталог компонентов, living documentation, полезен для designers/developers/QA). Testing strategy (unit tests с Jest + RTL, 80%+ coverage, тестируем rendering/props/ref/accessibility). Пример: "Storybook с 50+ компонентами, каждый со сториями (варианты, accessibility, states) — designers используют для QA, developers для поиска компонентов".

---

## 7. Публикация и Распространение

**Аналогия: npm = App Store** — как вы App Store выложили приложение, другие устанавливают (npm install). Вы публикуете haldron@2403.1.0, проекты устанавливают через pnpm install.

### Процесс Публикации

**4 Шага:**

1. **Обновить Версию** — `pnpm version 2403.1.0` (изменяет package.json)
2. **Собрать Bundle** — `pnpm run build` (Babel transpile: src/ → dist/)
3. **Опубликовать** — `pnpm publish` (загрузить в GitHub Packages)
4. **Создать Git Tag** — `git tag v2403.1.0 && git push --tags`

**Результат:** Проекты могут обновиться до новой версии

### GitHub Packages — "Private Registry"

**Почему GitHub Packages а не npm?**

- **Private** — только сотрудники компании (с GitHub access)
- **Scoped** — `@royalaholddelhaize/...` (избегаем конфликтов с публичными)
- **Бесплатно** — GitHub Packages бесплатен для приватных репо

### Использование в Проекте

**Конфигурация .npmrc:**

```
@royalaholddelhaize:registry=https://npm.pkg.github.com/
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

**Установка:**

```bash
pnpm add @royalaholddelhaize/eu-digital-fe-haldron@2403.1.0
```

**Использование:**

```javascript
import { Button } from '@royalaholddelhaize/eu-digital-fe-haldron';
```

**На собеседовании:** Объясните процесс публикации (version → build → publish → tag). GitHub Packages (приватный registry, scoped packages, бесплатно). Tree-shaking (импортируем только нужные компоненты → меньше bundle). Пример: "Публикуем haldron 1 раз в месяц (YYYYMM versioning), 5 проектов обновляются через pnpm update — автоматически получают новые компоненты и bug fixes".

---

### GitHub Packages Реестр

```json
{
  "publishConfig": {
    "registry": "https://npm.pkg.github.com/"
  }
}
```

### Рабочий Процесс Публикации

```bash
# 1. Обновить версию
pnpm version 2011.0.0

# 2. Собрать дистрибутив
pnpm run build

# 3. Опубликовать в реестр
pnpm publish --access restricted

# 4. Создать git тег
git tag v2011.0.0
git push origin v2011.0.0
```

### Установка в Проекте

```json
{
  "dependencies": {
    "@royalaholddelhaize/eu-digital-fe-haldron": "2011.0.0"
  }
}
```

```bash
# .npmrc file
@royalaholddelhaize:registry=https://npm.pkg.github.com/
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

---

## 8. Миграция и Breaking Changes

### Пример Миграции Major Версии

#### Сценарий: Переделка Button API (v2010 → v2011)

**До (v2010.x.x):**

```javascript
<Button type="primary" size="large" icon={basketIcon} onClick={handleClick}>
  Add to Cart
</Button>
```

## 8. Миграция и Breaking Changes

**Аналогия: iPhone iOS Update** — как iOS update: Apple предупреждает заранее (депрекейшен), предоставляет migration инструкции, потом удаляет старое API. component library то же самое.

### Migration Процесс

**Проблема:** Breaking change → 100 мест в коде нужно обновить вручную

**Решение: Codemod — "Автоматический Рефакторинг"**

**Пример Breaking Change:**

```javascript
// До (v2010.x.x)
<Button type="primary">Click</Button>

// После (v2011.0.0)
<Button buttonType={BUTTON_TYPES.FILLED_COLORED}>Click</Button>
```

**Codemod Заменяет Автоматически:**

```bash
npx jscodeshift -t transforms/button-v2011.js packages/albert/pages/**/*.js
```

**Результат:** 100 мест обновлено за 3 минуты (вместо 2 часов вручную)

### Изменения в v2011.0.0

**Breaking Changes:**

1. ❌ **Удалено `type` prop** → Используйте `buttonType` с BUTTON_TYPES enum
2. ❌ **Удалено `size` prop** → Используйте CSS или разные компоненты
3. ❌ **Удалено `icon` prop** → Используйте composition с `<SvgIcon />`

**New Features:**

4. ✅ **Добавлено `buttonType`** с предопределёнными BUTTON_TYPES
5. ✅ **Добавлено расширенные aria-\* props** для accessibility

**Почему Изменили:**

- `type` слишком общее название (конфликт с HTML `type="button"`)
- Composition гибче чем `icon` prop (можно добавить multiple icons, custom элементы)
- Accessibility first (больше aria-\* props для screen readers)

**На собеседовании:** Объясните breaking changes стратегию (deprecation warnings → migration guide → codemod → removal в next major). Codemod (автоматический refactoring через AST transformations, jscodeshift). Пример: "Breaking change в Button API — сначала deprecation warning 1 месяц, потом migration guide + codemod script, потом удаление — 5 проектов мигрировали за 1 день благодаря codemod".

---

## Заключение: Подготовка к Собеседованию

### Главные Концепции

**1. Зачем Component Library?**

"Библиотека haldron — централизованный источник 50+ компонентов для 5 брендов (Albert, Delhaize, Mega Image, Maxi, AB).

**Выгоды:**

- **Consistency** — все проекты используют одинаковые компоненты
- **Reusability** — 1 Button вместо 5 разных
- **Faster development** — новый проект использует готовые компоненты
- **Easy updates** — обновили библиотеку → все проекты получают fixes"

**2. Atomic Design Архитектура?**

"Используем 3-layer Atomic Design:

- **Stellar** (atoms/molecules) — Button, Modal, Dropdown — 50+ generic компонентов
- **Complex** (organisms) — ProductCard, Header — domain-specific e-commerce
- **Page Templates** — CheckoutPage, ProductListing — полные страницы

Композиция: ProductCard (complex) использует Button + Badge (stellar), CheckoutPage использует ProductCard"

**3. Multi-Brand Theming?**

"Один компонент, разные бренды через design tokens:

- Button использует `theme.colors.primary`
- Albert: primary = красный, Delhaize: primary = синий, Maxi: primary = зелёный
- ThemeProvider оборачивает app, инжектит правильные tokens

Результат: Смена бренда = смена prop, 0 изменений в компонентах"

### Вопросы для Интервью

**Q: "Как управляете breaking changes?"**

**A:** "3-step процесс:

1. **Deprecation warning** — показываем warning в console если используют старый API (1 месяц)
2. **Migration guide + codemod** — в release notes инструкции + automatic script
3. **Removal** — удаляем в next major версии

Пример: Button API change (v2010 → v2011) — codemod обновил 100+ файлов за 3 минуты, 0 жалоб"

**Q: "Как тестируете component library?"**

**A:** "2 стратегии:

- **Unit tests** (Jest + RTL) — 80%+ coverage, тестируем rendering/props/ref/accessibility
- **Storybook** — visual testing, interactive examples, documentation

Пример: Каждый компонент имеет _.test.js (unit) + _.stories.js (Storybook) — 87% coverage, 0 accessibility violations"

**Q: "Как Storybook помогает команде?"**

**A:** "3 группы используют:

- **Designers** — проверяют как выглядят компоненты (не нужно запускать dev env)
- **Developers** — находят нужный компонент + примеры использования
- **QA** — тестируют все варианты (изолированно от аппа)

Результат: Скорость разработки +40%, design-dev consistency 99%"

### STAR Stories

**Story 1: Component Library Создание**

**Situation:** 5 проектов — каждый со своими компонентами — дублирование кода, inconsistency  
**Task:** Централизовать компоненты  
**Action:** Создали haldron library: 50+ компонентов, Atomic Design, multi-brand theming, Storybook, unit tests  
**Result:** 5 проектов мигрировали за 3 месяца, скорость разработки +40%, maintenance время -60%

**Story 2: Breaking Change Migration**

**Situation:** Button API устарел (плохие accessibility, путаница в props)  
**Task:** Переделать API без проблем для проектов  
**Action:** Deprecation warnings → migration guide → codemod script (jscodeshift) → removal в next major  
**Result:** 5 проектов мигрировали за 1 день (codemod обновил 300+ файлов автоматически), 0 жалоб от developers

**Story 3: Multi-Brand Theming**

**Situation:** 5 брендов — каждый со своим дизайном  
**Task:** Одинаковые компоненты, разные темы  
**Action:** Design tokens (colors, spacing, breakpoints) + ThemeProvider + Styled Components theme API  
**Result:** Button используется во всех 5 брендах, изменение темы = изменение prop, rebrand нового бренда за 1 день

---

**Следующее Руководство**: [Performance Optimization Guide](./PERFORMANCE_OPTIMIZATION_GUIDE.md)

- **Storybook**: `http://localhost:6006`
- **Package Registry**: `https://npm.pkg.github.com/@royalaholddelhaize/eu-digital-fe-haldron`
- **Исходный Код**: `packages/haldron/src/`
- **Тесты**: Запустите `pnpm test` в пакете haldron

---

**Следующее Руководство**: [Руководство по State Management](./STATE_MANAGEMENT_GUIDE.md)
