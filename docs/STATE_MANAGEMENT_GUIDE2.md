# Руководство по State Management

## Обзор

State management — это **управление данными** в приложении. Где хранить? Как обновлять? Кто имеет доступ? Правильный выбор = быстрое приложение. Неправильный = performance проблемы и баги.

В нашем проекте используется **гибридный подход**: разные инструменты для разных типов данных.

---

## Содержание

1. [Стратегия State Management](#стратегия-state-management)
2. [Apollo Client & GraphQL](#apollo-client--graphql)
3. [React Context API](#react-context-api)
4. [Кастомные Хуки](#кастомные-хуки)
5. [Управление Состоянием Форм](#управление-состоянием-форм)
6. [Локальное vs Глобальное Состояние](#локальное-vs-глобальное-состояние)
7. [Оптимизация Производительности](#оптимизация-производительности)
8. [Тестирование State](#тестирование-state)

---

## 1. Стратегия State Management

### Главный Вопрос: "Где Хранить Данные?"

**Аналогия: Хранение Вещей в Доме**

Представьте, что ваш дом — это приложение. Где хранить вещи?

🏠 **Локальное состояние (useState)** = Кошелёк в кармане

- Используется: Только вами, только сейчас
- Пример: Значение input поля, открыто/закрыто dropdown
- Область: Один компонент

🚪 **Context API** = Холодильник в кухне

- Используется: Всеми членами семьи
- Пример: Язык интерфейса, тема (dark/light), данные сессии kiosk
- Область: Множество компонентов на разных страницах

🌐 **Apollo Client (GraphQL)** = Cloud хранилище (Google Drive)

- Используется: Данные из сервера, нужные многим
- Пример: Список продуктов, данные профиля, корзина
- Область: Данные из API, кеш ированные локально

💾 **URL State (Router)** = Адрес дома

- Используется: Для навигации и шеринга
- Пример: Фильтры товаров, номер страницы пагинации
- Область: Состояние должно сохраняться в URL

### Дерево Решений

```
Какие данные нужно сохранить?
│
├─ Данные из API?
│  └─ ДА → Apollo Client
│     - GET запросы: useQuery
│     - POST/UPDATE: useMutation
│     - Автоматический кеш
│     - Optimistic updates
│
├─ Данные на нескольких страницах?
│  └─ ДА → React Context API
│     - Сессия пользователя
│     - Тема приложения
│     - Kiosk mode настройки
│     - Feature toggles
│
├─ Данные в URL для шеринга?
│  └─ ДА → Next.js Router
│     - Фильтры: ?category=fruits&sort=price
│     - Пагинация: ?page=3
│     - Поисковый запрос: ?q=apple
│
└─ Данные только в одном компоненте?
   └─ ДА → useState / useReducer
      - UI toggles (modal открыт/закрыт)
      - Form inputs (controlled inputs)
      - Temporary состояние
```

### Почему Гибридный Подход?

**Проблема монолитного подхода:**

Все старые проекты использовали Redux для ВСЕГО. Результат: 1000+ строок boilerplate кода для простого добавления товара в корзину.

**Преимущества гибридного:**

1. **Меньше кода**: Apollo Client автоматически управляет кешем сервера
2. **Лучше производительность**: Только нужные компоненты ре-рендерятся
3. **Проще поддержка**: Каждый инструмент делает что умеет лучше всего
4. **Быстрее разработка**: Не нужно писать actions, reducers, selectors для серверных данных

**Технологический Стек:**

- Apollo Client 3 — GraphQL queries & mutations
- React Context API — глобальное UI состояние
- useState / useReducer — локальное состояние
- Formik — состояние форм

**На собеседовании:** Объясните decision tree (когда что использовать), покажите понимание trade-offs (Redux универсальнее но сложнее, Context проще но может вызвать лишние ре-рендеры, Apollo специализирован для GraphQL).

---

## 2. Apollo Client & GraphQL

### Что такое Apollo Client?

**Аналогия: Личный Ассистент для API**

Представьте личного ассистента, который:

1. **Запрашивает данные** из API когда нужно
2. **Запоминает ответы** (кеширование)
3. **Знает когда обновить** данные
4. **Показывает старые данные мгновенно** пока загружает новые

Это Apollo Client! Умный слой между приложением и GraphQL API.

### 3 Основных Паттерна

**1. useQuery — Получить Данные**

**Когда использовать:** Нужно загрузить данные при открытии страницы (список продуктов, профиль пользователя).

```javascript
const { data, loading, error } = useQuery(GET_PRODUCTS);

if (loading) return <Spinner />;
if (error) return <Error />;
return <ProductList products={data.products} />;
```

**Что происходит:**

1. Компонент монтируется → Apollo делает запрос к API
2. Пока загрузка → `loading: true` → показываем Spinner
3. Данные пришли → сохраняет в кеш → `data` доступна
4. При повторном открытии → данные из кеша мгновенно!

**2. useMutation — Изменить Данные**

**Когда использовать:** Нужно отправить данные на сервер (добавить в корзину, обновить профиль, оформить заказ).

```javascript
const [addToCart, { loading }] = useMutation(ADD_TO_CART);

const handleClick = () => {
  addToCart({
    variables: { productId: '123', quantity: 2 },
    // Optimistic UI — показать результат до ответа сервера
    optimisticResponse: { cart: { items: [...oldItems, newItem] } },
  });
};
```

**Optimistic Updates — Фокус Магии:**

Аналогия: Добавляете товар в корзину Amazon. Счётчик корзины обновляется **мгновенно**, не дожидаясь сервера. Если сервер вернул ошибку → откатить изменения.

**Результат:** Приложение кажется моментальным. Пользователи счастливы.

**3. useLazyQuery — Загрузить По Запросу**

**Когда использовать:** Данные нужны не сразу при открытии (autocomplete поиск, подгрузка деталей по клику).

```javascript
const [search, { data, loading }] = useLazyQuery(SEARCH_PRODUCTS);

const handleSearch = (query) => {
  if (query.length >= 3) {
    // Минимум 3 символа
    search({ variables: { query } });
  }
};
```

**Разница с useQuery:**

- `useQuery` — запрос сразу при монтировании
- `useLazyQuery` — запрос когда вы вызовете функцию

### Управление Кешем

**Проблема:** Добавили товар в корзину, но счётчик не обновился. Почему? Данные в кеше устарели!

**4 Способа Обновить Кеш:**

**1. Automatic (самый простой)** — Apollo сам понимает что обновить

```javascript
useMutation(ADD_TO_CART, {
  refetchQueries: [{ query: GET_CART }], // Перезапросить корзину
});
```

**2. Manual Update** — вы сами обновляете кеш

```javascript
useMutation(ADD_TO_CART, {
  update: (cache, { data }) => {
    const existingCart = cache.readQuery({ query: GET_CART });
    cache.writeQuery({
      query: GET_CART,
      data: { cart: { ...existingCart.cart, items: [...data.addToCart.items] } },
    });
  },
});
```

**3. Evict (удалить из кеша)** — заставить Apollo перезапросить

```javascript
apolloClient.cache.evict({ id: 'Product:123' });
apolloClient.cache.gc(); // Garbage collection
```

**4. Reset (сбросить весь кеш)** — при logout

```javascript
apolloClient.clearStore(); // Удаляет всё, перезапрашивает активные queries
```

### Fetch Policies — Когда Использовать Кеш?

**Аналогия: Когда Открыть Холодильник vs Заказать Доставку**

- `cache-first` (по умолчанию) — Сначала холодильник, если пусто → заказ. **Быстро, но может быть устаревшим.**
- `network-only` — Всегда заказ, игнорировать холодильник. **Всегда свежее, но медленнее.**
- `cache-and-network` — Показать из холодильника, параллельно заказать новое. **Лучшее из обоих миров.**
- `no-cache` — Всегда заказ, не сохранять в холодильник. **Для sensitive данных.**

**Когда что использовать:**

```javascript
// Статичные данные (категории товаров)
useQuery(GET_CATEGORIES, { fetchPolicy: 'cache-first' });

// Динамичные данные (цены, наличие)
useQuery(GET_PRODUCT, { fetchPolicy: 'cache-and-network' });

// Sensitive данные (детали оплаты)
useQuery(GET_PAYMENT_METHODS, { fetchPolicy: 'no-cache' });
```

**На собеседовании:** Объясните optimistic updates (почему Amazon cart кажется мгновенным), fetch policies (trade-off между скоростью и свежестью данных), cache management (когда использовать refetch vs manual update).

---

## 3. React Context API

### Что такое Context?

**Аналогия: Централизованное Отопление в Доме**

**Без Context (Prop Drilling):** Нужно прокинуть температуру через каждую комнату.

```
App (temperature = 22°C)
└─ Page (temperature prop)
   └─ Layout (temperature prop)
      └─ Header (temperature prop)
         └─ UserMenu (temperature prop)
            └─ ThemeToggle — НАКОНЕЦ используется!
```

5 уровней вложенности! Каждый компонент получает prop который ему не нужен, просто чтобы передать дальше.

**С Context (Централизованное Отопление):** Батарея в каждой комнате подключена к общему котлу.

```
<TemperatureContext.Provider value={22}>
  <App>
    <ThemeToggle />  {/* Берёт temperature напрямую из Context */}
  </App>
</TemperatureContext.Provider>
```

Любой компонент может "подключиться" к Context, не важно где он в дереве!

### Когда Использовать Context?

✅ **Используйте Context для:**

1. **Темы** — dark/light mode
2. **Локализация** — язык интерфейса (en/nl/fr)
3. **Аутентификация** — данные пользователя, isAuthenticated
4. **Kiosk Mode** — настройки терминала
5. **Feature Toggles** — какие фичи включены
6. **Global UI State** — открытый sidebar, текущая модалка

❌ **НЕ используйте Context для:**

1. **Данных из API** — для этого Apollo Client
2. **Часто меняющихся данных** — Context вызывает ре-рендер ВСЕХ подписчиков
3. **Локального состояния** — достаточно useState

### Базовый Паттерн Context

**Структура файлов:**

```
kiosk-profiles/
  context.js         # createContext
  provider.js        # Provider компонент
  use-kiosk-profiles.js   # Custom hook
```

**1. Create Context**

```javascript
// context.js
import { createContext } from 'react';
export const KioskProfilesContext = createContext(null);
```

**2. Create Provider**

```javascript
// provider.js
export const KioskProfilesProvider = ({ children }) => {
  const [selectedProfile, setSelectedProfile] = useState(null);
  const [profiles, setProfiles] = useState([]);

  const value = useMemo(
    () => ({ selectedProfile, profiles, setSelectedProfile, setProfiles }),
    [selectedProfile, profiles], // Мемоизация = fewer re-renders
  );

  return <KioskProfilesContext.Provider value={value}>{children}</KioskProfilesContext.Provider>;
};
```

**Почему useMemo?** Без мемоизации создаётся новый объект value при каждом рендере → все потребители Context ре-рендерятся. С useMemo → новый объект только когда selectedProfile или profiles изменились.

**3. Custom Hook для Удобства**

```javascript
// use-kiosk-profiles.js
export const useKioskProfiles = () => {
  const context = useContext(KioskProfilesContext);

  if (!context) {
    throw new Error('useKioskProfiles must be used within KioskProfilesProvider');
  }

  return context;
};
```

**Преимущества custom hook:**

- Проверка ошибок (забыли Provider → понятная ошибка)
- Чище API (не нужно импортировать Context)
- Можно добавить computed values

**4. Использование**

```javascript
// App.js
<KioskProfilesProvider>
  <ProfilesPage />
</KioskProfilesProvider>;

// ProfilesPage.js
const { selectedProfile, setSelectedProfile } = useKioskProfiles();
```

### Context с Reducer (Для Сложной Логики)

**Когда использовать:** Много связанных действий (wizard, shopping cart, multi-step form).

**Пример: Shopping Cart**

```javascript
const cartReducer = (state, action) => {
  switch (action.type) {
    case 'ADD_ITEM':
      return { ...state, items: [...state.items, action.payload] };
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((i) => i.id !== action.payload.id) };
    case 'UPDATE_QUANTITY':
      return {
        ...state,
        items: state.items.map((i) =>
          i.id === action.payload.id ? { ...i, quantity: action.payload.quantity } : i,
        ),
      };
    case 'CLEAR':
      return { items: [] };
    default:
      return state;
  }
};

const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  return <CartContext.Provider value={{ state, dispatch }}>{children}</CartContext.Provider>;
};

// Использование
const { dispatch } = useCart();
dispatch({ type: 'ADD_ITEM', payload: { id: '123', name: 'Apple' } });
```

**useReducer vs useState:**

- `useState` — простое состояние (один toggle, одно значение)
- `useReducer` — сложное состояние (множество связанных полей, логика transitions)

### Performance Optimization

**Проблема:** Context обновился → ВСЕ потребители ре-рендерятся, даже если использовали только часть данных.

**Решение: Split Contexts**

```javascript
// ❌ Плохо: Один большой контекст
const AppContext = createContext({ user, theme, language, cart, ...10 other things });

// ✅ Хорошо: Разделённые контексты
const UserContext = createContext(null);
const ThemeContext = createContext(null);
const LanguageContext = createContext(null);
```

**Результат:** Изменение language не вызывает ре-рендер компонентов использующих только user.

**На собеседовании:** Объясните problem prop drilling (передача props через множество уровней), покажите понимание Context re-render behavior (все consumers ре-рендерятся), предложите solutions (split contexts, useMemo для value, React.memo для consumers).

---

## 4. Кастомные Хуки для State

**Аналогия: Швейцарские Ножи для Разработки** — каждый хук это специализированный инструмент, который решает одну задачу отлично.

### Зачем Создавать Кастомные Хуки?

**3 Причины:**

1. **Переиспользование Логики** — написали один раз, используем везде (DRY принцип)
2. **Читаемость Кода** — `useClickOutside(ref, handler)` понятнее чем 50 строк addEventListener
3. **Тестируемость** — тестируем хук отдельно, а не каждый компонент

### Примеры из Проекта

#### **useClickOutside** — "Охрана Здания"

**Проблема:** Dropdown открыт → клик снаружи → должен закрыться

**Аналогия:** Охранник следит за периметром здания, если кликаете внутри — ничего, если снаружи — закрывает двери

**Использование:**

```javascript
const dropdownRef = useRef(null);
useClickOutside(dropdownRef, () => setIsOpen(false));

return <div ref={dropdownRef}>...</div>;
```

**Whitelist:** Некоторые элементы игнорируются (например, modal backdrop)

#### **useMergedRef** — "Переходник для Розеток"

**Проблема:** Компонент нужен ref для внутренней логики + ref приходит извне через forwardRef + ещё третий ref для библиотеки

**Аналогия:** Как переходник, который объединяет несколько вилок в одну розетку — все refs подключаются к одному DOM элементу

**Использование:**

```javascript
const Modal = forwardRef((props, externalRef) => {
  const internalRef = useRef(null);
  const mergedRef = useMergedRef(internalRef, externalRef);

  return <div ref={mergedRef}>...</div>;
});
```

#### **useFormErrors** — "Почтальон для Ошибок"

**Проблема:** GraphQL mutation вернула ошибки → нужно показать их в Formik форме

**Паттерн:** Централизованная обработка ошибок

```javascript
const formRef = useRef();
useFormErrors(formRef); // Автоматически передаёт errors из Context в formik.setErrors
```

**Где-то в Context после mutation:**

```javascript
setErrors({ email: 'User not found' });
```

**Результат:** Не нужно в каждой форме писать логику обработки ошибок

**На собеседовании:** Объясните зачем создавать кастомные хуки (reusability, readability, testability). Приведите реальный пример: "Создали useClickOutside для dropdown, потом переиспользовали в modal, tooltip, datepicker — экономия 200+ строк кода". Покажите понимание React rules of hooks (только на верхнем уровне, не в условиях).

---

## 5. Управление Состоянием Форм

### Интеграция Formik

````javascript
// components/login-form.js
import React from 'react';
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';

const loginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email address').required('Email is required'),
  password: Yup.string()
    .min(8, 'Password must be at least 8 characters')
## 5. Управление Состоянием Форм

**Аналогия: Форма = Автомобиль, Formik = Автопилот** — можете управлять машиной вручную (controlled inputs), но автопилот (Formik) делает всю рутину за вас: следит за дорогой (validation), помнит маршрут (values), останавливается на светофорах (submission state).

### Проблема Состояния Форм

**Без библиотеки (ручное управление):**

- Нужно отслеживать values каждого поля (useState для каждого!)
- Отслеживать touched для показа ошибок (только после blur)
- Управлять errors для каждого поля
- isSubmitting state для кнопки submit
- resetForm после успешного submit

**Результат:** ~100 строк boilerplate кода на одну форму

### Formik = "Форма Ассистент"

**Что делает автоматически:**

1. **Управляет Values** — `<Field name="email" />` автоматически связан с `values.email`
2. **Validation** — Yup схема проверяет данные при onChange/onBlur
3. **Error Handling** — показывает ошибки только после touched
4. **Submission State** — isSubmitting автоматически true/false
5. **Reset** — resetForm очищает всё после submit

### Минимальный Пример

```javascript
import { Formik, Form, Field } from 'formik';
import * as Yup from 'yup';

const loginSchema = Yup.object({
  email: Yup.string().email('Invalid email').required('Required'),
  password: Yup.string().min(8, 'Too short').required('Required'),
});

export const LoginForm = ({ onSubmit }) => (
  <Formik
    initialValues={{ email: '', password: '' }}
    validationSchema={loginSchema}
    onSubmit={onSubmit}
  >
    {({ errors, touched, isSubmitting }) => (
      <Form>
        <Field name="email" type="email" />
        {errors.email && touched.email && <Error>{errors.email}</Error>}

        <Field name="password" type="password" />
        {errors.password && touched.password && <Error>{errors.password}</Error>}

        <button type="submit" disabled={isSubmitting}>Login</button>
      </Form>
    )}
  </Formik>
);
````

### Когда Использовать Formik vs Controlled Inputs?

**Formik (✅ Используем):**

- Форма > 2 полей
- Нужна сложная validation (email, password strength, dependencies)
- Нужен submit state управление
- Нужен reset после submit

**Controlled Inputs (✅ Используем):**

- Одно поле (search input)
- Нет validation
- Простой onChange логика

**На собеседовании:** Объясните проблему form state boilerplate (values + errors + touched + isSubmitting = много кода). Покажите как Formik это упрощает. Сравните Formik vs React Hook Form (Formik render props, RHF uncontrolled inputs = лучше performance). Приведите реальный пример: "Использовали Formik для checkout формы с 12 полями и complex validation — экономия ~300 строк кода".

---

## 6. Локальное vs Глобальное Состояние

**Аналогия: Хранение Вещей в Доме** — личные вещи (кошелёк, телефон) держим в кармане (useState), общие вещи (холодильник, телевизор) в доступных местах (Context), а банковский счет в облаке (Apollo).

### Матрица Решений

| **Тип Состояния**        | **Область**           | **Решение**    | **Пример**                              |
| ------------------------ | --------------------- | -------------- | --------------------------------------- |
| **Серверные Данные**     | Множество компонентов | Apollo Client  | Список продуктов, данные корзины        |
| **Сессия Пользователя**  | Множество страниц     | Context API    | Состояние аутентификации, kiosk сессия  |
| **UI Состояние**         | Один компонент        | useState       | Открытие/закрытие modal, значение input |
| **Сложное UI Состояние** | Дерево компонентов    | useReducer     | Многошаговый wizard                     |
| **Состояние Формы**      | Компоненты формы      | Formik         | Форма логина, форма checkout            |
| **URL Состояние**        | Навигация             | Next.js Router | Фильтры, пагинация                      |

### Правило Выбора

**Question 1:** Данные с сервера? → Apollo Client  
**Question 2:** Нужны в 5+ компонентах на разных уровнях? → Context API  
**Question 3:** Сложная логика transitions (wizard, multi-step)? → useReducer  
**Question 4:** Форма с validation? → Formik  
**Question 5:** Нужно шарить через URL? → Next.js Router  
**Иначе:** useState

### Примеры

**useState** — простое локальное состояние:

```javascript
const [isOpen, setIsOpen] = useState(false);
const [quantity, setQuantity] = useState(1);
```

**useReducer** — сложное состояние с transitions:

```javascript
const [state, dispatch] = useReducer(wizardReducer, { currentStep: 0, data: {} });

// Множество связанных изменений управляется централизованно
dispatch({ type: 'NEXT_STEP' });
dispatch({ type: 'SET_DATA', payload: { email: 'test@example.com' } });
```

**Context** — глобальное UI состояние (auth, theme, kiosk mode):

```javascript
const { user, logout } = useAuth();
const { theme, toggleTheme } = useTheme();
```

**Apollo Client** — серверные данные:

```javascript
const { data, loading } = useQuery(GET_PRODUCTS);
const [addToCart] = useMutation(ADD_TO_CART);
```

**На собеседовании:** Используйте матрицу решений чтобы объяснить выбор инструмента. Приведите примеры: "Для auth использовали Context потому что нужно в header, sidebar, profile page — но не Apollo потому что после login данные не меняются". Покажите понимание trade-offs: useState самый простой но не шарится, Context шарится но все consumers ре-рендерятся, Apollo сложнее но лучше для server data.

---

## 7. Оптимизация Производительности State

**Аналогия: Оптимизация = Уборка Беспорядка** — как в доме: генеральная уборка раз в месяц (query batching), выбрасываем старое (cache eviction), храним только нужное (fragments), не делаем лишней работы (split contexts).

### Apollo Client Оптимизации

#### **1. Query Batching — "Объединённый Список Покупок"**

**Проблема:** 10 компонентов → 10 GraphQL запросов одновременно

**Решение:** Apollo собирает запросы за 20ms и отправляет одним батчом

**Аналогия:** Вместо 10 походов в магазин за каждым продуктом → пишем список и идём один раз

**Результат:** 10 запросов → 1 HTTP request → 10× меньше сетевых round-trips

#### **2. Fragment Composition — "Переиспользуемые Рецепты"**

**Проблема:** Дублирование полей в каждом query (id, name, price)

**Решение:** Создаём fragment и переиспользуем

```javascript
const PRODUCT_FRAGMENT = gql`
  fragment ProductFields on Product {
    id
    name
    price
    imageUrl
  }
`;

// Переиспользуем везде
const GET_PRODUCTS = gql`
  query GetProducts {
    products {
      ...ProductFields
    }
  }
  ${PRODUCT_FRAGMENT}
`;
```

**Результат:** Изменение полей в одном месте → обновляется везде

#### **3. Pagination — "Грузим Порциями"**

**Проблема:** 10,000 продуктов → загружаем все сразу → долго и много памяти

**Решение:** Pagination с @connection directive для автоматического merge в cache

**Аналогия:** Netflix не загружает все фильмы сразу, показывает по 20

**Результат:** Первая страница грузится быстро, остальные по мере скролла

### Context Оптимизации

#### **Split Contexts — "Разделённые Комнаты"**

**Проблема:** Большой Context → изменение theme → ре-рендер компонентов использующих user, cart, filters

**Решение:**

```javascript
// ❌ Плохо: Один Context для всего
const AppContext = { user, theme, language, cart, filters, ui };

// ✅ Хорошо: Разделённые Contexts
const UserContext = createContext(null);
const ThemeContext = createContext(null);
const CartContext = createContext(null);
```

**Результат:** Изменение theme → ре-рендер только компонентов использующих ThemeContext

#### **useMemo — "Предотвращение Лишних Ре-Рендеров"**

**Проблема:** Context value = новый объект каждый рендер → все consumers ре-рендерятся

**Решение:**

```javascript
const value = useMemo(() => [state, setState], [state]);
return <MyContext.Provider value={value}>{children}</MyContext.Provider>;
```

**Результат:** Новый value объект создаётся только когда state изменился

**На собеседовании:** Объясните query batching (10 запросов → 1 HTTP request), фрагменты (reusability + consistency), pagination (performance для больших списков). Для Context: split contexts (избегаем лишних ре-рендеров), useMemo (новый object только когда dependencies изменились). Приведите реальный пример: "Оптимизировали 15 GraphQL запросов в один батч → время загрузки с 3s до 800ms".

---

---

## 8. Тестирование State Management

**Аналогия: Тесты = Страховка** — как страховка на машину: надеешься что не понадобится, но когда что-то ломается — очень рад что есть.

### Стратегия Тестирования

**Testing Pyramid для State:**

```
        /\         Unit Tests (70%) — кастомные хуки, reducers
       /  \        Integration Tests (20%) — компоненты с Context
      /____\       E2E Tests (10%) — полный user flow
```

### Apollo Client — MockedProvider

**Проблема:** Компонент использует useQuery → нужен Apollo Client → нужен server

**Решение:** MockedProvider с заглушками

```javascript
import { MockedProvider } from '@apollo/client/testing';

const mocks = [{
  request: { query: GET_PRODUCTS, variables: { categoryId: '123' } },
  result: { data: { products: { items: [...], totalCount: 2 } } }
}];

test('renders products', async () => {
  render(
    <MockedProvider mocks={mocks}>
      <ProductList categoryId="123" />
    </MockedProvider>
  );

  await waitFor(() => {
    expect(screen.getByText('Product 1')).toBeInTheDocument();
  });
});
```

**Важно:** `waitFor` обязателен для async данных (loading → data)

### Context — Wrapper Provider

**Проблема:** Компонент использует useMyContext → нужен Provider

**Решение:** Wrapper в render

```javascript
const TestComponent = () => {
  const { value } = useMyContext();
  return <div>{value}</div>;
};

test('provides context', () => {
  render(
    <MyContextProvider>
      <TestComponent />
    </MyContextProvider>,
  );

  expect(screen.getByText('expected value')).toBeInTheDocument();
});
```

### Кастомные Хуки — renderHook

**Проблема:** Тестируем хук без компонента

**Решение:** @testing-library/react renderHook

```javascript
import { renderHook } from '@testing-library/react';

test('useClickOutside calls handler', () => {
  const handler = jest.fn();
  const ref = { current: document.createElement('div') };

  renderHook(() => useClickOutside(ref, handler));

  // Click outside
  document.body.click();

  expect(handler).toHaveBeenCalled();
});
```

**На собеседовании:** Объясните testing pyramid (больше unit, меньше E2E). Покажите MockedProvider для Apollo (избегаем реальный сервер). Wrapper для Context (предоставляем Provider в тестах). renderHook для кастомных хуков (тестируем логику отдельно от UI). Приведите пример: "Написали 50 unit тестов для хуков, 20 integration для компонентов с Context, 5 E2E для user flows — coverage 85%".

---

## Заключение: Подготовка к Собеседованию

### Главные Концепции для Объяснения

**1. Почему Гибридный Подход?**

"В нашем проекте используем 4 инструмента:

- **Apollo Client** для server data (products, orders) — автоматический cache, optimistic updates
- **Context API** для global UI (auth, theme, kiosk mode) — простой, встроенный в React
- **useState/useReducer** для local state (modals, forms) — самый быстрый, нет overhead
- **Formik** для форм — валидация, error handling out of the box

Проверяли Redux но отказались — слишком много boilerplate для наших задач"

**2. Как Оптимизировали Performance?**

"Применили 3 техники:

- **Query Batching** — 15 GraphQL запросов объединили в 1 HTTP request → время загрузки с 3s до 800ms
- **Split Contexts** — разделили большой AppContext на 5 маленьких → ре-рендеры только нужных компонентов
- **Fragments** — переиспользуем ProductFields в 12 queries → consistency + DRY"

**3. Какие Проблемы Решали?**

"**Problem:** Context re-render всех consumers при изменении любой части данных
**Solution:** Split contexts + useMemo для value + React.memo для expensive компонентов
**Result:** Ре-рендеры сократились на 70%, FPS в dev tools с 30 до 55"

### Вопросы Которые Вам Зададут

**Q: "В чём разница Apollo Client и Redux?"**

**A:** "Apollo специализированный для GraphQL — automatic cache, optimistic updates, query batching built-in. Redux универсальный — любое состояние, но нужен middleware (redux-thunk, redux-saga) для async, cache управление вручную. Для GraphQL проектов Apollo проще и мощнее."

**Q: "Когда использовать Context vs проп drilling?"**

**A:** "Context когда:

- Данные нужны в 5+ компонентах на разных уровнях (theme, auth, language)
- Prop drilling через 3+ уровня (неудобно поддерживать)

Prop drilling когда:

- 1-2 уровня вниз (проще и очевиднее)
- Данные специфичны для этой части UI

Пример: auth передаём через Context (нужен в header, sidebar, profile), а конкретный product prop drilling в ProductCard → ProductImage (2 уровня, локальный scope)"

**Q: "Как тестируете state management?"**

**A:** "Testing pyramid: 70% unit, 20% integration, 10% E2E.

- **Unit:** Кастомные хуки (useClickOutside, useFormErrors) с renderHook
- **Integration:** Компоненты с Context/Apollo с MockedProvider
- **E2E:** Critical user flows (login → add to cart → checkout)

Coverage 85%, CI блокирует PR если падает ниже 80%"

### STAR Stories для Behavioral вопросов

**Story 1: Optimistic Updates**

**Situation:** Пользователи жаловались что добавление в корзину медленное (500ms)  
**Task:** Сделать UX быстрее без изменения backend  
**Action:** Implementли optimistic updates в Apollo — счётчик обновляется мгновенно, rollback если ошибка  
**Result:** Perceived performance улучшилась на 80%, complaints снизились на 95%

**Story 2: Context Re-render Problem**

**Situation:** Header ре-рендерился при изменении cart items (cart в том же Context что и user)  
**Task:** Убрать лишние ре-рендеры  
**Action:** Разделили AppContext на UserContext и CartContext, применили React.memo к Header  
**Result:** Header перестал ре-рендериться при изменении cart, FPS в dev tools вырос с 30 до 55

**Story 3: Form State Boilerplate**

**Situation:** 8 форм в проекте, каждая ~150 строк boilerplate (values, errors, validation)  
**Task:** Уменьшить дублирование  
**Action:** Внедрили Formik + Yup, создали переиспользуемые validation schemas  
**Result:** Код форм сократился на 60%, новые формы создаются за 15 минут вместо 2 часов

---

**Следующее Руководство**: [Component Library Guide](./COMPONENT_LIBRARY_GUIDE.md)
