# 🔄 State Management Guide

> **Senior Frontend для Tricentis - Redux Toolkit, React Query, Zustand**

---

## 📊 Типы State

**Client State** - UI контролирует (theme, modal open/close)  
**Server State** - бэкенд контролирует (users list, products)

**Главная ошибка:** Redux для server data! ❌ Используй React Query

---

## 🔴 Redux Toolkit - Client State

### Базовая структура

```typescript
// store.ts
import { configureStore } from "@reduxjs/toolkit";

export const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
    ui: uiSlice.reducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// hooks/redux.ts
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
```

### Пример Slice

```typescript
// authSlice.ts
import { createSlice, PayloadAction, createAsyncThunk } from "@reduxjs/toolkit";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  loading: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: false,
};

// Async thunk
export const loginUser = createAsyncThunk(
  "auth/loginUser",
  async (credentials: { email: string; password: string }) => {
    const response = await fetch("/api/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
    return response.json();
  },
);

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User>) => {
      state.user = action.payload;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
      })
      .addCase(loginUser.rejected, (state) => {
        state.loading = false;
      });
  },
});

export const { setUser, logout } = authSlice.actions;
```

### Использование

```typescript
function UserProfile() {
  const dispatch = useAppDispatch();
  const { user, isAuthenticated } = useAppSelector(state => state.auth);

  return (
    <div>
      {isAuthenticated && <p>{user?.name}</p>}
      <button onClick={() => dispatch(logout())}>Logout</button>
    </div>
  );
}
```

---

## 🟢 React Query - Server State

### Setup

```typescript
// app.tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60 * 1000, // 1 minute
      retry: 3,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <YourApp />
    </QueryClientProvider>
  );
}
```

### useQuery - GET запросы

```typescript
// hooks/useUsers.ts
import { useQuery } from '@tanstack/react-query';

async function fetchUsers(): Promise<User[]> {
  const res = await fetch('/api/users');
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}

export function useUsers() {
  return useQuery({
    queryKey: ['users'],
    queryFn: fetchUsers,
    staleTime: 5 * 60 * 1000,
  });
}

// Использование
function UsersList() {
  const { data: users, isLoading, error, refetch } = useUsers();

  if (isLoading) return <Spinner />;
  if (error) return <Error message={error.message} />;

  return (
    <>
      <button onClick={() => refetch()}>Refresh</button>
      {users?.map(user => <div key={user.id}>{user.name}</div>)}
    </>
  );
}
```

### useMutation - POST/PUT/DELETE

```typescript
// hooks/useCreateUser.ts
import { useMutation, useQueryClient } from '@tanstack/react-query';

async function createUser(user: NewUser): Promise<User> {
  const res = await fetch('/api/users', {
    method: 'POST',
    body: JSON.stringify(user),
  });
  return res.json();
}

export function useCreateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
    },
  });
}

// Использование
function CreateUserForm() {
  const createUser = useCreateUser();

  const handleSubmit = (data: FormData) => {
    createUser.mutate(data, {
      onSuccess: () => toast.success('Created!'),
      onError: (err) => toast.error(err.message),
    });
  };

  return <button disabled={createUser.isPending}>Create</button>;
}
```

### Optimistic Updates

```typescript
export function useUpdateUser() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateUser,
    onMutate: async (updated) => {
      await queryClient.cancelQueries({ queryKey: ["users", updated.id] });

      const previous = queryClient.getQueryData(["users", updated.id]);
      queryClient.setQueryData(["users", updated.id], updated);

      return { previous };
    },
    onError: (err, updated, context) => {
      queryClient.setQueryData(["users", updated.id], context.previous);
    },
    onSettled: (updated) => {
      queryClient.invalidateQueries({ queryKey: ["users", updated.id] });
    },
  });
}
```

---

## 🟡 Zustand - Lightweight Alternative

```typescript
// store/useAuthStore.ts
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface AuthState {
  user: User | null;
  isAuth: boolean;
  setUser: (user: User) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      isAuth: false,
      setUser: (user) => set({ user, isAuth: true }),
      logout: () => set({ user: null, isAuth: false }),
    }),
    { name: 'auth-storage' }
  )
);

// Использование (no Provider!)
function UserProfile() {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  return <button onClick={logout}>Logout {user?.name}</button>;
}
```

---

## 🔵 Context API - Simple Cases

```typescript
// context/ThemeContext.tsx
import { createContext, useContext, useState } from 'react';

type Theme = 'light' | 'dark';

const ThemeContext = createContext<{
  theme: Theme;
  toggle: () => void;
} | undefined>(undefined);

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState<Theme>('light');

  return (
    <ThemeContext.Provider value={{
      theme,
      toggle: () => setTheme(t => t === 'light' ? 'dark' : 'light')
    }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be in ThemeProvider');
  return ctx;
}
```

---

## 🎯 When to Use What

```
Server data (API)? → React Query ✅
Global UI state (theme, auth)?
  ├─ Simple → Zustand ✅
  └─ Complex → Redux Toolkit ✅
2-3 components? → Context API ✅
1 component? → useState ✅
```

---

## 💡 Interview Answers

**Q: "Redux vs Context API?"**

"Context для простых случаев (theme, language). Redux Toolkit для сложных (много async actions, middleware, time-travel debugging). Но чаще всего React Query для server state + Zustand для client state - более современный подход с меньшим boilerplate."

**Q: "Server data в Redux или React Query?"**

"React Query! Потому что автоматический caching, background refetch, optimistic updates, no boilerplate. Redux для server data = 50 lines code, React Query = 5 lines."

**Q: "State colocation?"**

"Держи state как можно ближе к компоненту. Lift только когда 2+ компонента нуждаются. Modal isOpen state → в Modal компоненте, не в Redux!"

---

## 📚 Best Practices

1. **React Query** для server data (всегда!)
2. **Zustand** для простого client state
3. **Redux Toolkit** для сложного + middleware
4. **Context** для theme/i18n
5. **State colocation** - lift только когда надо
6. **Normalize** Redux (flat structure, no nested)
7. **Selectors** для derived state
8. **TypeScript** для type-safe state
9. **DevTools** для debugging
10. **Prefetching** для UX (hover → prefetch)

**Golden Rule:** useState → lift when needed → Context → Zustand → Redux 🎯
