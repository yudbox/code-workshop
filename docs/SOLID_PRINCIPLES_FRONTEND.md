# SOLID-принципы на фронтенде

## Содержание

1. [Введение](#введение)
2. [S - Single Responsibility Principle](#s---single-responsibility-principle)
3. [O - Open/Closed Principle](#o---openclosed-principle)
4. [L - Liskov Substitution Principle](#l---liskov-substitution-principle)
5. [I - Interface Segregation Principle](#i---interface-segregation-principle)
6. [D - Dependency Inversion Principle](#d---dependency-inversion-principle)
7. [Практические примеры](#практические-примеры)
8. [Итоги и рекомендации](#итоги-и-рекомендации)

---

## Введение

**SOLID** — это пять принципов объектно-ориентированного программирования, которые помогают писать поддерживаемый, расширяемый и тестируемый код. Хотя эти принципы изначально были сформулированы для ООП языков (Java, C#), они отлично применимы и во frontend-разработке, особенно в React/TypeScript.

### Почему SOLID важен для фронтенда?

1. **Поддерживаемость** - легче понимать и изменять код
2. **Тестируемость** - компоненты проще тестировать изолированно
3. **Масштабируемость** - легче добавлять новые функции
4. **Переиспользование** - код можно использовать повторно
5. **Командная работа** - единообразный подход к архитектуре

---

## S - Single Responsibility Principle

### Принцип единственной ответственности

> **"Модуль должен иметь одну и только одну причину для изменения"**

Другими словами: каждый компонент, функция или модуль должен отвечать только за одну вещь.

### ❌ Плохо: компонент делает слишком много

```tsx
// UserProfile.tsx - нарушение SRP
function UserProfile({ userId }: { userId: string }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({ name: "", email: "" });

  // Логика загрузки данных
  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        setUser(data);
        setFormData({ name: data.name, email: data.email });
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [userId]);

  // Логика валидации
  const validateEmail = (email: string) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  // Логика сохранения
  const handleSave = async () => {
    if (!validateEmail(formData.email)) {
      alert("Invalid email");
      return;
    }

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        body: JSON.stringify(formData),
      });
      const updated = await response.json();
      setUser(updated);
      setIsEditing(false);
    } catch (err) {
      alert("Save failed");
    }
  };

  // Логика отображения
  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {isEditing ? (
        <form>
          <input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
          />
          <input
            value={formData.email}
            onChange={(e) =>
              setFormData({ ...formData, email: e.target.value })
            }
          />
          <button onClick={handleSave}>Save</button>
          <button onClick={() => setIsEditing(false)}>Cancel</button>
        </form>
      ) : (
        <div>
          <h1>{user?.name}</h1>
          <p>{user?.email}</p>
          <button onClick={() => setIsEditing(true)}>Edit</button>
        </div>
      )}
    </div>
  );
}
```

**Проблемы:**

- Компонент отвечает за загрузку данных, валидацию, сохранение, отображение, управление формой
- Сложно тестировать
- Сложно переиспользовать логику
- Любое изменение может сломать весь компонент

### ✅ Хорошо: разделение ответственностей

```tsx
// hooks/useUser.ts - Логика загрузки данных
export function useUser(userId: string) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then((res) => res.json())
      .then((data) => {
        setUser(data);
        setLoading(false);
      })
      .catch((err) => {
        setError(err.message);
        setLoading(false);
      });
  }, [userId]);

  return { user, loading, error, setUser };
}

// utils/validation.ts - Логика валидации
export const validators = {
  email: (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  },

  name: (name: string): boolean => {
    return name.length >= 2;
  },
};

// hooks/useUserUpdate.ts - Логика обновления
export function useUserUpdate(userId: string) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateUser = async (data: Partial<User>) => {
    setSaving(true);
    setError(null);

    try {
      const response = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (!response.ok) throw new Error("Update failed");

      const updated = await response.json();
      setSaving(false);
      return updated;
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error");
      setSaving(false);
      throw err;
    }
  };

  return { updateUser, saving, error };
}

// components/UserProfileView.tsx - Только отображение
interface UserProfileViewProps {
  user: User;
  onEdit: () => void;
}

function UserProfileView({ user, onEdit }: UserProfileViewProps) {
  return (
    <div className="user-profile">
      <h1>{user.name}</h1>
      <p>{user.email}</p>
      <button onClick={onEdit}>Edit</button>
    </div>
  );
}

// components/UserProfileForm.tsx - Только форма
interface UserProfileFormProps {
  initialData: User;
  onSave: (data: Partial<User>) => void;
  onCancel: () => void;
  saving?: boolean;
}

function UserProfileForm({
  initialData,
  onSave,
  onCancel,
  saving,
}: UserProfileFormProps) {
  const [formData, setFormData] = useState({
    name: initialData.name,
    email: initialData.email,
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: Record<string, string> = {};
    if (!validators.email(formData.email)) {
      newErrors.email = "Invalid email";
    }
    if (!validators.name(formData.name)) {
      newErrors.name = "Name must be at least 2 characters";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSave(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div>
        <input
          value={formData.name}
          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
        />
        {errors.name && <span className="error">{errors.name}</span>}
      </div>

      <div>
        <input
          value={formData.email}
          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        />
        {errors.email && <span className="error">{errors.email}</span>}
      </div>

      <button type="submit" disabled={saving}>
        {saving ? "Saving..." : "Save"}
      </button>
      <button type="button" onClick={onCancel}>
        Cancel
      </button>
    </form>
  );
}

// components/UserProfile.tsx - Композиция
function UserProfile({ userId }: { userId: string }) {
  const { user, loading, error, setUser } = useUser(userId);
  const { updateUser, saving } = useUserUpdate(userId);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = async (data: Partial<User>) => {
    try {
      const updated = await updateUser(data);
      setUser(updated);
      setIsEditing(false);
    } catch (err) {
      // Обработка ошибки
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error) return <ErrorMessage message={error} />;
  if (!user) return null;

  return isEditing ? (
    <UserProfileForm
      initialData={user}
      onSave={handleSave}
      onCancel={() => setIsEditing(false)}
      saving={saving}
    />
  ) : (
    <UserProfileView user={user} onEdit={() => setIsEditing(true)} />
  );
}
```

**Преимущества:**

- ✅ Каждый модуль отвечает за одну вещь
- ✅ Легко тестировать каждую часть отдельно
- ✅ Легко переиспользовать логику
- ✅ Изменения в одной части не влияют на другие

### Примеры применения SRP

#### 1. Разделение UI и логики

```tsx
// ❌ Плохо
function TodoList() {
  const [todos, setTodos] = useState([]);

  useEffect(() => {
    fetch("/api/todos")
      .then((r) => r.json())
      .then(setTodos);
  }, []);

  return (
    <ul>
      {todos.map((t) => (
        <li key={t.id}>{t.title}</li>
      ))}
    </ul>
  );
}

// ✅ Хорошо
function useTodos() {
  const [todos, setTodos] = useState([]);

  useEffect(() => {
    fetch("/api/todos")
      .then((r) => r.json())
      .then(setTodos);
  }, []);

  return todos;
}

function TodoList() {
  const todos = useTodos();

  return (
    <ul>
      {todos.map((t) => (
        <li key={t.id}>{t.title}</li>
      ))}
    </ul>
  );
}
```

#### 2. Разделение компонентов

```tsx
// ❌ Плохо - один компонент для всего
function ProductCard({ product }) {
  return (
    <div>
      <img src={product.image} />
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <span>${product.price}</span>
      <button>Add to cart</button>
      <div>Rating: {product.rating}</div>
    </div>
  );
}

// ✅ Хорошо - разделение на мелкие компоненты
function ProductImage({ src, alt }) {
  return <img src={src} alt={alt} className="product-image" />;
}

function ProductTitle({ title }) {
  return <h3 className="product-title">{title}</h3>;
}

function ProductDescription({ text }) {
  return <p className="product-description">{text}</p>;
}

function ProductPrice({ price }) {
  return <span className="product-price">${price}</span>;
}

function ProductRating({ rating }) {
  return <div className="product-rating">Rating: {rating}</div>;
}

function AddToCartButton({ onAdd }) {
  return <button onClick={onAdd}>Add to cart</button>;
}

function ProductCard({ product, onAddToCart }) {
  return (
    <div className="product-card">
      <ProductImage src={product.image} alt={product.name} />
      <ProductTitle title={product.name} />
      <ProductDescription text={product.description} />
      <ProductPrice price={product.price} />
      <ProductRating rating={product.rating} />
      <AddToCartButton onAdd={() => onAddToCart(product)} />
    </div>
  );
}
```

---

## O - Open/Closed Principle

### Принцип открытости/закрытости

> **"Программные сущности должны быть открыты для расширения, но закрыты для модификации"**

Код должен легко расширяться новой функциональностью без изменения существующего кода.

### ❌ Плохо: изменение существующего кода для каждого нового типа

```tsx
// Button.tsx
interface ButtonProps {
  type: "primary" | "secondary" | "danger";
  children: React.ReactNode;
  onClick: () => void;
}

function Button({ type, children, onClick }: ButtonProps) {
  let className = "btn";

  // Каждый раз нужно модифицировать этот код для нового типа!
  if (type === "primary") {
    className += " btn-primary";
  } else if (type === "secondary") {
    className += " btn-secondary";
  } else if (type === "danger") {
    className += " btn-danger";
  }
  // Что если нужен 'success', 'warning', 'info'? Снова менять код!

  return (
    <button className={className} onClick={onClick}>
      {children}
    </button>
  );
}
```

### ✅ Хорошо: расширение через композицию и конфигурацию

```tsx
// Button.tsx - базовый компонент
interface ButtonProps {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
  variant?: string;
}

function Button({
  children,
  onClick,
  className = "",
  variant = "default",
}: ButtonProps) {
  const variantClass = buttonVariants[variant] || buttonVariants.default;

  return (
    <button className={`btn ${variantClass} ${className}`} onClick={onClick}>
      {children}
    </button>
  );
}

// buttonVariants.ts - конфигурация вариантов (легко расширять!)
export const buttonVariants: Record<string, string> = {
  default: "btn-default",
  primary: "btn-primary",
  secondary: "btn-secondary",
  danger: "btn-danger",
  success: "btn-success", // Новый вариант - просто добавляем в конфиг!
  warning: "btn-warning", // Еще один - без изменения компонента!
};

// Или еще лучше - создать специализированные компоненты
function PrimaryButton(props: Omit<ButtonProps, "variant">) {
  return <Button {...props} variant="primary" />;
}

function DangerButton(props: Omit<ButtonProps, "variant">) {
  return <Button {...props} variant="danger" />;
}
```

### Примеры применения OCP

#### 1. Расширяемая система уведомлений

```tsx
// ❌ Плохо - нужно модифицировать для каждого типа
function Notification({ type, message }) {
  if (type === "success") {
    return <div style={{ background: "green" }}>✓ {message}</div>;
  } else if (type === "error") {
    return <div style={{ background: "red" }}>✗ {message}</div>;
  } else if (type === "warning") {
    return <div style={{ background: "yellow" }}>⚠ {message}</div>;
  }
  // Добавить новый тип = изменить этот код!
}

// ✅ Хорошо - расширяемая система
interface NotificationConfig {
  icon: string;
  className: string;
  ariaRole: string;
}

const notificationConfigs: Record<string, NotificationConfig> = {
  success: {
    icon: "✓",
    className: "notification-success",
    ariaRole: "status",
  },
  error: {
    icon: "✗",
    className: "notification-error",
    ariaRole: "alert",
  },
  warning: {
    icon: "⚠",
    className: "notification-warning",
    ariaRole: "alert",
  },
  info: {
    // Легко добавить новый тип!
    icon: "ℹ",
    className: "notification-info",
    ariaRole: "status",
  },
};

interface NotificationProps {
  type: keyof typeof notificationConfigs;
  message: string;
}

function Notification({ type, message }: NotificationProps) {
  const config = notificationConfigs[type];

  return (
    <div className={`notification ${config.className}`} role={config.ariaRole}>
      <span className="notification-icon">{config.icon}</span>
      <span className="notification-message">{message}</span>
    </div>
  );
}

// Добавление нового типа не требует изменения компонента!
// Просто добавляем в notificationConfigs
```

#### 2. Расширяемая система форм с валидацией

```tsx
// validators.ts - можно расширять, не трогая базовый код
type Validator = (value: any) => string | null;

export const validators: Record<string, Validator> = {
  required: (value) => {
    return value ? null : "This field is required";
  },

  email: (value) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(value) ? null : "Invalid email";
  },

  minLength: (min: number) => (value: string) => {
    return value.length >= min ? null : `Minimum ${min} characters`;
  },

  maxLength: (max: number) => (value: string) => {
    return value.length <= max ? null : `Maximum ${max} characters`;
  },

  // Легко добавить новый валидатор!
  phone: (value) => {
    const regex = /^\+?[\d\s-()]+$/;
    return regex.test(value) ? null : "Invalid phone number";
  },
};

// useFormValidation.ts - не нужно изменять
function useFormValidation(validationRules: Record<string, Validator[]>) {
  const validate = (fieldName: string, value: any): string | null => {
    const rules = validationRules[fieldName] || [];

    for (const validator of rules) {
      const error = validator(value);
      if (error) return error;
    }

    return null;
  };

  return { validate };
}

// Использование - легко добавлять новые правила
function RegistrationForm() {
  const { validate } = useFormValidation({
    email: [validators.required, validators.email],
    password: [validators.required, validators.minLength(8)],
    phone: [validators.phone], // Новое правило - просто добавляем!
  });

  // ...
}
```

#### 3. Plugin-система для расширения функциональности

```tsx
// Plugin система для редактора
interface EditorPlugin {
  name: string;
  onInit?: (editor: Editor) => void;
  onBeforeSave?: (content: string) => string;
  onAfterSave?: (content: string) => void;
  toolbar?: React.ComponentType;
}

class Editor {
  private plugins: EditorPlugin[] = [];

  registerPlugin(plugin: EditorPlugin) {
    this.plugins.push(plugin);
    plugin.onInit?.(this);
  }

  save(content: string) {
    // Запускаем хуки плагинов
    let processedContent = content;

    for (const plugin of this.plugins) {
      if (plugin.onBeforeSave) {
        processedContent = plugin.onBeforeSave(processedContent);
      }
    }

    // Сохранение
    this.saveToServer(processedContent);

    for (const plugin of this.plugins) {
      plugin.onAfterSave?.(processedContent);
    }
  }

  // ...
}

// Плагины легко добавлять без изменения Editor!
const autoSavePlugin: EditorPlugin = {
  name: "autosave",
  onInit: (editor) => {
    setInterval(() => editor.save(editor.getContent()), 30000);
  },
};

const spellCheckPlugin: EditorPlugin = {
  name: "spellcheck",
  onBeforeSave: (content) => {
    // Проверка орфографии
    return content;
  },
};

const analyticsPlugin: EditorPlugin = {
  name: "analytics",
  onAfterSave: (content) => {
    analytics.track("Content saved", { length: content.length });
  },
};

// Использование
const editor = new Editor();
editor.registerPlugin(autoSavePlugin);
editor.registerPlugin(spellCheckPlugin);
editor.registerPlugin(analyticsPlugin);
```

---

## L - Liskov Substitution Principle

### Принцип подстановки Барбары Лисков

> **"Объекты подтипа должны быть заменяемы объектами базового типа без изменения правильности программы"**

В React: компоненты-наследники должны работать так же, как базовый компонент.

### ❌ Плохо: нарушение LSP

```tsx
// BaseButton.tsx
interface BaseButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
}

function BaseButton({ onClick, children, disabled }: BaseButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

// SubmitButton.tsx - нарушает LSP!
interface SubmitButtonProps {
  onSubmit: () => void; // ❌ Другое название prop!
  children: React.ReactNode;
  loading?: boolean; // ❌ disabled не работает!
}

function SubmitButton({ onSubmit, children, loading }: SubmitButtonProps) {
  return (
    <button
      onClick={onSubmit}
      disabled={loading} // ❌ Игнорирует disabled из BaseButton
    >
      {loading ? "Loading..." : children}
    </button>
  );
}

// Проблема: нельзя заменить BaseButton на SubmitButton
function Form() {
  // Работает с BaseButton
  const button = <BaseButton onClick={handleClick}>Submit</BaseButton>;

  // ❌ Не работает с SubmitButton - нужен onSubmit, а не onClick!
  const button = <SubmitButton onClick={handleClick}>Submit</SubmitButton>;
}
```

### ✅ Хорошо: соблюдение LSP

```tsx
// BaseButton.tsx
interface BaseButtonProps {
  onClick: () => void;
  children: React.ReactNode;
  disabled?: boolean;
  type?: "button" | "submit" | "reset";
}

function BaseButton({
  onClick,
  children,
  disabled = false,
  type = "button",
}: BaseButtonProps) {
  return (
    <button onClick={onClick} disabled={disabled} type={type}>
      {children}
    </button>
  );
}

// SubmitButton.tsx - расширяет, но не нарушает контракт
interface SubmitButtonProps extends BaseButtonProps {
  loading?: boolean;
}

function SubmitButton({
  loading = false,
  children,
  disabled,
  ...props
}: SubmitButtonProps) {
  return (
    <BaseButton
      {...props}
      disabled={disabled || loading} // ✅ Учитываем и disabled, и loading
      type="submit"
    >
      {loading ? "Loading..." : children}
    </BaseButton>
  );
}

// ✅ Теперь можно заменять!
function Form() {
  const [loading, setLoading] = useState(false);

  // Работает с BaseButton
  return (
    <BaseButton onClick={handleClick} disabled={loading}>
      Submit
    </BaseButton>
  );

  // ✅ Работает и с SubmitButton - совместимый интерфейс!
  return (
    <SubmitButton onClick={handleClick} loading={loading}>
      Submit
    </SubmitButton>
  );
}
```

### Примеры применения LSP

#### 1. Совместимые компоненты ввода

```tsx
// BaseInput.tsx - базовый контракт
interface BaseInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
}

function BaseInput({
  value,
  onChange,
  placeholder,
  disabled,
  error,
}: BaseInputProps) {
  return (
    <div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        disabled={disabled}
      />
      {error && <span className="error">{error}</span>}
    </div>
  );
}

// EmailInput.tsx - расширяет, соблюдая LSP
interface EmailInputProps extends BaseInputProps {
  autoComplete?: string;
}

function EmailInput({ autoComplete = "email", ...props }: EmailInputProps) {
  return (
    <div>
      <input
        {...props}
        type="email"
        autoComplete={autoComplete}
        onChange={(e) => props.onChange(e.target.value)}
      />
      {props.error && <span className="error">{props.error}</span>}
    </div>
  );
}

// PasswordInput.tsx - тоже соблюдает LSP
interface PasswordInputProps extends BaseInputProps {
  showToggle?: boolean;
}

function PasswordInput({ showToggle = true, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <input
        {...props}
        type={visible ? "text" : "password"}
        onChange={(e) => props.onChange(e.target.value)}
      />
      {showToggle && (
        <button onClick={() => setVisible(!visible)}>
          {visible ? "🙈" : "👁️"}
        </button>
      )}
      {props.error && <span className="error">{props.error}</span>}
    </div>
  );
}

// ✅ Все компоненты взаимозаменяемы!
function FormField({ type, ...props }: BaseInputProps & { type?: string }) {
  switch (type) {
    case "email":
      return <EmailInput {...props} />;
    case "password":
      return <PasswordInput {...props} />;
    default:
      return <BaseInput {...props} />;
  }
}
```

#### 2. Стратегия сортировки

```tsx
// Базовый тип
interface SortStrategy<T> {
  sort(items: T[]): T[];
}

// Различные стратегии - все совместимы
class AlphabeticalSort<T extends { name: string }> implements SortStrategy<T> {
  sort(items: T[]): T[] {
    return [...items].sort((a, b) => a.name.localeCompare(b.name));
  }
}

class DateSort<T extends { date: Date }> implements SortStrategy<T> {
  sort(items: T[]): T[] {
    return [...items].sort((a, b) => a.date.getTime() - b.date.getTime());
  }
}

class PriceSort<T extends { price: number }> implements SortStrategy<T> {
  constructor(private ascending: boolean = true) {}

  sort(items: T[]): T[] {
    return [...items].sort((a, b) =>
      this.ascending ? a.price - b.price : b.price - a.price
    );
  }
}

// Компонент работает с любой стратегией!
function SortableList<T>({
  items,
  strategy
}: {
  items: T[];
  strategy: SortStrategy<T>;
}) {
  const sortedItems = strategy.sort(items);

  return (
    <ul>
      {sortedItems.map((item, index) => (
        <li key={index}>{JSON.stringify(item)}</li>
      ))}
    </ul>
  );
}

// ✅ Любая стратегия подходит!
<SortableList items={products} strategy={new AlphabeticalSort()} />
<SortableList items={products} strategy={new PriceSort(true)} />
```

---

## I - Interface Segregation Principle

### Принцип разделения интерфейса

> **"Клиенты не должны зависеть от интерфейсов, которые они не используют"**

Лучше много маленьких специализированных интерфейсов, чем один большой универсальный.

### ❌ Плохо: "толстый" интерфейс

```tsx
// ❌ Огромный интерфейс со всеми возможными props
interface UserCardProps {
  // Базовая информация
  id: string;
  name: string;
  email: string;
  avatar: string;

  // Для редактирования
  onEdit?: () => void;
  onSave?: (user: User) => void;
  onCancel?: () => void;
  isEditing?: boolean;

  // Для удаления
  onDelete?: () => void;
  showDeleteConfirm?: boolean;

  // Для администратора
  onBan?: () => void;
  onUnban?: () => void;
  isBanned?: boolean;

  // Для статистики
  showStats?: boolean;
  stats?: UserStats;

  // Для социальных функций
  onFollow?: () => void;
  onUnfollow?: () => void;
  isFollowing?: boolean;
  followersCount?: number;

  // Настройки отображения
  compact?: boolean;
  showBadge?: boolean;
  theme?: "light" | "dark";
}

// Проблема: даже для простого отображения нужны все эти props!
function UserCard(props: UserCardProps) {
  // Компонент вынужден обрабатывать кучу необязательных props
  // ...
}

// Использование неудобно - нужно передавать undefined/null
<UserCard
  id="1"
  name="John"
  email="john@example.com"
  avatar="/avatar.jpg"
  onEdit={undefined}
  onSave={undefined}
  onCancel={undefined}
  isEditing={undefined}
  onDelete={undefined}
  showDeleteConfirm={undefined}
  // ... и так далее
/>;
```

### ✅ Хорошо: разделение интерфейсов

```tsx
// Маленькие, специализированные интерфейсы
interface BaseUserProps {
  id: string;
  name: string;
  email: string;
  avatar: string;
}

interface EditableUserProps {
  onEdit: () => void;
  onSave: (user: User) => void;
  onCancel: () => void;
  isEditing: boolean;
}

interface DeletableUserProps {
  onDelete: () => void;
  showDeleteConfirm?: boolean;
}

interface AdminUserProps {
  onBan: () => void;
  onUnban: () => void;
  isBanned: boolean;
}

interface UserStatsProps {
  stats: UserStats;
}

interface SocialUserProps {
  onFollow: () => void;
  onUnfollow: () => void;
  isFollowing: boolean;
  followersCount: number;
}

// Компоненты используют только нужные интерфейсы
function UserAvatar({ avatar, name }: Pick<BaseUserProps, "avatar" | "name">) {
  return <img src={avatar} alt={name} />;
}

function UserBasicInfo({ name, email }: Pick<BaseUserProps, "name" | "email">) {
  return (
    <div>
      <h3>{name}</h3>
      <p>{email}</p>
    </div>
  );
}

function UserEditActions({
  onEdit,
  onSave,
  onCancel,
  isEditing,
}: EditableUserProps) {
  return isEditing ? (
    <>
      <button onClick={onSave}>Save</button>
      <button onClick={onCancel}>Cancel</button>
    </>
  ) : (
    <button onClick={onEdit}>Edit</button>
  );
}

function UserDeleteButton({ onDelete }: DeletableUserProps) {
  return <button onClick={onDelete}>Delete</button>;
}

function UserSocialActions({
  onFollow,
  onUnfollow,
  isFollowing,
  followersCount,
}: SocialUserProps) {
  return (
    <div>
      <button onClick={isFollowing ? onUnfollow : onFollow}>
        {isFollowing ? "Unfollow" : "Follow"}
      </button>
      <span>{followersCount} followers</span>
    </div>
  );
}

// Композиция - собираем нужные части
function ViewOnlyUserCard(props: BaseUserProps) {
  return (
    <div>
      <UserAvatar {...props} />
      <UserBasicInfo {...props} />
    </div>
  );
}

function EditableUserCard(props: BaseUserProps & EditableUserProps) {
  return (
    <div>
      <UserAvatar {...props} />
      <UserBasicInfo {...props} />
      <UserEditActions {...props} />
    </div>
  );
}

function AdminUserCard(
  props: BaseUserProps & AdminUserProps & DeletableUserProps,
) {
  return (
    <div>
      <UserAvatar {...props} />
      <UserBasicInfo {...props} />
      <UserDeleteButton {...props} />
      <button onClick={props.isBanned ? props.onUnban : props.onBan}>
        {props.isBanned ? "Unban" : "Ban"}
      </button>
    </div>
  );
}

function SocialUserCard(props: BaseUserProps & SocialUserProps) {
  return (
    <div>
      <UserAvatar {...props} />
      <UserBasicInfo {...props} />
      <UserSocialActions {...props} />
    </div>
  );
}
```

### Примеры применения ISP

#### 1. Формы с различными capabilities

```tsx
// Разделенные интерфейсы
interface FormData {
  [key: string]: any;
}

interface Submittable {
  onSubmit: (data: FormData) => void;
}

interface Resettable {
  onReset: () => void;
}

interface Validatable {
  validate: (data: FormData) => Record<string, string>;
}

interface AutoSaveable {
  onAutoSave: (data: FormData) => void;
  autoSaveInterval?: number;
}

// Базовая форма - минимальный интерфейс
function SimpleForm({ onSubmit }: Submittable) {
  const [data, setData] = useState<FormData>({});

  return <form onSubmit={() => onSubmit(data)}>{/* ... */}</form>;
}

// Форма с валидацией - добавляем только нужное
function ValidatedForm({ onSubmit, validate }: Submittable & Validatable) {
  const [data, setData] = useState<FormData>({});
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleSubmit = () => {
    const validationErrors = validate(data);
    if (Object.keys(validationErrors).length === 0) {
      onSubmit(data);
    } else {
      setErrors(validationErrors);
    }
  };

  return <form onSubmit={handleSubmit}>{/* ... */}</form>;
}

// Форма с auto-save - еще одна capability
function AutoSaveForm({
  onSubmit,
  onAutoSave,
  autoSaveInterval = 3000,
}: Submittable & AutoSaveable) {
  const [data, setData] = useState<FormData>({});

  useEffect(() => {
    const interval = setInterval(() => {
      onAutoSave(data);
    }, autoSaveInterval);

    return () => clearInterval(interval);
  }, [data, onAutoSave, autoSaveInterval]);

  return <form onSubmit={() => onSubmit(data)}>{/* ... */}</form>;
}

// Полнофункциональная форма - комбинирует все
function FullFeaturedForm({
  onSubmit,
  onReset,
  validate,
  onAutoSave,
  autoSaveInterval,
}: Submittable & Resettable & Validatable & AutoSaveable) {
  // Реализация всех возможностей
}
```

#### 2. Различные типы списков

```tsx
interface ListItem {
  id: string;
  [key: string]: any;
}

interface Displayable<T> {
  items: T[];
  renderItem: (item: T) => React.ReactNode;
}

interface Selectable<T> {
  selectedIds: string[];
  onSelect: (id: string) => void;
}

interface Sortable<T> {
  sortBy: keyof T;
  sortOrder: "asc" | "desc";
  onSort: (field: keyof T) => void;
}

interface Filterable<T> {
  filter: string;
  onFilter: (filter: string) => void;
}

interface Paginated {
  page: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
}

// Простой список
function SimpleList<T extends ListItem>({ items, renderItem }: Displayable<T>) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>{renderItem(item)}</li>
      ))}
    </ul>
  );
}

// Список с выбором
function SelectableList<T extends ListItem>({
  items,
  renderItem,
  selectedIds,
  onSelect,
}: Displayable<T> & Selectable<T>) {
  return (
    <ul>
      {items.map((item) => (
        <li
          key={item.id}
          onClick={() => onSelect(item.id)}
          className={selectedIds.includes(item.id) ? "selected" : ""}
        >
          {renderItem(item)}
        </li>
      ))}
    </ul>
  );
}

// Список с пагинацией
function PaginatedList<T extends ListItem>({
  items,
  renderItem,
  page,
  pageSize,
  totalItems,
  onPageChange,
}: Displayable<T> & Paginated) {
  return (
    <>
      <ul>
        {items.map((item) => (
          <li key={item.id}>{renderItem(item)}</li>
        ))}
      </ul>
      <Pagination
        page={page}
        pageSize={pageSize}
        totalItems={totalItems}
        onPageChange={onPageChange}
      />
    </>
  );
}
```

---

## D - Dependency Inversion Principle

### Принцип инверсии зависимостей

> **"Модули верхнего уровня не должны зависеть от модулей нижнего уровня. Оба должны зависеть от абстракций"**

В React: компоненты должны зависеть от абстракций (интерфейсов), а не от конкретных реализаций.

### ❌ Плохо: прямая зависимость от конкретной реализации

```tsx
// UserList.tsx - жестко завязан на fetch API
function UserList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // ❌ Прямая зависимость от fetch и конкретного URL
    fetch("https://api.example.com/users")
      .then((res) => res.json())
      .then((data) => {
        setUsers(data);
        setLoading(false);
      });
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}

// Проблемы:
// - Нельзя легко изменить источник данных
// - Сложно тестировать (нужно мокать fetch)
// - Нельзя переиспользовать с другим API
// - Нельзя использовать кэширование или другую стратегию загрузки
```

### ✅ Хорошо: зависимость от абстракции

```tsx
// types/UserService.ts - Абстракция (интерфейс)
interface User {
  id: string;
  name: string;
  email: string;
}

interface UserService {
  getUsers(): Promise<User[]>;
  getUser(id: string): Promise<User>;
  createUser(user: Omit<User, "id">): Promise<User>;
  updateUser(id: string, user: Partial<User>): Promise<User>;
  deleteUser(id: string): Promise<void>;
}

// services/ApiUserService.ts - Конкретная реализация #1
export class ApiUserService implements UserService {
  constructor(private baseUrl: string) {}

  async getUsers(): Promise<User[]> {
    const response = await fetch(`${this.baseUrl}/users`);
    return response.json();
  }

  async getUser(id: string): Promise<User> {
    const response = await fetch(`${this.baseUrl}/users/${id}`);
    return response.json();
  }

  async createUser(user: Omit<User, "id">): Promise<User> {
    const response = await fetch(`${this.baseUrl}/users`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });
    return response.json();
  }

  async updateUser(id: string, user: Partial<User>): Promise<User> {
    const response = await fetch(`${this.baseUrl}/users/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(user),
    });
    return response.json();
  }

  async deleteUser(id: string): Promise<void> {
    await fetch(`${this.baseUrl}/users/${id}`, {
      method: "DELETE",
    });
  }
}

// services/MockUserService.ts - Конкретная реализация #2
export class MockUserService implements UserService {
  private users: User[] = [
    { id: "1", name: "John Doe", email: "john@example.com" },
    { id: "2", name: "Jane Smith", email: "jane@example.com" },
  ];

  async getUsers(): Promise<User[]> {
    return Promise.resolve([...this.users]);
  }

  async getUser(id: string): Promise<User> {
    const user = this.users.find((u) => u.id === id);
    if (!user) throw new Error("User not found");
    return Promise.resolve(user);
  }

  async createUser(user: Omit<User, "id">): Promise<User> {
    const newUser = { ...user, id: String(Date.now()) };
    this.users.push(newUser);
    return Promise.resolve(newUser);
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User> {
    const index = this.users.findIndex((u) => u.id === id);
    if (index === -1) throw new Error("User not found");

    this.users[index] = { ...this.users[index], ...userData };
    return Promise.resolve(this.users[index]);
  }

  async deleteUser(id: string): Promise<void> {
    this.users = this.users.filter((u) => u.id !== id);
    return Promise.resolve();
  }
}

// services/CachedUserService.ts - Конкретная реализация #3 (с кэшированием)
export class CachedUserService implements UserService {
  private cache = new Map<string, User>();
  private listCache: User[] | null = null;

  constructor(private innerService: UserService) {}

  async getUsers(): Promise<User[]> {
    if (this.listCache) {
      return this.listCache;
    }

    const users = await this.innerService.getUsers();
    this.listCache = users;
    users.forEach((user) => this.cache.set(user.id, user));
    return users;
  }

  async getUser(id: string): Promise<User> {
    if (this.cache.has(id)) {
      return this.cache.get(id)!;
    }

    const user = await this.innerService.getUser(id);
    this.cache.set(id, user);
    return user;
  }

  async createUser(user: Omit<User, "id">): Promise<User> {
    const newUser = await this.innerService.createUser(user);
    this.cache.set(newUser.id, newUser);
    this.listCache = null; // Инвалидация кэша
    return newUser;
  }

  async updateUser(id: string, userData: Partial<User>): Promise<User> {
    const updated = await this.innerService.updateUser(id, userData);
    this.cache.set(id, updated);
    this.listCache = null;
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    await this.innerService.deleteUser(id);
    this.cache.delete(id);
    this.listCache = null;
  }
}

// context/UserServiceContext.tsx - Внедрение зависимости через контекст
const UserServiceContext = createContext<UserService | null>(null);

export function UserServiceProvider({
  service,
  children,
}: {
  service: UserService;
  children: React.ReactNode;
}) {
  return (
    <UserServiceContext.Provider value={service}>
      {children}
    </UserServiceContext.Provider>
  );
}

export function useUserService(): UserService {
  const service = useContext(UserServiceContext);
  if (!service) {
    throw new Error("useUserService must be used within UserServiceProvider");
  }
  return service;
}

// components/UserList.tsx - ✅ Зависит от абстракции!
function UserList() {
  const userService = useUserService(); // Получаем абстракцию
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    userService.getUsers().then((data) => {
      setUsers(data);
      setLoading(false);
    });
  }, [userService]);

  if (loading) return <div>Loading...</div>;

  return (
    <ul>
      {users.map((user) => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}

// App.tsx - Выбираем реализацию
function App() {
  // Можем легко менять реализацию!
  const userService = new ApiUserService("https://api.example.com");
  // const userService = new MockUserService(); // Для разработки
  // const userService = new CachedUserService(new ApiUserService('...')); // С кэшем

  return (
    <UserServiceProvider service={userService}>
      <UserList />
    </UserServiceProvider>
  );
}

// tests/UserList.test.tsx - ✅ Легко тестировать!
test("renders user list", async () => {
  const mockService = new MockUserService();

  render(
    <UserServiceProvider service={mockService}>
      <UserList />
    </UserServiceProvider>,
  );

  // Тест использует mock-реализацию
  await waitFor(() => {
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });
});
```

### Примеры применения DIP

#### 1. Абстракция хранилища

```tsx
// storage/StorageService.ts - Абстракция
interface StorageService {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
  clear(): void;
}

// storage/LocalStorageService.ts - Реализация #1
export class LocalStorageService implements StorageService {
  getItem(key: string): string | null {
    return localStorage.getItem(key);
  }

  setItem(key: string, value: string): void {
    localStorage.setItem(key, value);
  }

  removeItem(key: string): void {
    localStorage.removeItem(key);
  }

  clear(): void {
    localStorage.clear();
  }
}

// storage/SessionStorageService.ts - Реализация #2
export class SessionStorageService implements StorageService {
  getItem(key: string): string | null {
    return sessionStorage.getItem(key);
  }

  setItem(key: string, value: string): void {
    sessionStorage.setItem(key, value);
  }

  removeItem(key: string): void {
    sessionStorage.removeItem(key);
  }

  clear(): void {
    sessionStorage.clear();
  }
}

// storage/MemoryStorageService.ts - Реализация #3 (для SSR)
export class MemoryStorageService implements StorageService {
  private storage = new Map<string, string>();

  getItem(key: string): string | null {
    return this.storage.get(key) || null;
  }

  setItem(key: string, value: string): void {
    this.storage.set(key, value);
  }

  removeItem(key: string): void {
    this.storage.delete(key);
  }

  clear(): void {
    this.storage.clear();
  }
}

// hooks/useStorage.ts - Использование абстракции
export function useStorage(storage: StorageService, key: string) {
  const [value, setValue] = useState<string | null>(() => storage.getItem(key));

  const updateValue = (newValue: string) => {
    storage.setItem(key, newValue);
    setValue(newValue);
  };

  const removeValue = () => {
    storage.removeItem(key);
    setValue(null);
  };

  return [value, updateValue, removeValue] as const;
}

// Использование
function App() {
  const storage = new LocalStorageService();
  // const storage = new SessionStorageService(); // Легко заменить!
  // const storage = new MemoryStorageService(); // Для SSR

  const [token, setToken, removeToken] = useStorage(storage, "auth_token");

  // ...
}
```

#### 2. Абстракция логгера

```tsx
// logging/Logger.ts - Абстракция
interface Logger {
  debug(message: string, ...args: any[]): void;
  info(message: string, ...args: any[]): void;
  warn(message: string, ...args: any[]): void;
  error(message: string, ...args: any[]): void;
}

// logging/ConsoleLogger.ts - Реализация #1
export class ConsoleLogger implements Logger {
  debug(message: string, ...args: any[]): void {
    console.debug(`[DEBUG] ${message}`, ...args);
  }

  info(message: string, ...args: any[]): void {
    console.info(`[INFO] ${message}`, ...args);
  }

  warn(message: string, ...args: any[]): void {
    console.warn(`[WARN] ${message}`, ...args);
  }

  error(message: string, ...args: any[]): void {
    console.error(`[ERROR] ${message}`, ...args);
  }
}

// logging/SentryLogger.ts - Реализация #2
export class SentryLogger implements Logger {
  debug(message: string, ...args: any[]): void {
    // Не отправляем debug в Sentry
    console.debug(message, ...args);
  }

  info(message: string, ...args: any[]): void {
    Sentry.captureMessage(message, "info");
  }

  warn(message: string, ...args: any[]): void {
    Sentry.captureMessage(message, "warning");
  }

  error(message: string, ...args: any[]): void {
    Sentry.captureException(new Error(message));
  }
}

// logging/CompositeLogger.ts - Реализация #3 (комбинация)
export class CompositeLogger implements Logger {
  constructor(private loggers: Logger[]) {}

  debug(message: string, ...args: any[]): void {
    this.loggers.forEach((logger) => logger.debug(message, ...args));
  }

  info(message: string, ...args: any[]): void {
    this.loggers.forEach((logger) => logger.info(message, ...args));
  }

  warn(message: string, ...args: any[]): void {
    this.loggers.forEach((logger) => logger.warn(message, ...args));
  }

  error(message: string, ...args: any[]): void {
    this.loggers.forEach((logger) => logger.error(message, ...args));
  }
}

// context/LoggerContext.tsx
const LoggerContext = createContext<Logger | null>(null);

export function LoggerProvider({
  logger,
  children,
}: {
  logger: Logger;
  children: React.ReactNode;
}) {
  return (
    <LoggerContext.Provider value={logger}>{children}</LoggerContext.Provider>
  );
}

export function useLogger(): Logger {
  const logger = useContext(LoggerContext);
  if (!logger) {
    throw new Error("useLogger must be used within LoggerProvider");
  }
  return logger;
}

// Использование
function App() {
  // Development: только console
  const logger = new ConsoleLogger();

  // Production: console + Sentry
  // const logger = new CompositeLogger([
  //   new ConsoleLogger(),
  //   new SentryLogger()
  // ]);

  return (
    <LoggerProvider logger={logger}>
      <MyApp />
    </LoggerProvider>
  );
}

function MyComponent() {
  const logger = useLogger();

  useEffect(() => {
    logger.info("Component mounted");

    return () => {
      logger.debug("Component unmounted");
    };
  }, [logger]);

  const handleError = (error: Error) => {
    logger.error("Something went wrong", error);
  };

  // ...
}
```

#### 3. Абстракция HTTP клиента

```tsx
// http/HttpClient.ts - Абстракция
interface HttpClient {
  get<T>(url: string, config?: RequestConfig): Promise<T>;
  post<T>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  put<T>(url: string, data?: any, config?: RequestConfig): Promise<T>;
  delete<T>(url: string, config?: RequestConfig): Promise<T>;
}

interface RequestConfig {
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

// http/FetchHttpClient.ts - Реализация через fetch
export class FetchHttpClient implements HttpClient {
  constructor(private baseUrl: string) {}

  async get<T>(url: string, config?: RequestConfig): Promise<T> {
    const response = await fetch(this.buildUrl(url, config?.params), {
      method: "GET",
      headers: config?.headers,
    });
    return response.json();
  }

  async post<T>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    const response = await fetch(this.buildUrl(url, config?.params), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...config?.headers,
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async put<T>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    const response = await fetch(this.buildUrl(url, config?.params), {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        ...config?.headers,
      },
      body: JSON.stringify(data),
    });
    return response.json();
  }

  async delete<T>(url: string, config?: RequestConfig): Promise<T> {
    const response = await fetch(this.buildUrl(url, config?.params), {
      method: "DELETE",
      headers: config?.headers,
    });
    return response.json();
  }

  private buildUrl(url: string, params?: Record<string, string>): string {
    const fullUrl = `${this.baseUrl}${url}`;
    if (!params) return fullUrl;

    const searchParams = new URLSearchParams(params);
    return `${fullUrl}?${searchParams.toString()}`;
  }
}

// http/AxiosHttpClient.ts - Реализация через axios
export class AxiosHttpClient implements HttpClient {
  private axios: AxiosInstance;

  constructor(baseUrl: string) {
    this.axios = axios.create({ baseURL: baseUrl });
  }

  async get<T>(url: string, config?: RequestConfig): Promise<T> {
    const response = await this.axios.get<T>(url, {
      headers: config?.headers,
      params: config?.params,
    });
    return response.data;
  }

  async post<T>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    const response = await this.axios.post<T>(url, data, {
      headers: config?.headers,
      params: config?.params,
    });
    return response.data;
  }

  async put<T>(url: string, data?: any, config?: RequestConfig): Promise<T> {
    const response = await this.axios.put<T>(url, data, {
      headers: config?.headers,
      params: config?.params,
    });
    return response.data;
  }

  async delete<T>(url: string, config?: RequestConfig): Promise<T> {
    const response = await this.axios.delete<T>(url, {
      headers: config?.headers,
      params: config?.params,
    });
    return response.data;
  }
}

// Использование в сервисах
class ApiService {
  constructor(private http: HttpClient) {} // Зависимость от абстракции!

  async getUsers(): Promise<User[]> {
    return this.http.get<User[]>("/users");
  }

  async getUser(id: string): Promise<User> {
    return this.http.get<User>(`/users/${id}`);
  }

  async createUser(user: Omit<User, "id">): Promise<User> {
    return this.http.post<User>("/users", user);
  }
}

// App.tsx
function App() {
  // Легко менять реализацию!
  const httpClient = new FetchHttpClient("https://api.example.com");
  // const httpClient = new AxiosHttpClient('https://api.example.com');

  const apiService = new ApiService(httpClient);

  return (
    <ApiServiceProvider service={apiService}>
      <MyApp />
    </ApiServiceProvider>
  );
}
```

---

## Практические примеры

### Пример 1: Модуль корзины покупок (применение всех принципов)

```tsx
// types/Cart.ts
export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  total: number;
}

// interfaces/CartStorage.ts - DIP: абстракция хранилища
export interface CartStorage {
  save(cart: Cart): Promise<void>;
  load(): Promise<Cart | null>;
  clear(): Promise<void>;
}

// services/LocalCartStorage.ts - DIP: реализация
export class LocalCartStorage implements CartStorage {
  private readonly key = "shopping_cart";

  async save(cart: Cart): Promise<void> {
    localStorage.setItem(this.key, JSON.stringify(cart));
  }

  async load(): Promise<Cart | null> {
    const data = localStorage.getItem(this.key);
    return data ? JSON.parse(data) : null;
  }

  async clear(): Promise<void> {
    localStorage.removeItem(this.key);
  }
}

// services/CartCalculator.ts - SRP: только вычисления
export class CartCalculator {
  calculateTotal(items: CartItem[]): number {
    return items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  }

  calculateItemCount(items: CartItem[]): number {
    return items.reduce((sum, item) => sum + item.quantity, 0);
  }

  calculateDiscount(items: CartItem[], discountPercent: number): number {
    const total = this.calculateTotal(items);
    return total * (discountPercent / 100);
  }
}

// services/CartService.ts - SRP: управление корзиной
export class CartService {
  constructor(
    private storage: CartStorage,
    private calculator: CartCalculator,
  ) {}

  async getCart(): Promise<Cart> {
    const cart = await this.storage.load();
    return cart || { items: [], total: 0 };
  }

  async addItem(product: Omit<CartItem, "quantity">): Promise<Cart> {
    const cart = await this.getCart();
    const existingItem = cart.items.find(
      (i) => i.productId === product.productId,
    );

    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.items.push({ ...product, quantity: 1 });
    }

    cart.total = this.calculator.calculateTotal(cart.items);
    await this.storage.save(cart);
    return cart;
  }

  async removeItem(productId: string): Promise<Cart> {
    const cart = await this.getCart();
    cart.items = cart.items.filter((i) => i.productId !== productId);
    cart.total = this.calculator.calculateTotal(cart.items);
    await this.storage.save(cart);
    return cart;
  }

  async updateQuantity(productId: string, quantity: number): Promise<Cart> {
    const cart = await this.getCart();
    const item = cart.items.find((i) => i.productId === productId);

    if (item) {
      item.quantity = quantity;
      if (item.quantity <= 0) {
        return this.removeItem(productId);
      }
    }

    cart.total = this.calculator.calculateTotal(cart.items);
    await this.storage.save(cart);
    return cart;
  }

  async clearCart(): Promise<void> {
    await this.storage.clear();
  }
}

// hooks/useCart.ts - SRP: React интеграция
export function useCart(cartService: CartService) {
  const [cart, setCart] = useState<Cart>({ items: [], total: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    cartService.getCart().then((cart) => {
      setCart(cart);
      setLoading(false);
    });
  }, [cartService]);

  const addItem = useCallback(
    async (product: Omit<CartItem, "quantity">) => {
      const updatedCart = await cartService.addItem(product);
      setCart(updatedCart);
    },
    [cartService],
  );

  const removeItem = useCallback(
    async (productId: string) => {
      const updatedCart = await cartService.removeItem(productId);
      setCart(updatedCart);
    },
    [cartService],
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      const updatedCart = await cartService.updateQuantity(productId, quantity);
      setCart(updatedCart);
    },
    [cartService],
  );

  const clearCart = useCallback(async () => {
    await cartService.clearCart();
    setCart({ items: [], total: 0 });
  }, [cartService]);

  return {
    cart,
    loading,
    addItem,
    removeItem,
    updateQuantity,
    clearCart,
  };
}

// components/CartItem.tsx - SRP: отображение одного элемента
interface CartItemProps {
  item: CartItem;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
}

function CartItemView({ item, onUpdateQuantity, onRemove }: CartItemProps) {
  return (
    <div className="cart-item">
      <h4>{item.name}</h4>
      <p>${item.price}</p>
      <QuantitySelector value={item.quantity} onChange={onUpdateQuantity} />
      <button onClick={onRemove}>Remove</button>
    </div>
  );
}

// components/CartSummary.tsx - SRP: итоги корзины
interface CartSummaryProps {
  total: number;
  itemCount: number;
}

function CartSummary({ total, itemCount }: CartSummaryProps) {
  return (
    <div className="cart-summary">
      <p>Items: {itemCount}</p>
      <p>Total: ${total.toFixed(2)}</p>
    </div>
  );
}

// components/Cart.tsx - Композиция
function Cart() {
  const cartService = useCartService(); // DIP: получаем через контекст
  const { cart, loading, removeItem, updateQuantity } = useCart(cartService);
  const calculator = new CartCalculator();

  if (loading) return <div>Loading...</div>;

  const itemCount = calculator.calculateItemCount(cart.items);

  return (
    <div className="cart">
      <h2>Shopping Cart</h2>

      {cart.items.map((item) => (
        <CartItemView
          key={item.productId}
          item={item}
          onUpdateQuantity={(qty) => updateQuantity(item.productId, qty)}
          onRemove={() => removeItem(item.productId)}
        />
      ))}

      <CartSummary total={cart.total} itemCount={itemCount} />
    </div>
  );
}

// App.tsx - Настройка зависимостей
function App() {
  const cartStorage = new LocalCartStorage();
  const cartCalculator = new CartCalculator();
  const cartService = new CartService(cartStorage, cartCalculator);

  return (
    <CartServiceProvider service={cartService}>
      <Cart />
    </CartServiceProvider>
  );
}
```

---

## Итоги и рекомендации

### Чек-лист по SOLID

#### Single Responsibility Principle ✅

- [ ] Каждый компонент отвечает за одну вещь
- [ ] Логика отделена от представления (custom hooks)
- [ ] Валидация вынесена в отдельные функции
- [ ] API запросы в отдельных сервисах/хуках

#### Open/Closed Principle ✅

- [ ] Новый функционал добавляется через конфигурацию
- [ ] Используется композиция вместо наследования
- [ ] Плагин-системы для расширения
- [ ] Базовые компоненты легко расширяются

#### Liskov Substitution Principle ✅

- [ ] Дочерние компоненты совместимы с базовыми
- [ ] Props интерфейсы согласованы
- [ ] Компоненты взаимозаменяемы
- [ ] Поведение предсказуемо

#### Interface Segregation Principle ✅

- [ ] Маленькие, специализированные интерфейсы
- [ ] Компоненты не зависят от неиспользуемых props
- [ ] Композиция из мелких интерфейсов
- [ ] Опциональные props для дополнительной функциональности

#### Dependency Inversion Principle ✅

- [ ] Зависимости через абстракции (интерфейсы)
- [ ] Использование Context API для DI
- [ ] Легко менять реализации
- [ ] Простое тестирование с моками

### Общие рекомендации

1. **Начинайте с малого** - не пытайтесь применить все принципы сразу
2. **Рефакторинг** - улучшайте архитектуру постепенно
3. **Баланс** - не переусложняйте код ради принципов
4. **Тестируемость** - если сложно тестировать, пересмотрите архитектуру
5. **Читаемость** - код должен быть понятен другим разработчикам

### Когда НЕ применять SOLID

- **Очень простые компоненты** - не нужно усложнять
- **Прототипы** - быстрая разработка важнее архитектуры
- **Одноразовый код** - если не будет поддерживаться
- **Малые проекты** - overhead может быть неоправдан

### Метрики качества кода

✅ **Хороший код:**

- Легко понять за 5 минут
- Легко изменить без рисков
- Легко протестировать
- Легко переиспользовать
- Мало дублирования

❌ **Плохой код:**

- "Божественные" компоненты (>300 строк)
- Жесткие зависимости
- Дублирование логики
- Сложно тестировать
- Изменение ломает другие части

---

**Дата создания**: 30 января 2026
