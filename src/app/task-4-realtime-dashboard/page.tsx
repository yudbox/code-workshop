/**
 * ЗАДАНИЕ 4: Real-time Dashboard с WebSocket и Charts
 *
 * Время: 45-60 минут
 * Сложность: ⭐⭐⭐⭐⭐
 *
 * Описание:
 * Создать dashboard с real-time метриками
 *
 * Требования:
 * - WebSocket подключение для получения данных каждые 2 секунды
 * - 3-4 графика:
 *   * Line chart (метрики за последние 10 минут)
 *   * Bar chart (сравнение по категориям)
 *   * Pie chart (распределение)
 *   * Числовые метрики (с анимацией изменений)
 * - Обновление графиков без полного перерендера
 * - Фильтры по датам (последний час, день, неделя)
 * - Export данных в CSV/JSON
 * - Reconnection logic при потере соединения
 * - Показывать статус соединения (connected/disconnected/reconnecting)
 *
 * WebSocket Mock (используйте setInterval для имитации):
 * const mockData = {
 *   timestamp: Date.now(),
 *   users: Math.floor(Math.random() * 1000),
 *   revenue: Math.floor(Math.random() * 50000),
 *   orders: Math.floor(Math.random() * 500),
 *   categories: {
 *     electronics: Math.floor(Math.random() * 100),
 *     clothing: Math.floor(Math.random() * 100),
 *     food: Math.floor(Math.random() * 100),
 *   }
 * }
 *
 * Что проверяется:
 * - WebSocket API или имитация real-time
 * - useReducer для сложного state
 * - React.memo, useMemo для оптимизации
 * - Data transformation и aggregation
 * - Charting libraries (recharts, chart.js, или D3)
 * - Error recovery patterns
 * - Memory management (ограничение размера истории данных)
 */

"use client";

export default function Task4RealtimeDashboardPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Task 4: Real-time Dashboard</h1>

      <div className="bg-white rounded-lg shadow-md p-6">
        <p className="text-gray-600 mb-4">
          Реализуйте real-time dashboard с графиками
        </p>

        {/* Ваш код здесь */}
      </div>
    </div>
  );
}
