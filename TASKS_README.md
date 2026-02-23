# 🎯 Live Coding Tasks for Senior Frontend Developer

Этот проект содержит 6 практических заданий для подготовки к live coding интервью на позицию Senior React/Next.js Developer.

## 📋 Список заданий

### Task 1: Autocomplete с Debounce (⭐⭐⭐)

**URL:** [/task-1-autocomplete](http://localhost:3000/task-1-autocomplete)  
**Время:** 30-40 минут  
**Ключевые навыки:** React hooks, async, debounce, keyboard navigation

---

### Task 2: Infinite Scroll с Virtualization (⭐⭐⭐⭐)

**URL:** [/task-2-infinite-scroll](http://localhost:3000/task-2-infinite-scroll)  
**Время:** 35-45 минут  
**Ключевые навыки:** Performance optimization, Intersection Observer, virtualization

---

### Task 3: Complex Form с Validation (⭐⭐⭐⭐)

**URL:** [/task-3-complex-form](http://localhost:3000/task-3-complex-form)  
**Время:** 40-50 минут  
**Ключевые навыки:** Forms, validation, dynamic fields, TypeScript

---

### Task 4: Real-time Dashboard (⭐⭐⭐⭐⭐)

**URL:** [/task-4-realtime-dashboard](http://localhost:3000/task-4-realtime-dashboard)  
**Время:** 45-60 минут  
**Ключевые навыки:** WebSocket/real-time, charts, state management, optimization

---

### Task 5: Custom useFetch Hook (⭐⭐⭐⭐)

**URL:** [/task-5-custom-hook](http://localhost:3000/task-5-custom-hook)  
**Время:** 30-40 минут  
**Ключевые навыки:** Advanced React patterns, caching, retry logic, TypeScript generics

---

### Task 6: Filter, Sort & Modal (⭐⭐⭐⭐⭐)

**URL:** [/task-6-filter-sort](http://localhost:3000/task-6-filter-sort)  
**Время:** 50-60 минут  
**Ключевые навыки:** State management, Grid layout, Modal, URL sync, Performance

---

## 🚀 Как начать

1. **Запустите dev server:**

   ```bash
   npm run dev
   ```

2. **Откройте браузер:**
   - Главная страница: http://localhost:3000
   - В хедере есть ссылки Task 1-5

3. **Выберите задание:**
   - Каждая страница содержит детальное описание задания в комментариях
   - Начните с Task 1 или выберите любое другое

4. **Реализуйте решение:**
   - Работайте прямо в файле `src/app/task-X/page.tsx`
   - Создавайте дополнительные компоненты в той же папке
   - Можете создавать custom hooks в `src/hooks/`

---

## 💡 Советы для успешного прохождения

### Общие рекомендации:

- ✅ **Думайте вслух** - объясняйте свой подход
- ✅ **Начинайте с простого** - базовая функциональность → улучшения
- ✅ **Задавайте вопросы** - уточняйте requirements
- ✅ **Называйте trade-offs** - "Использую X вместо Y, потому что..."
- ✅ **Упоминайте production concerns** - безопасность, производительность, a11y

### Структура кода:

- 📁 Создавайте компоненты рядом с page.tsx
- 📁 Custom hooks → `src/hooks/`
- 📁 Утилиты → `src/lib/`
- 📁 Типы → можно в том же файле или `src/types/`

### TypeScript:

```typescript
// ✅ Хорошо - использовать generics
function useFetch<T>(url: string): { data: T | null };

// ❌ Плохо - any
function useFetch(url: string): { data: any };
```

### Performance:

```typescript
// ✅ Хорошо - мемоизация
const filteredData = useMemo(
  () => data.filter((item) => item.name.includes(search)),
  [data, search],
);

// ❌ Плохо - пересчитывается каждый рендер
const filteredData = data.filter((item) => item.name.includes(search));
```

---

## 🎓 Критерии оценки

При проверке решения обращайте внимание на:

### 1. Функциональность (40%)

- ✅ Все требования выполнены
- ✅ Код работает без ошибок
- ✅ Edge cases обработаны

### 2. Code Quality (30%)

- ✅ Читаемость и структура
- ✅ TypeScript types (не any!)
- ✅ Naming conventions
- ✅ DRY principle

### 3. Performance (15%)

- ✅ Нет лишних ре-рендеров
- ✅ Мемоизация где нужно
- ✅ Оптимизация сложных операций

### 4. UX/UI (10%)

- ✅ Loading states
- ✅ Error handling
- ✅ Accessibility (ARIA)
- ✅ Responsive design

### 5. Best Practices (5%)

- ✅ Clean up (useEffect return)
- ✅ AbortController для запросов
- ✅ Error boundaries
- ✅ Separation of concerns

---

## 📊 Прогресс

Отмечайте выполненные задания:

- [ ] Task 1: Autocomplete
- [ ] Task 2: Infinite Scroll
- [ ] Task 3: Complex Form
- [ ] Task 4: Real-time Dashboard
- [ ] Task 5: Custom Hook
- [ ] Task 6: Filter, Sort & Modal

---

## 🔗 Полезные ресурсы

### API для тестирования:

- JSONPlaceholder: https://jsonplaceholder.typicode.com/
- Random User API: https://randomuser.me/
- Fake Store API: https://fakestoreapi.com/

### Документация:

- React: https://react.dev/
- Next.js: https://nextjs.org/docs
- TypeScript: https://www.typescriptlang.org/docs/

### Libraries (опционально):

Вы можете установить любые библиотеки, если считаете нужным:

```bash
# Forms
npm install react-hook-form zod

# Charts
npm install recharts

# Utilities
npm install lodash
```

---

## ✅ Как попросить проверку

Когда решите задание:

1. Убедитесь что код работает
2. Проверьте TypeScript errors: `npm run build`
3. Сообщите мне: "Готов Task X для проверки"
4. Я проверю и дам фидбек

---

## 🎯 Удачи!

Помните: На реальном интервью важно не только правильное решение, но и процесс - как вы думаете, какие вопросы задаете, как справляетесь с проблемами.

**Think out loud!** 🗣️
