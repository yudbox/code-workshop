# Руководство по WebSockets

## Обзор

Это руководство охватывает работу с WebSockets для real-time коммуникации в веб-приложениях. WebSockets обеспечивают full-duplex двунаправленную связь между клиентом и сервером, идеально подходя для live updates, чатов, уведомлений и collaborative features.

---

## Содержание

1. [Основы WebSocket](#основы-websocket)
2. [Client-Side Implementation](#client-side-implementation)
3. [React Integration](#react-integration)
4. [Advanced Patterns](#advanced-patterns)
5. [Error Handling и Reconnection](#error-handling-и-reconnection)
6. [Security Best Practices](#security-best-practices)
7. [Testing WebSockets](#testing-websockets)
8. [Real-World Examples](#real-world-examples)

---

## 1. Основы WebSocket

### Что такое WebSockets?

WebSocket - это протокол, обеспечивающий постоянное двунаправленное соединение между клиентом и сервером через одно TCP подключение.

### Аналогия с Реальной Жизнью

**Представьте себе два способа общения:**

**HTTP - это как отправка писем по почте:**

- Вы пишете письмо (request) и отправляете его на почту
- Ждёте, пока почтальон доставит письмо получателю
- Получатель читает письмо, пишет ответ (response)
- Ждёте, пока ответ вернётся к вам
- Для каждого нового вопроса - новое письмо!
- Это медленно и не интерактивно

**WebSocket - это как телефонный звонок:**

- Вы набираете номер (handshake)
- Устанавливается соединение (connection open)
- Теперь вы можете говорить в любой момент, не дожидаясь очереди
- Собеседник тоже может начать говорить в любой момент
- Разговор продолжается, пока кто-то не положит трубку
- Это быстро и интерактивно!

### Техническое Сравнение: HTTP vs WebSocket

| Характеристика   | HTTP                                    | WebSocket                                           |
| ---------------- | --------------------------------------- | --------------------------------------------------- |
| **Модель связи** | Request-Response (запрос-ответ)         | Full-Duplex (двусторонняя одновременно)             |
| **Инициатор**    | Только клиент может начать              | Обе стороны могут отправлять данные                 |
| **Соединение**   | Новое для каждого запроса               | Одно постоянное соединение                          |
| **Overhead**     | Headers при каждом запросе (~800 bytes) | Headers только при handshake (~2 bytes per message) |
| **Latency**      | Высокая (новое подключение каждый раз)  | Низкая (соединение уже установлено)                 |
| **Use Case**     | CRUD операции, загрузка страниц         | Real-time обновления, чаты, стриминг                |

**Наглядный пример производительности:**

```
HTTP Polling (каждую секунду запрашиваем обновления):
┌─────┐     ┌─────┐     ┌─────┐     ┌─────┐
│ Req │ --> │ Res │     │ Req │ --> │ Res │  ... (1000 запросов/сек = ~800KB headers)
└─────┘     └─────┘     └─────┘     └─────┘
   ↑___________|           ↑___________|     (задержка на каждое подключение)

WebSocket (постоянное соединение):
┌──────────────────────────────────────────┐
│  ←→  ←→  ←→  ←→  ←→  ←→  ←→  ←→  ←→  ←→  │  (сообщения в обе стороны без задержек)
└──────────────────────────────────────────┘
   (1000 сообщений/сек = ~2KB headers)
```

### Когда Использовать WebSockets?

**✅ Идеальные Сценарии:**

1. **Live Updates (Живые Обновления)**
   - **Примеры:** Котировки акций, спортивные счета, курсы валют
   - **Почему:** Данные меняются постоянно, клиенту нужны мгновенные обновления
   - **Альтернатива (HTTP):** Нужно опрашивать сервер каждую секунду = 3600 запросов/час
   - **С WebSocket:** Одно соединение, сервер сам отправляет обновления

2. **Chat Applications (Чаты)**
   - **Примеры:** Slack, WhatsApp Web, Discord
   - **Почему:** Сообщения должны приходить мгновенно, без задержек
   - **Альтернатива (HTTP):** Постоянное polling = "Есть новые сообщения? Нет. Есть? Нет. Есть?"
   - **С WebSocket:** Сообщение отправлено → мгновенно получено

3. **Collaborative Editing (Совместное Редактирование)**
   - **Примеры:** Google Docs, Figma, Notion
   - **Почему:** Изменения одного пользователя должны быть видны другим в реальном времени
   - **Альтернатива (HTTP):** Conflict resolution будет кошмаром
   - **С WebSocket:** Каждое нажатие клавиши синхронизируется между пользователями

4. **Real-time Notifications (Уведомления в Реальном Времени)**
   - **Примеры:** Facebook notifications, email alerts, order updates
   - **Почему:** Пользователь должен узнать о событии немедленно
   - **Альтернатива (HTTP):** Push notifications или постоянный polling
   - **С WebSocket:** Событие произошло → уведомление отправлено

5. **Gaming (Игры)**
   - **Примеры:** Multiplayer games, online chess, poker
   - **Почему:** Низкая latency критична для игрового опыта
   - **Альтернатива (HTTP):** Игра будет лагать и тормозить
   - **С WebSocket:** Мгновенная синхронизация состояния игры

6. **Live Tracking (Отслеживание в Реальном Времени)**
   - **Примеры:** Uber (местоположение водителя), доставка еды, посылки
   - **Почему:** Позиция меняется постоянно, нужно видеть на карте
   - **Альтернатива (HTTP):** Polling каждые 5 секунд = прерывистое движение
   - **С WebSocket:** Плавное движение маркера на карте

**❌ Когда НЕ Использовать WebSockets:**

1. **One-time Data Fetching (Однократная Загрузка Данных)**
   - **Пример:** Загрузка списка продуктов при открытии страницы
   - **Почему НЕ WebSocket:** Избыточно держать соединение для одного запроса
   - **Используйте:** REST API (HTTP GET)

2. **Large File Uploads/Downloads (Большие Файлы)**
   - **Пример:** Загрузка фотографий, видео, документов
   - **Почему НЕ WebSocket:** WebSocket не оптимизирован для больших файлов
   - **Используйте:** Chunked HTTP upload, multipart/form-data

3. **SEO-критичный Контент**
   - **Пример:** Blog posts, product pages, landing pages
   - **Почему НЕ WebSocket:** Поисковые роботы не могут индексировать динамический контент
   - **Используйте:** Server-Side Rendering (SSR) с HTTP

4. **Редкие Обновления**
   - **Пример:** Проверка обновлений раз в час
   - **Почему НЕ WebSocket:** Держать соединение открытым нерационально
   - **Используйте:** HTTP polling с большим интервалом

### WebSocket Lifecycle (Жизненный Цикл)

**Детальное Объяснение Каждого Этапа:**

```
┌─────────────────────────────────────────────────────────┐
│  1. HTTP Handshake (Начальное Рукопожатие)             │
│     Client: "Хочу открыть WebSocket соединение!"        │
│     Server: "ОК, переключаемся на WebSocket!"          │
│     Status: HTTP 101 Switching Protocols               │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│  2. Connection Established (Соединение Установлено)     │
│     Protocol: ws:// (небезопасно) или wss:// (TLS)     │
│     State: OPEN (готов к обмену данными)               │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│  3. Bidirectional Communication (Двусторонний Обмен)    │
│     Client → Server: Отправка сообщений                 │
│     Server → Client: Отправка сообщений                 │
│     Одновременно, без очереди, в любое время           │
└─────────────────────────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────┐
│  4. Connection Close (Закрытие Соединения)              │
│     Причины:                                            │
│     - Пользователь закрыл страницу                      │
│     - Сервер перезагрузился                            │
│     - Проблемы с сетью                                 │
│     - Timeout (нет активности долгое время)            │
└─────────────────────────────────────────────────────────┘
```

**HTTP Handshake - Как Это Работает:**

Клиент отправляет специальный HTTP запрос с заголовками upgrade:

```
GET /ws HTTP/1.1
Host: api.example.com
Upgrade: websocket                    ← Просим переключиться на WebSocket
Connection: Upgrade                   ← Хотим изменить протокол
Sec-WebSocket-Key: dGhlIHNhbXBsZQ==  ← Ключ для безопасности
Sec-WebSocket-Version: 13            ← Версия протокола
```

Сервер отвечает:

```
HTTP/1.1 101 Switching Protocols     ← Переключаемся!
Upgrade: websocket
Connection: Upgrade
Sec-WebSocket-Accept: s3pPLMBi...    ← Подтверждение ключа
```

После этого HTTP протокол "исчезает", и соединение становится чистым WebSocket!

---

## 2. Client-Side Implementation

### Архитектура WebSocket Connection

**Концептуальная Модель:**

Представьте WebSocket как "трубу" между клиентом и сервером:

```
┌──────────────┐                             ┌──────────────┐
│   Browser    │          WebSocket          │    Server    │
│              │ ←─────────────────────────→ │              │
│  JavaScript  │      Persistent Pipe        │   Node.js    │
│    Client    │   (Постоянная "труба")      │   Backend    │
└──────────────┘                             └──────────────┘
       ↑                                            ↑
       │                                            │
   send() ────────── messages ──────────────→ onmessage
   onmessage ←────── messages ──────────── send()
```

**Основные Сущности:**

1. **WebSocket Object** - JavaScript объект, представляющий соединение
2. **readyState** - Текущее состояние соединения (0-3)
3. **Event Handlers** - Обработчики событий (open, message, error, close)
4. **send()** - Метод для отправки данных
5. **close()** - Метод для закрытия соединения

**States (Состояния Соединения):**

```
CONNECTING (0) → Устанавливаем соединение...
                 (рукопожатие в процессе)
                          ↓
OPEN (1)       → ✅ Соединение активно!
                 (можно отправлять/получать сообщения)
                          ↓
CLOSING (2)    → Закрываем соединение...
                 (отправлен close frame)
                          ↓
CLOSED (3)     → ❌ Соединение закрыто
                 (дальнейшая коммуникация невозможна)
```

**Важное Правило:** Отправлять сообщения можно ТОЛЬКО в состоянии OPEN (1)!

### Базовое Подключение

```javascript
// Создание WebSocket соединения
const socket = new WebSocket('wss://api.example.com/ws');

// Connection opened
socket.addEventListener('open', (event) => {
  console.log('WebSocket connected');

  // Отправка данных на сервер
  socket.send(
    JSON.stringify({
      type: 'subscribe',
      channel: 'products',
    }),
  );
});

// Получение сообщений от сервера
socket.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  console.log('Message from server:', data);

  // Обработка разных типов сообщений
  switch (data.type) {
    case 'product_update':
      updateProductUI(data.payload);
      break;
    case 'price_change':
      updatePriceUI(data.payload);
      break;
    case 'stock_update':
      updateStockUI(data.payload);
      break;
  }
});

// Обработка ошибок
socket.addEventListener('error', (error) => {
  console.error('WebSocket error:', error);
});

// Connection closed
socket.addEventListener('close', (event) => {
  console.log('WebSocket disconnected', event.code, event.reason);

  if (!event.wasClean) {
    // Abnormal closure - попробовать переподключиться
    reconnect();
  }
});

// Отправка данных
const sendMessage = (type, payload) => {
  if (socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type, payload }));
  } else {
    console.warn('WebSocket is not open. Current state:', socket.readyState);
  }
};

// Закрытие соединения
const closeConnection = () => {
  socket.close(1000, 'User navigated away');
};
```

### WebSocket States (readyState)

```javascript
const states = {
  [WebSocket.CONNECTING]: 'CONNECTING', // 0 - соединение устанавливается
  [WebSocket.OPEN]: 'OPEN', // 1 - соединение открыто
  [WebSocket.CLOSING]: 'CLOSING', // 2 - соединение закрывается
  [WebSocket.CLOSED]: 'CLOSED', // 3 - соединение закрыто
};

console.log('Current state:', states[socket.readyState]);

// Проверка перед отправкой
if (socket.readyState === WebSocket.OPEN) {
  socket.send(data);
}
```

### Отправка Разных Типов Данных

```javascript
// Строка (string)
socket.send('Hello, Server!');

// JSON
socket.send(
  JSON.stringify({
    action: 'chat_message',
    message: 'Hello, World!',
    userId: 123,
  }),
);

// ArrayBuffer (binary data)
const buffer = new ArrayBuffer(8);
const view = new DataView(buffer);
view.setInt32(0, 42);
socket.send(buffer);

// Blob (file upload)
const blob = new Blob(['Hello'], { type: 'text/plain' });
socket.send(blob);
```

---

## 3. React Integration

### Custom Hook: useWebSocket

```javascript
import { useEffect, useRef, useState, useCallback } from 'react';

/**
 * Custom hook для WebSocket соединения
 * @param {string} url - WebSocket URL
 * @param {Object} options - Опции конфигурации
 */
export const useWebSocket = (url, options = {}) => {
  const {
    onOpen,
    onMessage,
    onError,
    onClose,
    reconnect = true,
    reconnectAttempts = 5,
    reconnectInterval = 3000,
  } = options;

  const [isConnected, setIsConnected] = useState(false);
  const [lastMessage, setLastMessage] = useState(null);
  const socketRef = useRef(null);
  const reconnectCountRef = useRef(0);
  const reconnectTimeoutRef = useRef(null);

  // Функция для подключения
  const connect = useCallback(() => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      return; // Уже подключено
    }

    const socket = new WebSocket(url);
    socketRef.current = socket;

    socket.onopen = (event) => {
      console.log('✅ WebSocket connected');
      setIsConnected(true);
      reconnectCountRef.current = 0; // Reset reconnect counter
      onOpen?.(event);
    };

    socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setLastMessage(data);
      onMessage?.(data);
    };

    socket.onerror = (error) => {
      console.error('❌ WebSocket error:', error);
      onError?.(error);
    };

    socket.onclose = (event) => {
      console.log('🔌 WebSocket closed', event.code, event.reason);
      setIsConnected(false);
      socketRef.current = null;
      onClose?.(event);

      // Auto-reconnect logic
      if (reconnect && !event.wasClean && reconnectCountRef.current < reconnectAttempts) {
        reconnectCountRef.current += 1;
        console.log(`🔄 Reconnecting... Attempt ${reconnectCountRef.current}/${reconnectAttempts}`);

        reconnectTimeoutRef.current = setTimeout(() => {
          connect();
        }, reconnectInterval);
      }
    };
  }, [url, onOpen, onMessage, onError, onClose, reconnect, reconnectAttempts, reconnectInterval]);

  // Initialize connection on mount
  useEffect(() => {
    connect();

    // Cleanup on unmount
    return () => {
      if (reconnectTimeoutRef.current) {
        clearTimeout(reconnectTimeoutRef.current);
      }
      if (socketRef.current) {
        socketRef.current.close(1000, 'Component unmounted');
      }
    };
  }, [connect]);

  // Send message function
  const sendMessage = useCallback((data) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      const message = typeof data === 'string' ? data : JSON.stringify(data);
      socketRef.current.send(message);
    } else {
      console.warn('Cannot send message - WebSocket is not open');
    }
  }, []);

  // Manual disconnect
  const disconnect = useCallback(() => {
    if (socketRef.current) {
      socketRef.current.close(1000, 'Manual disconnect');
    }
  }, []);

  return {
    isConnected,
    lastMessage,
    sendMessage,
    disconnect,
  };
};
```

### Использование useWebSocket Hook

```javascript
import React, { useEffect, useState } from 'react';
import { useWebSocket } from './hooks/useWebSocket';

export const LiveProductPrices = ({ productIds }) => {
  const [prices, setPrices] = useState({});

  const { isConnected, lastMessage, sendMessage } = useWebSocket('wss://api.example.com/products', {
    onOpen: () => {
      console.log('Connected to product price feed');
    },
    onMessage: (data) => {
      console.log('Received price update:', data);
    },
    onError: (error) => {
      console.error('Connection error:', error);
    },
    reconnect: true,
    reconnectAttempts: 10,
    reconnectInterval: 5000,
  });

  // Subscribe to product updates когда подключено
  useEffect(() => {
    if (isConnected) {
      sendMessage({
        type: 'subscribe',
        productIds,
      });
    }

    return () => {
      if (isConnected) {
        sendMessage({
          type: 'unsubscribe',
          productIds,
        });
      }
    };
  }, [isConnected, productIds, sendMessage]);

  // Update prices при получении сообщений
  useEffect(() => {
    if (lastMessage?.type === 'price_update') {
      setPrices((prev) => ({
        ...prev,
        [lastMessage.productId]: lastMessage.price,
      }));
    }
  }, [lastMessage]);

  return (
    <div>
      <div>Status: {isConnected ? '🟢 Connected' : '🔴 Disconnected'}</div>

      <div>
        {productIds.map((id) => (
          <div key={id}>
            Product {id}: €{prices[id] || '—'}
          </div>
        ))}
      </div>
    </div>
  );
};
```

### Context Provider для Global WebSocket

```javascript
import React, { createContext, useContext, useEffect, useState } from 'react';

const WebSocketContext = createContext(null);

export const WebSocketProvider = ({ children, url }) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    const ws = new WebSocket(url);

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
      setSocket(ws);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      setMessages((prev) => [...prev, data]);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
      setSocket(null);
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    return () => {
      ws.close();
    };
  }, [url]);

  const sendMessage = (data) => {
    if (socket?.readyState === WebSocket.OPEN) {
      socket.send(JSON.stringify(data));
    }
  };

  const value = {
    socket,
    isConnected,
    messages,
    sendMessage,
  };

  return <WebSocketContext.Provider value={value}>{children}</WebSocketContext.Provider>;
};

// Hook для использования в компонентах
export const useWebSocketContext = () => {
  const context = useContext(WebSocketContext);
  if (!context) {
    throw new Error('useWebSocketContext must be used within WebSocketProvider');
  }
  return context;
};

// Использование
function App() {
  return (
    <WebSocketProvider url="wss://api.example.com/ws">
      <Dashboard />
    </WebSocketProvider>
  );
}

function Dashboard() {
  const { isConnected, sendMessage, messages } = useWebSocketContext();

  const handleSubscribe = () => {
    sendMessage({ type: 'subscribe', channel: 'orders' });
  };

  return (
    <div>
      <h1>Dashboard</h1>
      <p>Status: {isConnected ? 'Connected' : 'Disconnected'}</p>
      <button onClick={handleSubscribe}>Subscribe to Orders</button>
      <ul>
        {messages.map((msg, idx) => (
          <li key={idx}>{JSON.stringify(msg)}</li>
        ))}
      </ul>
    </div>
  );
}
```

---

## 4. Advanced Patterns

### Понимание Advanced Паттернов

**Зачем Нужны Продвинутые Паттерны?**

Базовое WebSocket соединение работает хорошо в идеальных условиях. Но в реальном мире возникают проблемы:

1. **"Тихая Смерть" Соединения:**
   - Пользователь потерял WiFi на 10 секунд
   - Роутер перезагрузился
   - Сервер упал
   - Но WebSocket не знает об этом! Он думает, что всё ещё подключен

2. **Проблемы с Offline:**
   - Пользователь отправил сообщение
   - Интернет пропал на 5 секунд
   - Сообщение потеряно навсегда!

3. **Memory Leaks:**
   - Пользователь подписался на обновления продукта
   - Ушёл на другую страницу
   - WebSocket всё ещё подписан и получает данные
   - Память утекает!

Продвинутые паттерны решают эти проблемы.

### Heartbeat / Ping-Pong (Проверка Живости)

**Аналогия:**
Представьте, что вы говорите по телефону с другом, но линия очень тихая. Как понять, что друг всё ещё на связи?

- Вы периодически спрашиваете: "Ты меня слышишь?" (PING)
- Друг отвечает: "Да, слышу!" (PONG)
- Если друг не отвечает 30 секунд → связь потеряна, нужно перезвонить

**Как Работает:**

```
Client                                   Server
  │                                         │
  │────────── "ping" ──────────────────────→│  (Каждые 30 секунд)
  │                                         │
  │←────────── "pong" ──────────────────────│  (Ответ в течение 5 секунд)
  │                                         │
  │────────── "ping" ──────────────────────→│
  │                                         │
  │←────────── "pong" ──────────────────────│
  │                                         │
  │────────── "ping" ──────────────────────→│
  │                                         │
  │           ... молчание ...              │  (5 секунд прошло, нет pong)
  │                                         │
  X  Connection считается мертвым!          │
  │                                         │
  │───── Автоматический Reconnect ──────────→│
```

**Почему Это Важно:**

- **Без Heartbeat:** Мёртвое соединение может висеть часами, вы не узнаете
- **С Heartbeat:** Обнаруживаем проблему за 35 секунд (30s PING + 5s PONG timeout)

### Heartbeat / Ping-Pong

```javascript
class WebSocketManager {
  constructor(url) {
    this.url = url;
    this.socket = null;
    this.pingInterval = null;
    this.pongTimeout = null;
    this.PING_INTERVAL = 30000; // 30 seconds
    this.PONG_TIMEOUT = 5000; // 5 seconds
  }

  connect() {
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      console.log('Connected');
      this.startHeartbeat();
    };

    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);

      if (data.type === 'pong') {
        // Сервер ответил на ping
        clearTimeout(this.pongTimeout);
      } else {
        // Обработка обычных сообщений
        this.handleMessage(data);
      }
    };

    this.socket.onclose = () => {
      console.log('Disconnected');
      this.stopHeartbeat();
    };
  }

  startHeartbeat() {
    this.pingInterval = setInterval(() => {
      if (this.socket?.readyState === WebSocket.OPEN) {
        // Отправить ping
        this.socket.send(JSON.stringify({ type: 'ping' }));

        // Ждать pong в течение 5 секунд
        this.pongTimeout = setTimeout(() => {
          console.warn('Pong timeout - reconnecting...');
          this.socket.close();
          this.connect(); // Reconnect
        }, this.PONG_TIMEOUT);
      }
    }, this.PING_INTERVAL);
  }

  stopHeartbeat() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
    }
    if (this.pongTimeout) {
      clearTimeout(this.pongTimeout);
    }
  }

  handleMessage(data) {
    // Handle regular messages
    console.log('Message:', data);
  }

  disconnect() {
    this.stopHeartbeat();
    if (this.socket) {
      this.socket.close(1000, 'User disconnect');
    }
  }
}
```

### Message Queue (Очередь Сообщений для Offline)

**Проблема:**
Представьте, что вы пишете сообщение в чате Telegram:

- Набираете текст: "Привет, как дела?"
- Нажимаете "Отправить"
- В этот момент у вас пропадает интернет на 3 секунды
- Что должно произойти?

**Плохое Решение:**

```
❌ Сообщение потеряно!
❌ Показать ошибку пользователю
❌ Пользователь должен отправить заново
```

**Хорошее Решение (Message Queue):**

```
✅ Сообщение добавляется в локальную очередь
✅ Показываем "Отправка..." (loading state)
✅ Когда интернет появится → автоматически отправляем
✅ Пользователь даже не заметил проблему!
```

**Как Работает Message Queue:**

```
1. Пользователь отправляет сообщение
   ↓
2. Проверяем: WebSocket подключен?
   ├─→ ДА  → Отправляем сразу
   └─→ НЕТ → Добавляем в очередь [msg1]

3. Пользователь отправляет ещё одно
   ↓
4. WebSocket всё ещё не подключен
   → Добавляем в очередь [msg1, msg2]

5. Интернет появился! WebSocket подключился!
   ↓
6. Автоматически отправляем всё из очереди:
   → send(msg1)
   → send(msg2)
   → Очередь пуста!
```

**Визуализация:**

```
Время: 0s - User clicks "Send" (WiFi OFF)
       │
       │  Message → [Queue: "Hello"]
       │  State: Queued ⏳
       │
Время: 2s - User clicks "Send" again
       │
       │  Message → [Queue: "Hello", "How are you?"]
       │  State: Queued ⏳
       │
Время: 5s - WiFi ON! WebSocket Reconnected ✅
       │
       │  Auto-flush queue:
       │  └─→ send("Hello") ✉️
       │  └─→ send("How are you?") ✉️
       │  [Queue: empty]
       │  State: Sent ✅
```

**Real-World Примеры:**

- **WhatsApp:** Checkmarks (⏳ → ✓ → ✓✓)
- **Gmail:** "Sending..." → "Sent"
- **Slack:** Grey → Green checkmark

### Message Queue (для offline support)

```javascript
class WebSocketWithQueue {
  constructor(url) {
    this.url = url;
    this.socket = null;
    this.messageQueue = [];
    this.isConnected = false;
  }

  connect() {
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      this.isConnected = true;
      console.log('Connected - sending queued messages');

      // Отправить все накопленные сообщения
      while (this.messageQueue.length > 0) {
        const message = this.messageQueue.shift();
        this.socket.send(message);
      }
    };

    this.socket.onclose = () => {
      this.isConnected = false;
      console.log('Disconnected');
    };
  }

  send(data) {
    const message = JSON.stringify(data);

    if (this.isConnected && this.socket?.readyState === WebSocket.OPEN) {
      // Отправить сразу
      this.socket.send(message);
    } else {
      // Добавить в очередь
      console.log('Queuing message for later');
      this.messageQueue.push(message);
    }
  }
}

// Использование
const ws = new WebSocketWithQueue('wss://api.example.com/ws');
ws.connect();

// Даже если не подключено, сообщения будут в очереди
ws.send({ type: 'order', productId: 123 });
ws.send({ type: 'order', productId: 456 });
// Когда подключится, оба сообщения отправятся автоматически
```

### Subscription Management

```javascript
class WebSocketSubscriptionManager {
  constructor(url) {
    this.url = url;
    this.socket = null;
    this.subscriptions = new Map(); // channel -> Set of callbacks
  }

  connect() {
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      console.log('Connected');
      // Resubscribe ко всем channels после reconnect
      this.resubscribeAll();
    };

    this.socket.onmessage = (event) => {
      const data = JSON.parse(event.data);
      this.handleMessage(data);
    };
  }

  subscribe(channel, callback) {
    if (!this.subscriptions.has(channel)) {
      this.subscriptions.set(channel, new Set());

      // Отправить subscribe на сервер
      if (this.socket?.readyState === WebSocket.OPEN) {
        this.socket.send(
          JSON.stringify({
            type: 'subscribe',
            channel,
          }),
        );
      }
    }

    this.subscriptions.get(channel).add(callback);

    // Return unsubscribe function
    return () => this.unsubscribe(channel, callback);
  }

  unsubscribe(channel, callback) {
    const callbacks = this.subscriptions.get(channel);
    if (callbacks) {
      callbacks.delete(callback);

      // Если нет больше подписчиков, отписаться от channel
      if (callbacks.size === 0) {
        this.subscriptions.delete(channel);

        if (this.socket?.readyState === WebSocket.OPEN) {
          this.socket.send(
            JSON.stringify({
              type: 'unsubscribe',
              channel,
            }),
          );
        }
      }
    }
  }

  handleMessage(data) {
    const { channel, payload } = data;
    const callbacks = this.subscriptions.get(channel);

    if (callbacks) {
      callbacks.forEach((callback) => {
        try {
          callback(payload);
        } catch (error) {
          console.error('Callback error:', error);
        }
      });
    }
  }

  resubscribeAll() {
    this.subscriptions.forEach((_, channel) => {
      this.socket.send(
        JSON.stringify({
          type: 'subscribe',
          channel,
        }),
      );
    });
  }
}

// Использование с React
const manager = new WebSocketSubscriptionManager('wss://api.example.com/ws');
manager.connect();

function ProductPrice({ productId }) {
  const [price, setPrice] = useState(null);

  useEffect(() => {
    const unsubscribe = manager.subscribe(`product:${productId}`, (data) => {
      setPrice(data.price);
    });

    return unsubscribe; // Cleanup
  }, [productId]);

  return <div>Price: €{price}</div>;
}
```

---

## 5. Error Handling и Reconnection

### Почему Reconnection Критична?

**Реальная Ситуация:**
Ваш пользователь в метро, едет на работу, смотрит live updates акций на вашем сайте:

```
08:00 → WiFi в метро ✅ Connected
08:05 → Поезд в туннеле ❌ Connection Lost
08:07 → Выехал из туннеля ✅ Need to reconnect!
```

**Без Auto-Reconnect:**

```
❌ Пользователь видит: "Connection lost"
❌ Должен сам нажать "Reconnect"
❌ Пока нажимает - пропустил важное обновление
❌ Плохой UX!
```

**С Auto-Reconnect:**

```
✅ Соединение восстанавливается автоматически
✅ Пользователь даже не заметил
✅ Все обновления синхронизированы
✅ Отличный UX!
```

### Проблема "Наивного" Reconnect

**Плохой Подход (Reconnect Сразу):**

```javascript
// ❌ Плохо!
socket.onclose = () => {
  connect(); // Сразу переподключаемся
};
```

**Почему Плохо:**

```
Сервер упал на 30 секунд...

Time: 0s   → Connection lost
Time: 0.1s → Try reconnect... FAILED ❌
Time: 0.2s → Try reconnect... FAILED ❌
Time: 0.3s → Try reconnect... FAILED ❌
... 300 попыток за 30 секунд!

Результат:
- Убили батарею на телефоне 🔋
- Создали DDoS на свой же сервер 💥
- Сжгли мобильный трафик пользователя 📱
```

### Exponential Backoff (Решение)

**Умный Подход:**

```
Попытка 1: Подождать 1 секунду
Попытка 2: Подождать 2 секунды  (2^1)
Попытка 3: Подождать 4 секунды  (2^2)
Попытка 4: Подождать 8 секунд   (2^3)
Попытка 5: Подождать 16 секунд  (2^4)
Попытка 6+: Подождать 30 секунд (максимум)
```

**Аналогия:**
Представьте, что вы звоните другу, а он не берёт трубку:

- 1-й раз: Перезвонить через минуту (может, был занят)
- 2-й раз: Перезвонить через 5 минут (может, в душе)
- 3-й раз: Перезвонить через 30 минут (может, на встрече)
- 4-й раз: Перезвонить через час (не хочу быть навязчивым)

Вы не звоните каждую секунду 100 раз подряд!

**Что даёт Exponential Backoff:**

```
✅ Не убиваем батарею
✅ Не создаём DDoS
✅ Даём серверу время восстановиться
✅ Всё равно быстро переподключаемся в большинстве случаев
```

**Jitter (Случайная Задержка):**
Добавляем случайность 0-1 секунду, чтобы тысячи клиентов не реконнектились одновременно:

```
Attempt 1: 1s + 0.3s random = 1.3s
Attempt 2: 2s + 0.7s random = 2.7s
Attempt 3: 4s + 0.5s random = 4.5s
```

**Визуализация:**

```
0s     Connection Lost ❌
│
1s     Try... Success! ✅ (90% случаев решается за 1 попытку)
└─────────────────────────────────────────────────
       Если не получилось:
       │
3s     Try... Success! ✅ (95% случаев решается за 2 попытки)
└─────────────────────────────────────────────────
       Если не получилось:
       │
7s     Try... Failed ❌
       │
15s    Try... Failed ❌
       │
31s    Try... Success! ✅ (99% случаев решается за 5 попыток)
└─────────────────────────────────────────────────
       Если всё ещё не получилось:
       │
61s    Try... Give up ❌ (показать пользователю ошибку)
```

### Exponential Backoff Reconnection

```javascript
class WebSocketWithBackoff {
  constructor(url, options = {}) {
    this.url = url;
    this.socket = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = options.maxAttempts || 10;
    this.baseDelay = options.baseDelay || 1000; // 1 second
    this.maxDelay = options.maxDelay || 30000; // 30 seconds
  }

  connect() {
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      console.log('✅ Connected');
      this.reconnectAttempts = 0; // Reset counter
    };

    this.socket.onclose = (event) => {
      console.log('🔌 Disconnected');

      if (!event.wasClean) {
        this.reconnect();
      }
    };

    this.socket.onerror = (error) => {
      console.error('❌ Error:', error);
    };
  }

  reconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max reconnect attempts reached');
      return;
    }

    this.reconnectAttempts++;

    // Exponential backoff with jitter
    const delay = Math.min(this.baseDelay * Math.pow(2, this.reconnectAttempts - 1), this.maxDelay);
    const jitter = Math.random() * 1000; // 0-1 second jitter
    const totalDelay = delay + jitter;

    console.log(
      `🔄 Reconnecting in ${Math.round(totalDelay / 1000)}s... ` +
        `(Attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`,
    );

    setTimeout(() => {
      this.connect();
    }, totalDelay);
  }

  disconnect() {
    if (this.socket) {
      this.socket.close(1000, 'User disconnect');
    }
  }
}

// Reconnect delays:
// Attempt 1: 1s + jitter
// Attempt 2: 2s + jitter
// Attempt 3: 4s + jitter
// Attempt 4: 8s + jitter
// Attempt 5: 16s + jitter
// Attempt 6+: 30s + jitter (max)
```

### Comprehensive Error Handling

```javascript
const handleWebSocketErrors = (socket) => {
  socket.onerror = (error) => {
    console.error('WebSocket error:', error);

    // Log to error tracking service
    if (window.Sentry) {
      window.Sentry.captureException(error);
    }
  };

  socket.onclose = (event) => {
    const { code, reason, wasClean } = event;

    // Close codes: https://tools.ietf.org/html/rfc6455#section-7.4
    switch (code) {
      case 1000: // Normal closure
        console.log('Connection closed normally');
        break;

      case 1001: // Going Away
        console.log('Server going away or browser navigating');
        break;

      case 1006: // Abnormal Closure
        console.error('Connection lost - no close frame received');
        // Attempt reconnect
        break;

      case 1008: // Policy Violation
        console.error('Connection closed due to policy violation');
        break;

      case 1009: // Message Too Big
        console.error('Message too large');
        break;

      case 1011: // Internal Server Error
        console.error('Server error');
        // Attempt reconnect with backoff
        break;

      case 4000: // Custom application error
        console.error('Application error:', reason);
        break;

      default:
        console.log(`Connection closed with code ${code}: ${reason}`);
    }

    if (!wasClean) {
      // Abnormal closure - implement reconnection
      console.warn('Connection was not closed cleanly');
    }
  };
};
```

---

## 6. Security Best Practices

### Почему Безопасность Критична?

**Представьте Сценарий:**
Ваш пользователь сидит в кафе, подключен к публичному WiFi "Free_Coffee_WiFi".
Он открывает ваше приложение для online banking с live балансом через WebSocket.

**С небезопасным ws:// (незашифровано):**

```
Пользователь ←──── ws://bank.com/balance ────→ Сервер
                          ↑
                          │
                    Хакер видит ВСЁ:
                    - Токен доступа
                    - Баланс счёта
                    - Номер карты
                    - Может изменить данные!
```

**С безопасным wss:// (TLS encryption):**

```
Пользователь ←─ wss://bank.com/balance (encrypted 🔒) ─→ Сервер

            Хакер видит только:
            "!@#$%^&*(@#$%^&*(random encrypted data"
            Невозможно прочитать или изменить!
```

**Аналогия:**

- **ws://** = Кричать секреты в переполненной комнате
- **wss://** = Шептать секреты в звуконепроницаемой комнате

### ws:// vs wss:// (Детальное Сравнение)

| Характеристика        | ws://                         | wss://                          |
| --------------------- | ----------------------------- | ------------------------------- |
| **Шифрование**        | ❌ Нет                        | ✅ TLS/SSL                      |
| **Порт**              | 80                            | 443                             |
| **Скорость**          | Быстрее на 1-2ms              | На 1-2ms медленнее (шифрование) |
| **Безопасность**      | ❌ Может быть перехвачено     | ✅ Защищено                     |
| **Где использовать**  | ТОЛЬКО для local development  | ВСЕГДА в production             |
| **Man-in-the-Middle** | ✅ Возможен                   | ❌ Невозможен                   |
| **Trust**             | ❌ Браузер показывает warning | ✅ Зелёный замочек              |

**Практический Пример Атаки:**

```javascript
// Злоумышленник в кафе перехватывает ws:// трафик:

// Перехваченное сообщение 1:
{
  "type": "auth",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
// ⚠️ Теперь хакер может использовать этот токен!

// Перехваченное сообщение 2:
{
  "type": "transfer",
  "amount": 1000,
  "to": "RECIPIENT_ACCOUNT"
}
// ⚠️ Хакер видит финансовые операции!

// Хакер может даже ИЗМЕНИТЬ сообщение (MITM):
{
  "type": "transfer",
  "amount": 10000,  // Изменено!
  "to": "HACKER_ACCOUNT"  // Изменено!
}
```

**С wss:// всё зашифровано:**

```
Перехваченный трафик:
e4#2$@f*&3h#@9$k2@#f... (бессмысленные байты)
```

### Использование WSS (WebSocket Secure)

```javascript
// ❌ Плохо: незащищенное соединение
const socket = new WebSocket('ws://api.example.com/ws');

// ✅ Хорошо: защищенное соединение (TLS)
const socket = new WebSocket('wss://api.example.com/ws');
```

### Authentication

```javascript
// Option 1: Token в URL query parameter
const token = localStorage.getItem('authToken');
const socket = new WebSocket(`wss://api.example.com/ws?token=${token}`);

// Option 2: Token в первом сообщении
const socket = new WebSocket('wss://api.example.com/ws');

socket.onopen = () => {
  socket.send(
    JSON.stringify({
      type: 'authenticate',
      token: localStorage.getItem('authToken'),
    }),
  );
};

// Option 3: Token в subprotocol (HTTP header)
const socket = new WebSocket('wss://api.example.com/ws', [
  `bearer.${localStorage.getItem('authToken')}`,
]);
```

### Input Validation

```javascript
// Валидация входящих сообщений
socket.onmessage = (event) => {
  try {
    const data = JSON.parse(event.data);

    // Validate structure
    if (!data.type || !data.payload) {
      console.error('Invalid message format');
      return;
    }

    // Validate message type
    const allowedTypes = ['price_update', 'stock_update', 'notification'];
    if (!allowedTypes.includes(data.type)) {
      console.error('Unknown message type:', data.type);
      return;
    }

    // Validate payload
    if (data.type === 'price_update') {
      if (typeof data.payload.price !== 'number' || data.payload.price < 0) {
        console.error('Invalid price value');
        return;
      }
    }

    // Process validated message
    handleMessage(data);
  } catch (error) {
    console.error('Failed to parse message:', error);
  }
};
```

### Rate Limiting (Client-side)

```javascript
class RateLimitedWebSocket {
  constructor(url, maxMessagesPerSecond = 10) {
    this.socket = new WebSocket(url);
    this.messageQueue = [];
    this.maxMessagesPerSecond = maxMessagesPerSecond;
    this.messageInterval = 1000 / maxMessagesPerSecond;
    this.lastMessageTime = 0;
  }

  send(data) {
    const now = Date.now();
    const timeSinceLastMessage = now - this.lastMessageTime;

    if (timeSinceLastMessage >= this.messageInterval) {
      // Can send immediately
      this.socket.send(JSON.stringify(data));
      this.lastMessageTime = now;
    } else {
      // Queue for later
      const delay = this.messageInterval - timeSinceLastMessage;
      setTimeout(() => {
        this.socket.send(JSON.stringify(data));
        this.lastMessageTime = Date.now();
      }, delay);
    }
  }
}
```

---

## 7. Testing WebSockets

### Mock WebSocket для Unit Tests

```javascript
// __mocks__/WebSocket.js
class MockWebSocket {
  static CONNECTING = 0;
  static OPEN = 1;
  static CLOSING = 2;
  static CLOSED = 3;

  constructor(url) {
    this.url = url;
    this.readyState = MockWebSocket.CONNECTING;
    this.onopen = null;
    this.onmessage = null;
    this.onerror = null;
    this.onclose = null;

    // Simulate connection
    setTimeout(() => {
      this.readyState = MockWebSocket.OPEN;
      if (this.onopen) {
        this.onopen(new Event('open'));
      }
    }, 0);
  }

  send(data) {
    if (this.readyState !== MockWebSocket.OPEN) {
      throw new Error('WebSocket is not open');
    }
    // Store sent messages for assertions
    MockWebSocket.sentMessages.push(data);
  }

  close(code, reason) {
    this.readyState = MockWebSocket.CLOSED;
    if (this.onclose) {
      this.onclose({ code, reason, wasClean: code === 1000 });
    }
  }

  // Static methods для testing
  static sentMessages = [];

  static clearSentMessages() {
    MockWebSocket.sentMessages = [];
  }

  static simulateMessage(data) {
    // Найти active mock instance и вызвать onmessage
    if (MockWebSocket.lastInstance && MockWebSocket.lastInstance.onmessage) {
      MockWebSocket.lastInstance.onmessage({
        data: JSON.stringify(data),
      });
    }
  }
}

MockWebSocket.lastInstance = null;

global.WebSocket = MockWebSocket;
```

### Jest Tests

```javascript
import { renderHook, act } from '@testing-library/react';
import { useWebSocket } from './useWebSocket';
import MockWebSocket from './__mocks__/WebSocket';

describe('useWebSocket', () => {
  beforeEach(() => {
    MockWebSocket.clearSentMessages();
    global.WebSocket = MockWebSocket;
  });

  it('establishes connection on mount', () => {
    const { result } = renderHook(() => useWebSocket('wss://test.example.com'));

    expect(result.current.isConnected).toBe(false);

    // Wait for connection
    act(() => {
      jest.runAllTimers();
    });

    expect(result.current.isConnected).toBe(true);
  });

  it('sends messages when connected', () => {
    const { result } = renderHook(() => useWebSocket('wss://test.example.com'));

    act(() => {
      jest.runAllTimers(); // Connect
    });

    act(() => {
      result.current.sendMessage({ type: 'test', data: 'hello' });
    });

    expect(MockWebSocket.sentMessages).toHaveLength(1);
    expect(JSON.parse(MockWebSocket.sentMessages[0])).toEqual({
      type: 'test',
      data: 'hello',
    });
  });

  it('receives messages from server', () => {
    let receivedMessage = null;

    const { result } = renderHook(() =>
      useWebSocket('wss://test.example.com', {
        onMessage: (data) => {
          receivedMessage = data;
        },
      }),
    );

    act(() => {
      jest.runAllTimers(); // Connect
    });

    act(() => {
      MockWebSocket.simulateMessage({
        type: 'update',
        payload: { value: 42 },
      });
    });

    expect(receivedMessage).toEqual({
      type: 'update',
      payload: { value: 42 },
    });
  });

  it('cleans up on unmount', () => {
    const { result, unmount } = renderHook(() => useWebSocket('wss://test.example.com'));

    act(() => {
      jest.runAllTimers(); // Connect
    });

    expect(result.current.isConnected).toBe(true);

    unmount();

    // Connection should be closed
    expect(result.current.isConnected).toBe(false);
  });
});
```

---

## 8. Real-World Examples

### Live Order Tracking

```javascript
const OrderTracker = ({ orderId }) => {
  const [orderStatus, setOrderStatus] = useState('pending');
  const [updates, setUpdates] = useState([]);

  const { isConnected, sendMessage } = useWebSocket('wss://api.example.com/orders', {
    onMessage: (data) => {
      if (data.type === 'order_update' && data.orderId === orderId) {
        setOrderStatus(data.status);
        setUpdates((prev) => [
          ...prev,
          {
            timestamp: new Date(),
            status: data.status,
            message: data.message,
          },
        ]);
      }
    },
  });

  useEffect(() => {
    if (isConnected) {
      sendMessage({
        type: 'track_order',
        orderId,
      });
    }
  }, [isConnected, orderId, sendMessage]);

  return (
    <div>
      <h2>Order #{orderId}</h2>
      <div>Current Status: {orderStatus}</div>

      <h3>Updates:</h3>
      <ul>
        {updates.map((update, idx) => (
          <li key={idx}>
            {update.timestamp.toLocaleTimeString()} - {update.message}
          </li>
        ))}
      </ul>
    </div>
  );
};
```

### Live Stock Updates

```javascript
const StockMonitor = ({ productId }) => {
  const [stock, setStock] = useState({ available: 0, reserved: 0 });

  useWebSocket(`wss://api.example.com/stock/${productId}`, {
    onMessage: (data) => {
      if (data.type === 'stock_update') {
        setStock(data.stock);
      }
    },
  });

  const isLowStock = stock.available < 10;
  const isOutOfStock = stock.available === 0;

  return (
    <div>
      {isOutOfStock ? (
        <span style={{ color: 'red' }}>Out of Stock</span>
      ) : isLowStock ? (
        <span style={{ color: 'orange' }}>Only {stock.available} left!</span>
      ) : (
        <span style={{ color: 'green' }}>In Stock ({stock.available})</span>
      )}
    </div>
  );
};
```

### Chat Application

```javascript
const Chat = ({ roomId, userId }) => {
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');

  const { isConnected, sendMessage } = useWebSocket('wss://api.example.com/chat', {
    onOpen: () => {
      sendMessage({
        type: 'join_room',
        roomId,
        userId,
      });
    },
    onMessage: (data) => {
      if (data.type === 'message') {
        setMessages((prev) => [...prev, data.payload]);
      } else if (data.type === 'user_joined') {
        console.log(`${data.username} joined the room`);
      }
    },
  });

  const handleSend = () => {
    if (inputValue.trim() && isConnected) {
      sendMessage({
        type: 'send_message',
        roomId,
        userId,
        message: inputValue,
      });
      setInputValue('');
    }
  };

  return (
    <div>
      <div className="messages">
        {messages.map((msg, idx) => (
          <div key={idx} className={msg.userId === userId ? 'sent' : 'received'}>
            <strong>{msg.username}:</strong> {msg.message}
          </div>
        ))}
      </div>

      <div className="input">
        <input
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          disabled={!isConnected}
          placeholder={isConnected ? 'Type a message...' : 'Connecting...'}
        />
        <button onClick={handleSend} disabled={!isConnected}>
          Send
        </button>
      </div>
    </div>
  );
};
```

---

## Чеклист

### Connection

- [ ] Использовать WSS (не WS) в production
- [ ] Implement reconnection logic с exponential backoff
- [ ] Heartbeat mechanism для detection dead connections
- [ ] Cleanup WebSocket connections on component unmount

### Messages

- [ ] Validate incoming messages (structure и content)
- [ ] Handle JSON parse errors gracefully
- [ ] Rate limiting для outgoing messages
- [ ] Message queue для offline support

### Error Handling

- [ ] Handle всех WebSocket events (open, message, error, close)
- [ ] Log errors to monitoring service
- [ ] User-friendly error messages
- [ ] Graceful degradation когда WebSocket unavailable

### Security

- [ ] Authentication (token validation)
- [ ] Input sanitization
- [ ] CORS properly configured на сервере
- [ ] Rate limiting на сервере

### Performance

- [ ] Minimize message size (compression)
- [ ] Batch updates где возможно
- [ ] Debounce rapid sends
- [ ] Close connections when not needed

### Testing

- [ ] Unit tests с mock WebSocket
- [ ] Integration tests с real connection
- [ ] Test reconnection scenarios
- [ ] Test error handling

---

## Ключевые Выводы

### Когда Использовать

1. **Real-time Updates**: Stock prices, sports scores, live tracking
2. **Bidirectional Communication**: Chat, collaboration, gaming
3. **High-frequency Updates**: Dashboards, monitoring
4. **Low Latency Required**: Trading, gaming, auctions

### Best Practices

1. **Always Use WSS**: Encrypted connection в production
2. **Implement Reconnection**: Automatic с exponential backoff
3. **Heartbeat**: Detect dead connections
4. **Message Validation**: Always validate incoming data
5. **Cleanup**: Close connections properly on unmount

### React Integration

1. **Custom Hook**: Переиспользуемая логика WebSocket
2. **Context Provider**: Для global WebSocket connection
3. **Subscription Management**: Track и cleanup подписок
4. **Message Queue**: Handle offline scenarios

### Error Handling

1. **Comprehensive**: Handle все события (open, message, error, close)
2. **Reconnection**: Automatic с intelligent backoff
3. **User Feedback**: Show connection status
4. **Logging**: Track errors для debugging

### Performance

1. **Minimize Payload**: Только необходимые данные
2. **Batch Updates**: Group multiple changes
3. **Compression**: Use binary formats если нужно
4. **Connection Pooling**: Reuse connections где возможно

---

**Related Guides:**

- [State Management Guide](./STATE_MANAGEMENT_GUIDE.md) - для интеграции WebSocket state с React
- [Performance Optimization Guide](./PERFORMANCE_OPTIMIZATION_GUIDE.md) - оптимизация real-time updates
