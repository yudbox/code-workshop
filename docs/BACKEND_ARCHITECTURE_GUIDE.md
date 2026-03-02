# 🏗️ Backend Architecture Guide - Senior Interview Preparation

> **Полное руководство по архитектурным решениям, паттернам и NestJS для Senior Backend позиции**

---

## 📋 Содержание

1. [Типы Backend Архитектур](#типы-backend-архитектур)
2. [Архитектурные Паттерны](#архитектурные-паттерны)
3. [Design Patterns для Backend](#design-patterns-для-backend)
4. [NestJS: Архитектура и Паттерны](#nestjs-архитектура-и-паттерны)
5. [Выбор Архитектуры для Проекта](#выбор-архитектуры-для-проекта)
6. [Best Practices и Anti-patterns](#best-practices-и-anti-patterns)
7. [Interview Questions & Answers](#interview-questions--answers)

---

## 🎯 Типы Backend Архитектур

### 1. **Monolithic Architecture** (Монолит)

**Описание:** Все компоненты приложения находятся в одной кодовой базе и deployment unit.

**Структура:**

```
monolith-app/
├── controllers/
├── services/
├── repositories/
├── models/
├── middleware/
└── config/
```

**Преимущества:**

- ✅ Простота разработки и deployment
- ✅ Проще debugging и testing
- ✅ Меньше сетевой latency (все в одном процессе)
- ✅ Проще транзакции (single database)
- ✅ Идеально для MVP и small teams

**Недостатки:**

- ❌ Сложность масштабирования (scale только весь monolith)
- ❌ Tight coupling между модулями
- ❌ Slow deployment (нужно деплоить всё приложение)
- ❌ Technology lock-in (один язык/фреймворк для всего)
- ❌ Сложность для больших команд (merge conflicts)

**Когда использовать:**

- 🎯 Small to medium applications
- 🎯 MVP и early-stage стартапы
- 🎯 Команда < 10 разработчиков
- 🎯 Простой бизнес-домен
- 🎯 Ограниченный бюджет

**Пример кода (NestJS Monolith):**

```typescript
// src/app.module.ts
@Module({
  imports: [
    TypeOrmModule.forRoot(databaseConfig),
    UsersModule,
    ProductsModule,
    OrdersModule,
    PaymentsModule,
    NotificationsModule,
  ],
})
export class AppModule {}

// Все модули в одном приложении
```

---

### 2. **Microservices Architecture** (Микросервисы)

**Описание:** Приложение разбито на независимые сервисы, каждый с собственной БД и deployment.

**Структура:**

```
microservices/
├── user-service/
│   ├── src/
│   ├── package.json
│   └── Dockerfile
├── product-service/
│   ├── src/
│   ├── package.json
│   └── Dockerfile
├── order-service/
├── payment-service/
└── api-gateway/
```

**Преимущества:**

- ✅ Независимое масштабирование каждого сервиса
- ✅ Technology diversity (разные языки для разных сервисов)
- ✅ Fault isolation (падение одного сервиса не рушит всё)
- ✅ Быстрый deployment (каждый сервис отдельно)
- ✅ Лучше для больших команд (каждая команда свой сервис)

**Недостатки:**

- ❌ Сложность infrastructure (Kubernetes, service mesh)
- ❌ Distributed transactions (Saga pattern)
- ❌ Network latency между сервисами
- ❌ Debugging complexity (распределенные логи)
- ❌ Higher operational overhead

**Когда использовать:**

- 🎯 Large-scale applications (> 50 разработчиков)
- 🎯 Сложный бизнес-домен (разные bounded contexts)
- 🎯 Нужно независимое масштабирование
- 🎯 Different SLA requirements для разных частей
- 🎯 Multiple teams working independently

**Пример (NestJS Microservices):**

```typescript
// user-service/main.ts
const app = await NestFactory.createMicroservice<MicroserviceOptions>(
  AppModule,
  {
    transport: Transport.TCP,
    options: {
      host: "0.0.0.0",
      port: 3001,
    },
  },
);

// api-gateway/main.ts
@Injectable()
export class UserService {
  constructor(@Inject("USER_SERVICE") private client: ClientProxy) {}

  async getUser(id: string) {
    return this.client.send({ cmd: "get_user" }, { id }).toPromise();
  }
}
```

**Communication Patterns:**

1. **Synchronous** (REST, gRPC)
2. **Asynchronous** (Message Queue: RabbitMQ, Kafka)
3. **Event-Driven** (Event bus)

---

### 3. **Serverless Architecture** (FaaS - Function as a Service)

**Описание:** Код выполняется в виде stateless функций, triggered событиями.

**Структура:**

```
serverless-app/
├── functions/
│   ├── createUser/
│   │   ├── index.ts
│   │   └── handler.ts
│   ├── getUser/
│   └── updateUser/
├── serverless.yml
└── package.json
```

**Преимущества:**

- ✅ Pay-per-execution (не платишь за idle time)
- ✅ Автоматическое масштабирование
- ✅ Zero infrastructure management
- ✅ Быстрый time-to-market
- ✅ Built-in high availability

**Недостатки:**

- ❌ Cold start latency (первый запуск медленный)
- ❌ Vendor lock-in (AWS Lambda, Azure Functions)
- ❌ Debugging сложность
- ❌ Ограничения по времени выполнения (AWS Lambda: 15 минут max)
- ❌ Stateless (нужно использовать external storage)

**Когда использовать:**

- 🎯 Event-driven workloads
- 🎯 Непредсказуемый traffic (спайки нагрузки)
- 🎯 Background jobs (image processing, email sending)
- 🎯 API endpoints с low/medium traffic
- 🎯 Стартапы с ограниченным DevOps ресурсом

**Пример (AWS Lambda + NestJS):**

```typescript
// handler.ts
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { Server } from "http";
import { ExpressAdapter } from "@nestjs/platform-express";
import * as express from "express";
import * as awsServerlessExpress from "aws-serverless-express";
import { APIGatewayProxyEvent, Context } from "aws-lambda";

let cachedServer: Server;

async function bootstrapServer(): Promise<Server> {
  if (!cachedServer) {
    const expressApp = express();
    const nestApp = await NestFactory.create(
      AppModule,
      new ExpressAdapter(expressApp),
    );
    await nestApp.init();
    cachedServer = awsServerlessExpress.createServer(expressApp);
  }
  return cachedServer;
}

export const handler = async (
  event: APIGatewayProxyEvent,
  context: Context,
) => {
  const server = await bootstrapServer();
  return awsServerlessExpress.proxy(server, event, context, "PROMISE").promise;
};
```

---

### 4. **Event-Driven Architecture** (EDA)

**Описание:** Сервисы коммуницируют через события (events), асинхронно.

**Структура:**

```
event-driven/
├── producer-service/
├── consumer-service/
├── event-bus/ (Kafka, RabbitMQ, AWS EventBridge)
└── event-schemas/
```

**Преимущества:**

- ✅ Loose coupling между сервисами
- ✅ Асинхронная обработка (не блокирует основной поток)
- ✅ Easy to add new consumers (новые сервисы слушают события)
- ✅ Event sourcing (audit trail)
- ✅ Real-time data processing

**Недостатки:**

- ❌ Eventual consistency (не immediate)
- ❌ Сложность debugging (distributed events)
- ❌ Event versioning challenges
- ❌ Infrastructure complexity (нужен message broker)
- ❌ Monitoring и observability сложнее

**Когда использовать:**

- 🎯 Real-time notifications
- 🎯 Complex workflows (order processing, payment flows)
- 🎯 Integration между системами
- 🎯 Audit trails и event sourcing
- 🎯 High throughput systems

**Пример (NestJS + RabbitMQ):**

```typescript
// publisher.service.ts
@Injectable()
export class OrderService {
  constructor(@Inject("RABBITMQ_CLIENT") private client: ClientProxy) {}

  async createOrder(orderDto: CreateOrderDto) {
    const order = await this.orderRepository.save(orderDto);

    // Emit event
    this.client.emit("order.created", {
      orderId: order.id,
      userId: order.userId,
      amount: order.amount,
      timestamp: new Date(),
    });

    return order;
  }
}

// subscriber.service.ts
@Controller()
export class PaymentController {
  @EventPattern("order.created")
  async handleOrderCreated(data: OrderCreatedEvent) {
    console.log("Processing payment for order:", data.orderId);
    // Process payment logic
  }
}
```

---

### 5. **Hexagonal Architecture** (Ports & Adapters)

**Описание:** Бизнес-логика изолирована от внешних dependencies через ports и adapters.

**Структура:**

```
hexagonal/
├── domain/              # Core business logic
│   ├── entities/
│   ├── value-objects/
│   └── ports/          # Interfaces
├── application/         # Use cases
│   └── services/
├── adapters/           # Infrastructure
│   ├── inbound/        # Controllers (REST, GraphQL)
│   └── outbound/       # Repositories, External APIs
└── infrastructure/
```

**Преимущества:**

- ✅ Testability (легко mock external dependencies)
- ✅ Независимость от frameworks
- ✅ Замена adapters без изменения бизнес-логики
- ✅ Четкое разделение ответственности
- ✅ Domain-driven design friendly

**Недостатки:**

- ❌ Больше boilerplate кода (interfaces, adapters)
- ❌ Steeper learning curve
- ❌ Overkill для простых CRUD приложений
- ❌ Требует дисциплины команды

**Когда использовать:**

- 🎯 Complex business logic
- 🎯 Enterprise applications
- 🎯 Нужна высокая testability
- 🎯 Частая смена infrastructure (DB, APIs)
- 🎯 Long-lived projects

**Пример (NestJS + Hexagonal):**

```typescript
// domain/ports/user.repository.interface.ts
export interface IUserRepository {
  findById(id: string): Promise<User>;
  save(user: User): Promise<User>;
}

// domain/entities/user.entity.ts
export class User {
  constructor(
    private readonly id: string,
    private email: string,
    private name: string,
  ) {}

  updateEmail(newEmail: string): void {
    if (!this.isValidEmail(newEmail)) {
      throw new Error("Invalid email");
    }
    this.email = newEmail;
  }

  private isValidEmail(email: string): boolean {
    // Business rule
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}

// application/services/user.service.ts
@Injectable()
export class UserService {
  constructor(
    @Inject("IUserRepository")
    private readonly userRepository: IUserRepository,
  ) {}

  async updateUserEmail(id: string, email: string): Promise<User> {
    const user = await this.userRepository.findById(id);
    user.updateEmail(email); // Business logic в entity
    return this.userRepository.save(user);
  }
}

// adapters/outbound/user.repository.ts
@Injectable()
export class UserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private repo: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<User> {
    const entity = await this.repo.findOne({ where: { id } });
    return this.toDomain(entity);
  }

  async save(user: User): Promise<User> {
    const entity = this.toPersistence(user);
    const saved = await this.repo.save(entity);
    return this.toDomain(saved);
  }
}

// adapters/inbound/user.controller.ts
@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Put(":id/email")
  async updateEmail(@Param("id") id: string, @Body() dto: UpdateEmailDto) {
    return this.userService.updateUserEmail(id, dto.email);
  }
}
```

---

### 6. **Layered Architecture** (N-Tier Architecture)

**Описание:** Классическая архитектура с разделением на слои (Presentation, Business, Data).

**Структура:**

```
layered/
├── presentation/      # Controllers, DTOs
├── business/          # Services, Business Logic
├── data/             # Repositories, ORM
└── infrastructure/   # Config, Utilities
```

**Layers:**

1. **Presentation Layer** - HTTP controllers, GraphQL resolvers
2. **Business Layer** - Services, domain logic
3. **Data Access Layer** - Repositories, database queries
4. **Infrastructure Layer** - Cross-cutting concerns (logging, auth)

**Преимущества:**

- ✅ Простота и понятность
- ✅ Четкое разделение ответственности
- ✅ Easy to implement
- ✅ Подходит для большинства приложений
- ✅ Team members легко понимают структуру

**Недостатки:**

- ❌ Tight coupling между layers
- ❌ Сложно тестировать (нужно mock все layers)
- ❌ Может вырасти в spaghetti code
- ❌ Database-centric (domain logic зависит от DB)

**Когда использовать:**

- 🎯 Standard CRUD applications
- 🎯 Small to medium projects
- 🎯 Junior teams (легко понять)
- 🎯 Быстрая разработка
- 🎯 Enterprise applications с не очень сложным domain

**Пример (NestJS Layered):**

```typescript
// presentation/user.controller.ts
@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get(":id")
  async getUser(@Param("id") id: string): Promise<UserDto> {
    return this.userService.getUserById(id);
  }
}

// business/user.service.ts
@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly emailService: EmailService,
  ) {}

  async getUserById(id: string): Promise<UserDto> {
    const user = await this.userRepository.findById(id);
    if (!user) throw new NotFoundException();
    return this.toDto(user);
  }

  async createUser(dto: CreateUserDto): Promise<UserDto> {
    const user = await this.userRepository.create(dto);
    await this.emailService.sendWelcomeEmail(user.email);
    return this.toDto(user);
  }
}

// data/user.repository.ts
@Injectable()
export class UserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private repo: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<UserEntity> {
    return this.repo.findOne({ where: { id } });
  }

  async create(dto: CreateUserDto): Promise<UserEntity> {
    const user = this.repo.create(dto);
    return this.repo.save(user);
  }
}
```

---

## 🏛️ Архитектурные Паттерны

### 1. **Clean Architecture** (Uncle Bob)

**Принцип:** Dependency Rule - зависимости направлены внутрь (к domain).

**Layers (от внутри к наружи):**

```
┌────────────────────────────────────┐
│     External Interfaces            │ ← Frameworks, DB, UI
├────────────────────────────────────┤
│     Interface Adapters             │ ← Controllers, Presenters
├────────────────────────────────────┤
│     Use Cases                      │ ← Application Business Rules
├────────────────────────────────────┤
│     Entities                       │ ← Enterprise Business Rules
└────────────────────────────────────┘
```

**Структура:**

```
clean-architecture/
├── domain/
│   ├── entities/          # Business entities
│   └── interfaces/        # Repository interfaces
├── use-cases/            # Application business rules
│   ├── create-user/
│   ├── get-user/
│   └── update-user/
├── adapters/
│   ├── controllers/       # HTTP/GraphQL adapters
│   └── repositories/      # DB adapters
└── infrastructure/
    ├── database/
    └── config/
```

**Правила:**

- ✅ Domain не зависит от внешних слоев
- ✅ Use cases оркестрируют бизнес-логику
- ✅ Adapters преобразуют данные между слоями
- ✅ Frameworks - это детали (легко заменить)

**Пример:**

```typescript
// domain/entities/user.entity.ts
export class User {
  constructor(
    public readonly id: string,
    public email: string,
    public name: string,
    private password: string,
  ) {}

  changePassword(oldPassword: string, newPassword: string): void {
    if (!this.verifyPassword(oldPassword)) {
      throw new Error("Invalid old password");
    }
    if (newPassword.length < 8) {
      throw new Error("Password too short");
    }
    this.password = this.hashPassword(newPassword);
  }

  private verifyPassword(password: string): boolean {
    // Business logic
    return bcrypt.compareSync(password, this.password);
  }

  private hashPassword(password: string): string {
    return bcrypt.hashSync(password, 10);
  }
}

// domain/interfaces/user.repository.interface.ts
export interface IUserRepository {
  findById(id: string): Promise<User>;
  findByEmail(email: string): Promise<User>;
  save(user: User): Promise<void>;
}

// use-cases/create-user/create-user.use-case.ts
export class CreateUserUseCase {
  constructor(
    private readonly userRepository: IUserRepository,
    private readonly emailService: IEmailService,
  ) {}

  async execute(input: CreateUserInput): Promise<User> {
    // 1. Validate
    const existingUser = await this.userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new Error("Email already exists");
    }

    // 2. Create entity
    const user = new User(
      generateId(),
      input.email,
      input.name,
      hashPassword(input.password),
    );

    // 3. Persist
    await this.userRepository.save(user);

    // 4. Side effects
    await this.emailService.sendWelcomeEmail(user.email);

    return user;
  }
}

// adapters/controllers/user.controller.ts
@Controller("users")
export class UserController {
  constructor(private readonly createUserUseCase: CreateUserUseCase) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    const user = await this.createUserUseCase.execute({
      email: dto.email,
      name: dto.name,
      password: dto.password,
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
    };
  }
}

// adapters/repositories/user.repository.ts
@Injectable()
export class UserRepositoryAdapter implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private repo: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<User> {
    const entity = await this.repo.findOne({ where: { id } });
    return this.toDomain(entity);
  }

  async save(user: User): Promise<void> {
    const entity = this.toPersistence(user);
    await this.repo.save(entity);
  }

  private toDomain(entity: UserEntity): User {
    return new User(entity.id, entity.email, entity.name, entity.password);
  }

  private toPersistence(user: User): UserEntity {
    const entity = new UserEntity();
    entity.id = user.id;
    entity.email = user.email;
    entity.name = user.name;
    // password не expose
    return entity;
  }
}
```

**Преимущества:**

- ✅ Высокая testability (domain тестируется без DB)
- ✅ Независимость от frameworks
- ✅ Бизнес-логика в центре (не в controllers/repos)
- ✅ Easy to maintain и extend

**Недостатки:**

- ❌ Много boilerplate
- ❌ Сложность для juniors
- ❌ Overkill для простых приложений

---

### 2. **CQRS** (Command Query Responsibility Segregation)

**Принцип:** Разделение операций чтения и записи на отдельные модели.

**Структура:**

```
cqrs/
├── commands/
│   ├── create-user.command.ts
│   ├── update-user.command.ts
│   └── handlers/
│       ├── create-user.handler.ts
│       └── update-user.handler.ts
├── queries/
│   ├── get-user.query.ts
│   ├── get-users-list.query.ts
│   └── handlers/
│       ├── get-user.handler.ts
│       └── get-users-list.handler.ts
├── models/
│   ├── write-model/       # Entities для записи
│   └── read-model/        # DTOs для чтения
└── events/
    └── user-created.event.ts
```

**Commands vs Queries:**

| **Commands**                   | **Queries**                      |
| ------------------------------ | -------------------------------- |
| Изменяют state                 | Только читают                    |
| Return void или success status | Return data                      |
| Асинхронные (через event bus)  | Синхронные (сразу результат)     |
| Write DB (normalized)          | Read DB (denormalized, read-opt) |

**Пример (NestJS CQRS):**

```typescript
// commands/create-user.command.ts
export class CreateUserCommand {
  constructor(
    public readonly email: string,
    public readonly name: string,
    public readonly password: string,
  ) {}
}

// commands/handlers/create-user.handler.ts
@CommandHandler(CreateUserCommand)
export class CreateUserCommandHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateUserCommand): Promise<string> {
    // 1. Create user
    const user = new UserEntity();
    user.email = command.email;
    user.name = command.name;
    user.password = await hashPassword(command.password);

    const savedUser = await this.userRepository.save(user);

    // 2. Emit event (для обновления read model)
    this.eventBus.publish(
      new UserCreatedEvent(savedUser.id, savedUser.email, savedUser.name),
    );

    return savedUser.id;
  }
}

// queries/get-user.query.ts
export class GetUserQuery {
  constructor(public readonly userId: string) {}
}

// queries/handlers/get-user.handler.ts
@QueryHandler(GetUserQuery)
export class GetUserQueryHandler implements IQueryHandler<GetUserQuery> {
  constructor(
    @InjectRepository(UserReadModel)
    private readonly userReadRepo: Repository<UserReadModel>,
  ) {}

  async execute(query: GetUserQuery): Promise<UserDto> {
    // Чтение из read-optimized model (может быть denormalized)
    const user = await this.userReadRepo.findOne({
      where: { id: query.userId },
      relations: ["profile", "orders"], // Все данные в одном запросе
    });

    if (!user) throw new NotFoundException();

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      profilePicture: user.profile?.picture,
      totalOrders: user.orders?.length || 0,
    };
  }
}

// events/user-created.event.ts
export class UserCreatedEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
    public readonly name: string,
  ) {}
}

// events/handlers/user-created.handler.ts
@EventsHandler(UserCreatedEvent)
export class UserCreatedEventHandler implements IEventHandler<UserCreatedEvent> {
  constructor(
    @InjectRepository(UserReadModel)
    private readonly readRepo: Repository<UserReadModel>,
  ) {}

  async handle(event: UserCreatedEvent): Promise<void> {
    // Обновить read model
    const readModel = new UserReadModel();
    readModel.id = event.userId;
    readModel.email = event.email;
    readModel.name = event.name;

    await this.readRepo.save(readModel);
  }
}

// controller.ts
@Controller("users")
export class UserController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    const userId = await this.commandBus.execute(
      new CreateUserCommand(dto.email, dto.name, dto.password),
    );
    return { id: userId };
  }

  @Get(":id")
  async getUser(@Param("id") id: string) {
    return this.queryBus.execute(new GetUserQuery(id));
  }
}
```

**CQRS + Event Sourcing:**

```typescript
// events/user-event.ts
export abstract class UserEvent {
  constructor(
    public readonly aggregateId: string,
    public readonly timestamp: Date,
  ) {}
}

export class UserCreatedEvent extends UserEvent {
  constructor(
    aggregateId: string,
    public readonly email: string,
    public readonly name: string,
  ) {
    super(aggregateId, new Date());
  }
}

export class UserEmailChangedEvent extends UserEvent {
  constructor(
    aggregateId: string,
    public readonly newEmail: string,
  ) {
    super(aggregateId, new Date());
  }
}

// aggregates/user.aggregate.ts
export class UserAggregate {
  private id: string;
  private email: string;
  private name: string;
  private version: number = 0;

  // Reconstruct state from events
  loadFromHistory(events: UserEvent[]): void {
    events.forEach((event) => this.apply(event, false));
  }

  // Apply event to state
  private apply(event: UserEvent, isNew: boolean = true): void {
    if (event instanceof UserCreatedEvent) {
      this.id = event.aggregateId;
      this.email = event.email;
      this.name = event.name;
    } else if (event instanceof UserEmailChangedEvent) {
      this.email = event.newEmail;
    }

    if (isNew) {
      this.version++;
      this.uncommittedEvents.push(event);
    }
  }

  changeEmail(newEmail: string): void {
    const event = new UserEmailChangedEvent(this.id, newEmail);
    this.apply(event);
  }
}

// event-store.service.ts
@Injectable()
export class EventStoreService {
  constructor(
    @InjectRepository(EventEntity)
    private repo: Repository<EventEntity>,
  ) {}

  async save(aggregateId: string, events: UserEvent[]): Promise<void> {
    const eventEntities = events.map((event) => ({
      aggregateId,
      eventType: event.constructor.name,
      eventData: JSON.stringify(event),
      timestamp: event.timestamp,
    }));

    await this.repo.save(eventEntities);
  }

  async getEvents(aggregateId: string): Promise<UserEvent[]> {
    const entities = await this.repo.find({
      where: { aggregateId },
      order: { timestamp: "ASC" },
    });

    return entities.map((e) => JSON.parse(e.eventData));
  }
}
```

**Преимущества CQRS:**

- ✅ Оптимизация read/write отдельно
- ✅ Scalability (read и write DB отдельно)
- ✅ Simplified queries (denormalized read models)
- ✅ Event sourcing support
- ✅ Audit trail (все изменения через events)

**Недостатки:**

- ❌ Eventual consistency (read model может отставать)
- ❌ Сложность (больше кода и инфраструктуры)
- ❌ Синхронизация read/write models
- ❌ Debugging complexity

**Когда использовать:**

- 🎯 High read/write throughput (разная нагрузка)
- 🎯 Complex domain logic
- 🎯 Нужен audit trail
- 🎯 Event-driven architecture
- 🎯 Microservices

---

### 3. **Domain-Driven Design (DDD)**

**Принцип:** Моделируй software по бизнес-домену.

**Building Blocks:**

1. **Entity** - объект с уникальным ID
2. **Value Object** - immutable объект без ID
3. **Aggregate** - кластер entities с одним root
4. **Repository** - доступ к aggregates
5. **Domain Service** - бизнес-логика между entities
6. **Domain Event** - что-то произошло в domain
7. **Bounded Context** - граница домена

**Структура:**

```
ddd-app/
├── domain/
│   ├── user/
│   │   ├── entities/
│   │   │   └── user.entity.ts
│   │   ├── value-objects/
│   │   │   ├── email.vo.ts
│   │   │   └── password.vo.ts
│   │   ├── aggregates/
│   │   │   └── user.aggregate.ts
│   │   ├── repositories/
│   │   │   └── user.repository.interface.ts
│   │   ├── services/
│   │   │   └── user-domain.service.ts
│   │   └── events/
│   │       └── user-created.event.ts
│   └── order/
│       ├── entities/
│       ├── value-objects/
│       └── aggregates/
├── application/
│   └── use-cases/
└── infrastructure/
    └── persistence/
```

**Пример:**

```typescript
// domain/user/value-objects/email.vo.ts
export class Email {
  private readonly value: string;

  constructor(email: string) {
    if (!this.isValid(email)) {
      throw new Error("Invalid email format");
    }
    this.value = email.toLowerCase();
  }

  private isValid(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}

// domain/user/value-objects/password.vo.ts
export class Password {
  private readonly hashedValue: string;

  private constructor(hashedValue: string) {
    this.hashedValue = hashedValue;
  }

  static async create(plainPassword: string): Promise<Password> {
    if (plainPassword.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }
    const hashed = await bcrypt.hash(plainPassword, 10);
    return new Password(hashed);
  }

  static fromHash(hash: string): Password {
    return new Password(hash);
  }

  async verify(plainPassword: string): Promise<boolean> {
    return bcrypt.compare(plainPassword, this.hashedValue);
  }

  getHash(): string {
    return this.hashedValue;
  }
}

// domain/user/entities/user.entity.ts
export class UserEntity {
  private constructor(
    private readonly id: string,
    private email: Email,
    private name: string,
    private password: Password,
    private isActive: boolean,
  ) {}

  static create(email: string, name: string, password: string): UserEntity {
    return new UserEntity(
      generateUUID(),
      new Email(email),
      name,
      Password.create(password),
      true,
    );
  }

  changeEmail(newEmail: string): void {
    const email = new Email(newEmail);
    if (this.email.equals(email)) {
      throw new Error("New email is the same as current");
    }
    this.email = email;
  }

  async changePassword(
    oldPassword: string,
    newPassword: string,
  ): Promise<void> {
    const isValid = await this.password.verify(oldPassword);
    if (!isValid) {
      throw new Error("Invalid old password");
    }
    this.password = await Password.create(newPassword);
  }

  deactivate(): void {
    if (!this.isActive) {
      throw new Error("User already deactivated");
    }
    this.isActive = false;
  }

  // Getters
  getId(): string {
    return this.id;
  }
  getEmail(): string {
    return this.email.toString();
  }
  getName(): string {
    return this.name;
  }
  isUserActive(): boolean {
    return this.isActive;
  }
}

// domain/order/value-objects/money.vo.ts
export class Money {
  constructor(
    private readonly amount: number,
    private readonly currency: string,
  ) {
    if (amount < 0) {
      throw new Error("Amount cannot be negative");
    }
  }

  add(other: Money): Money {
    if (this.currency !== other.currency) {
      throw new Error("Cannot add different currencies");
    }
    return new Money(this.amount + other.amount, this.currency);
  }

  multiply(factor: number): Money {
    return new Money(this.amount * factor, this.currency);
  }

  equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  getAmount(): number {
    return this.amount;
  }
  getCurrency(): string {
    return this.currency;
  }
}

// domain/order/entities/order-item.entity.ts
export class OrderItem {
  constructor(
    private readonly productId: string,
    private readonly quantity: number,
    private readonly price: Money,
  ) {
    if (quantity <= 0) {
      throw new Error("Quantity must be positive");
    }
  }

  getTotal(): Money {
    return this.price.multiply(this.quantity);
  }

  getProductId(): string {
    return this.productId;
  }
  getQuantity(): number {
    return this.quantity;
  }
  getPrice(): Money {
    return this.price;
  }
}

// domain/order/aggregates/order.aggregate.ts
export class OrderAggregate {
  private items: OrderItem[] = [];
  private status: OrderStatus = OrderStatus.DRAFT;

  constructor(
    private readonly id: string,
    private readonly userId: string,
  ) {}

  addItem(productId: string, quantity: number, price: Money): void {
    if (this.status !== OrderStatus.DRAFT) {
      throw new Error("Cannot add items to non-draft order");
    }

    const item = new OrderItem(productId, quantity, price);
    this.items.push(item);
  }

  removeItem(productId: string): void {
    if (this.status !== OrderStatus.DRAFT) {
      throw new Error("Cannot remove items from non-draft order");
    }

    this.items = this.items.filter((item) => item.getProductId() !== productId);
  }

  calculateTotal(): Money {
    if (this.items.length === 0) {
      return new Money(0, "USD");
    }

    return this.items
      .map((item) => item.getTotal())
      .reduce((total, itemTotal) => total.add(itemTotal));
  }

  submit(): void {
    if (this.items.length === 0) {
      throw new Error("Cannot submit empty order");
    }
    if (this.status !== OrderStatus.DRAFT) {
      throw new Error("Order already submitted");
    }

    this.status = OrderStatus.PENDING;
    // Emit domain event
    DomainEvents.raise(new OrderSubmittedEvent(this.id, this.userId));
  }

  confirm(): void {
    if (this.status !== OrderStatus.PENDING) {
      throw new Error("Can only confirm pending orders");
    }
    this.status = OrderStatus.CONFIRMED;
    DomainEvents.raise(new OrderConfirmedEvent(this.id));
  }

  cancel(): void {
    if (this.status === OrderStatus.COMPLETED) {
      throw new Error("Cannot cancel completed order");
    }
    this.status = OrderStatus.CANCELLED;
    DomainEvents.raise(new OrderCancelledEvent(this.id));
  }

  // Getters
  getId(): string {
    return this.id;
  }
  getUserId(): string {
    return this.userId;
  }
  getStatus(): OrderStatus {
    return this.status;
  }
  getItems(): OrderItem[] {
    return [...this.items];
  }
}

// domain/order/services/order-domain.service.ts
@Injectable()
export class OrderDomainService {
  canApplyDiscount(order: OrderAggregate, user: UserEntity): boolean {
    // Business rule: только активные пользователи могут получить discount
    if (!user.isUserActive()) {
      return false;
    }

    // Business rule: заказ должен быть больше $50
    const total = order.calculateTotal();
    return total.getAmount() >= 50;
  }

  calculateShipping(order: OrderAggregate, destination: string): Money {
    const total = order.calculateTotal();
    const items = order.getItems();

    // Business logic для расчета доставки
    if (total.getAmount() >= 100) {
      return new Money(0, "USD"); // Free shipping
    }

    const baseShipping = new Money(10, "USD");
    const itemCount = items.length;

    return baseShipping.add(new Money(2 * itemCount, "USD"));
  }
}

// domain/repositories/order.repository.interface.ts
export interface IOrderRepository {
  findById(id: string): Promise<OrderAggregate>;
  findByUserId(userId: string): Promise<OrderAggregate[]>;
  save(order: OrderAggregate): Promise<void>;
  delete(id: string): Promise<void>;
}

// application/use-cases/submit-order.use-case.ts
@Injectable()
export class SubmitOrderUseCase {
  constructor(
    @Inject("IOrderRepository")
    private readonly orderRepo: IOrderRepository,
    @Inject("IUserRepository")
    private readonly userRepo: IUserRepository,
    private readonly orderDomainService: OrderDomainService,
  ) {}

  async execute(orderId: string, userId: string): Promise<void> {
    // 1. Load aggregates
    const order = await this.orderRepo.findById(orderId);
    const user = await this.userRepo.findById(userId);

    // 2. Business validation
    if (order.getUserId() !== userId) {
      throw new Error("Unauthorized");
    }

    if (!user.isUserActive()) {
      throw new Error("Inactive user cannot submit orders");
    }

    // 3. Apply business rules
    if (this.orderDomainService.canApplyDiscount(order, user)) {
      // Apply discount logic
    }

    const shipping = this.orderDomainService.calculateShipping(order, "US");

    // 4. Execute domain logic
    order.submit();

    // 5. Persist
    await this.orderRepo.save(order);

    // 6. Domain events будут обработаны
  }
}
```

**DDD Strategic Patterns:**

**Bounded Context:**

```typescript
// User Context
bounded-contexts/
├── user-context/
│   ├── domain/
│   │   └── user/
│   ├── application/
│   └── infrastructure/

// Order Context
├── order-context/
│   ├── domain/
│   │   └── order/
│   ├── application/
│   └── infrastructure/

// Shared Kernel (общие concepts)
└── shared-kernel/
    └── value-objects/
        └── money.vo.ts
```

**Context Mapping:**

```typescript
// user-context может знать о order-context через ACL
@Injectable()
export class OrderAntiCorruptionLayer {
  constructor(
    @Inject("ORDER_SERVICE")
    private orderService: OrderServiceClient,
  ) {}

  async getUserOrders(userId: string): Promise<UserOrderDto[]> {
    // Получить orders из order-context
    const orders = await this.orderService.getOrdersByUser(userId);

    // Преобразовать в формат user-context
    return orders.map((order) => ({
      orderId: order.id,
      orderDate: order.createdAt,
      totalAmount: order.total,
      status: this.mapOrderStatus(order.status),
    }));
  }

  private mapOrderStatus(orderStatus: string): UserOrderStatus {
    // Mapping между contexts
    const statusMap = {
      PENDING: UserOrderStatus.IN_PROGRESS,
      CONFIRMED: UserOrderStatus.CONFIRMED,
      COMPLETED: UserOrderStatus.DELIVERED,
      CANCELLED: UserOrderStatus.CANCELLED,
    };
    return statusMap[orderStatus];
  }
}
```

**Преимущества DDD:**

- ✅ Бизнес-логика в domain (не в controllers/services)
- ✅ Ubiquitous language (разработчики говорят на языке бизнеса)
- ✅ Bounded contexts изолируют сложность
- ✅ Rich domain model (не anemic entities)
- ✅ Testability (domain logic тестируется изолированно)

**Недостатки:**

- ❌ Steep learning curve
- ❌ Много boilerplate
- ❌ Overkill для простых CRUD
- ❌ Требует хорошего понимания domain

**Когда использовать:**

- 🎯 Complex business logic
- 🎯 Enterprise applications
- 🎯 Long-lived projects
- 🎯 Large teams
- 🎯 Domain experts доступны

---

## 🎨 Design Patterns для Backend

### Creational Patterns

#### 1. **Singleton Pattern**

**Использование:** Database connections, Configuration, Logger

```typescript
// ❌ Плохо: создаем новый instance каждый раз
export class DatabaseConnection {
  constructor() {
    // Expensive operation
    this.connect();
  }
}

// ✅ Хорошо: Singleton
export class DatabaseConnection {
  private static instance: DatabaseConnection;
  private connection: any;

  private constructor() {
    this.connection = createConnection();
  }

  static getInstance(): DatabaseConnection {
    if (!DatabaseConnection.instance) {
      DatabaseConnection.instance = new DatabaseConnection();
    }
    return DatabaseConnection.instance;
  }

  getConnection() {
    return this.connection;
  }
}

// NestJS автоматически делает services singleton
@Injectable() // <- Singleton by default
export class UserService {
  constructor(private db: DatabaseService) {}
}
```

#### 2. **Factory Pattern**

**Использование:** Creating объектов с разной логикой

```typescript
// payment-factory.service.ts
export interface PaymentProcessor {
  process(amount: number): Promise<PaymentResult>;
}

export class StripeProcessor implements PaymentProcessor {
  async process(amount: number): Promise<PaymentResult> {
    // Stripe logic
    return { success: true, transactionId: "stripe_xxx" };
  }
}

export class PayPalProcessor implements PaymentProcessor {
  async process(amount: number): Promise<PaymentResult> {
    // PayPal logic
    return { success: true, transactionId: "paypal_xxx" };
  }
}

@Injectable()
export class PaymentFactory {
  create(type: "stripe" | "paypal"): PaymentProcessor {
    switch (type) {
      case "stripe":
        return new StripeProcessor();
      case "paypal":
        return new PayPalProcessor();
      default:
        throw new Error(`Unknown payment type: ${type}`);
    }
  }
}

// Usage
@Injectable()
export class OrderService {
  constructor(private paymentFactory: PaymentFactory) {}

  async checkout(orderId: string, paymentType: "stripe" | "paypal") {
    const processor = this.paymentFactory.create(paymentType);
    const result = await processor.process(100);
    return result;
  }
}
```

#### 3. **Builder Pattern**

**Использование:** Сложные объекты с много опций

```typescript
// query-builder.ts
export class QueryBuilder {
  private query: string = "";
  private params: any[] = [];

  select(fields: string[]): this {
    this.query += `SELECT ${fields.join(", ")} `;
    return this;
  }

  from(table: string): this {
    this.query += `FROM ${table} `;
    return this;
  }

  where(condition: string, value: any): this {
    this.query += `WHERE ${condition} `;
    this.params.push(value);
    return this;
  }

  orderBy(field: string, direction: "ASC" | "DESC" = "ASC"): this {
    this.query += `ORDER BY ${field} ${direction} `;
    return this;
  }

  limit(count: number): this {
    this.query += `LIMIT ${count} `;
    return this;
  }

  build(): { query: string; params: any[] } {
    return {
      query: this.query.trim(),
      params: this.params,
    };
  }
}

// Usage
const { query, params } = new QueryBuilder()
  .select(["id", "name", "email"])
  .from("users")
  .where("age > ?", 18)
  .orderBy("name", "ASC")
  .limit(10)
  .build();

// Result: "SELECT id, name, email FROM users WHERE age > ? ORDER BY name ASC LIMIT 10"
```

---

### Structural Patterns

#### 4. **Adapter Pattern**

**Использование:** Интеграция с внешними сервисами

```typescript
// External API interface
interface ExternalUserAPI {
  fetchUser(id: number): Promise<ExternalUserData>;
}

// Our domain interface
interface IUserRepository {
  findById(id: string): Promise<User>;
}

// Adapter
@Injectable()
export class ExternalUserAdapter implements IUserRepository {
  constructor(private externalAPI: ExternalUserAPI) {}

  async findById(id: string): Promise<User> {
    // Adapt external API to our interface
    const externalData = await this.externalAPI.fetchUser(Number(id));

    // Transform to our domain model
    return new User(
      String(externalData.user_id),
      externalData.user_email,
      externalData.user_name,
    );
  }
}
```

#### 5. **Decorator Pattern**

**Использование:** Добавление функциональности (logging, caching, validation)

```typescript
// Base interface
interface UserService {
  getUser(id: string): Promise<User>;
}

// Base implementation
@Injectable()
export class BaseUserService implements UserService {
  async getUser(id: string): Promise<User> {
    // Database query
    return this.userRepo.findById(id);
  }
}

// Logging Decorator
@Injectable()
export class LoggingUserService implements UserService {
  constructor(private wrapped: UserService) {}

  async getUser(id: string): Promise<User> {
    console.log(`Getting user ${id}`);
    const user = await this.wrapped.getUser(id);
    console.log(`User ${id} retrieved`);
    return user;
  }
}

// Caching Decorator
@Injectable()
export class CachingUserService implements UserService {
  private cache = new Map<string, User>();

  constructor(private wrapped: UserService) {}

  async getUser(id: string): Promise<User> {
    if (this.cache.has(id)) {
      return this.cache.get(id)!;
    }

    const user = await this.wrapped.getUser(id);
    this.cache.set(id, user);
    return user;
  }
}

// Usage (можно комбинировать)
const service = new CachingUserService(
  new LoggingUserService(new BaseUserService()),
);
```

**NestJS Decorators:**

```typescript
// Custom decorator
export function LogExecution() {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor,
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: any[]) {
      console.log(`Executing ${propertyKey} with args:`, args);
      const result = await originalMethod.apply(this, args);
      console.log(`${propertyKey} returned:`, result);
      return result;
    };

    return descriptor;
  };
}

// Usage
@Injectable()
export class UserService {
  @LogExecution()
  async getUser(id: string): Promise<User> {
    return this.userRepo.findById(id);
  }
}
```

#### 6. **Facade Pattern**

**Использование:** Упрощение сложных систем

```typescript
// Complex subsystems
@Injectable()
class EmailService {
  sendEmail(to: string, subject: string, body: string) {}
}

@Injectable()
class SmsService {
  sendSms(phone: string, message: string) {}
}

@Injectable()
class PushNotificationService {
  sendPush(userId: string, title: string, body: string) {}
}

// Facade - простой interface
@Injectable()
export class NotificationFacade {
  constructor(
    private emailService: EmailService,
    private smsService: SmsService,
    private pushService: PushNotificationService,
  ) {}

  async notifyUser(
    userId: string,
    message: string,
    channels: ("email" | "sms" | "push")[],
  ) {
    const user = await this.getUser(userId);

    if (channels.includes("email")) {
      await this.emailService.sendEmail(user.email, "Notification", message);
    }

    if (channels.includes("sms")) {
      await this.smsService.sendSms(user.phone, message);
    }

    if (channels.includes("push")) {
      await this.pushService.sendPush(userId, "Notification", message);
    }
  }
}

// Usage - простой API
await notificationFacade.notifyUser("user123", "Your order was shipped", [
  "email",
  "push",
]);
```

---

### Behavioral Patterns

#### 7. **Strategy Pattern**

**Использование:** Разные алгоритмы для разных ситуаций

```typescript
// Strategy interface
interface PricingStrategy {
  calculate(basePrice: number): number;
}

// Concrete strategies
export class RegularPricingStrategy implements PricingStrategy {
  calculate(basePrice: number): number {
    return basePrice;
  }
}

export class SeasonalPricingStrategy implements PricingStrategy {
  calculate(basePrice: number): number {
    return basePrice * 1.2; // 20% increase
  }
}

export class BlackFridayPricingStrategy implements PricingStrategy {
  calculate(basePrice: number): number {
    return basePrice * 0.5; // 50% discount
  }
}

// Context
@Injectable()
export class PricingService {
  private strategy: PricingStrategy;

  setStrategy(strategy: PricingStrategy): void {
    this.strategy = strategy;
  }

  calculatePrice(basePrice: number): number {
    if (!this.strategy) {
      this.strategy = new RegularPricingStrategy();
    }
    return this.strategy.calculate(basePrice);
  }
}

// Usage
const pricingService = new PricingService();

// Regular day
pricingService.setStrategy(new RegularPricingStrategy());
console.log(pricingService.calculatePrice(100)); // 100

// Black Friday
pricingService.setStrategy(new BlackFridayPricingStrategy());
console.log(pricingService.calculatePrice(100)); // 50
```

#### 8. **Observer Pattern** (Pub/Sub)

**Использование:** Event-driven architecture

```typescript
// Event
export class OrderCreatedEvent {
  constructor(
    public readonly orderId: string,
    public readonly userId: string,
    public readonly amount: number,
  ) {}
}

// Publisher
@Injectable()
export class OrderService {
  constructor(private eventEmitter: EventEmitter2) {}

  async createOrder(dto: CreateOrderDto): Promise<Order> {
    const order = await this.orderRepo.save(dto);

    // Emit event
    this.eventEmitter.emit(
      "order.created",
      new OrderCreatedEvent(order.id, order.userId, order.amount),
    );

    return order;
  }
}

// Subscribers
@Injectable()
export class EmailSubscriber {
  @OnEvent("order.created")
  async handleOrderCreated(event: OrderCreatedEvent) {
    console.log("Sending email for order:", event.orderId);
    await this.emailService.sendOrderConfirmation(event.userId);
  }
}

@Injectable()
export class InventorySubscriber {
  @OnEvent("order.created")
  async handleOrderCreated(event: OrderCreatedEvent) {
    console.log("Updating inventory for order:", event.orderId);
    await this.inventoryService.reserveItems(event.orderId);
  }
}

@Injectable()
export class AnalyticsSubscriber {
  @OnEvent("order.created")
  async handleOrderCreated(event: OrderCreatedEvent) {
    console.log("Tracking order:", event.orderId);
    await this.analyticsService.track("order_created", {
      orderId: event.orderId,
      amount: event.amount,
    });
  }
}
```

#### 9. **Chain of Responsibility Pattern**

**Использование:** Middleware, Validation pipeline

```typescript
// Handler interface
interface ValidationHandler {
  setNext(handler: ValidationHandler): ValidationHandler;
  handle(data: any): Promise<boolean>;
}

// Base handler
abstract class BaseValidationHandler implements ValidationHandler {
  private nextHandler: ValidationHandler;

  setNext(handler: ValidationHandler): ValidationHandler {
    this.nextHandler = handler;
    return handler;
  }

  async handle(data: any): Promise<boolean> {
    if (this.nextHandler) {
      return this.nextHandler.handle(data);
    }
    return true;
  }
}

// Concrete handlers
class EmailValidationHandler extends BaseValidationHandler {
  async handle(data: any): Promise<boolean> {
    if (!data.email || !data.email.includes("@")) {
      throw new Error("Invalid email");
    }
    return super.handle(data);
  }
}

class PasswordValidationHandler extends BaseValidationHandler {
  async handle(data: any): Promise<boolean> {
    if (!data.password || data.password.length < 8) {
      throw new Error("Password too short");
    }
    return super.handle(data);
  }
}

class AgeValidationHandler extends BaseValidationHandler {
  async handle(data: any): Promise<boolean> {
    if (!data.age || data.age < 18) {
      throw new Error("User must be 18+");
    }
    return super.handle(data);
  }
}

// Usage
const emailHandler = new EmailValidationHandler();
const passwordHandler = new PasswordValidationHandler();
const ageHandler = new AgeValidationHandler();

emailHandler.setNext(passwordHandler).setNext(ageHandler);

// Will go through all handlers
await emailHandler.handle({
  email: "user@example.com",
  password: "secure123",
  age: 25,
});
```

**NestJS Pipes (Chain of Responsibility):**

```typescript
@Post()
async create(
  @Body(ValidationPipe, ParseIntPipe, TransformPipe) dto: CreateUserDto,
) {
  // Pipes выполняются последовательно
  return this.userService.create(dto);
}
```

#### 10. **Repository Pattern**

**Использование:** Абстракция доступа к данным

```typescript
// Repository interface
export interface IUserRepository {
  findById(id: string): Promise<User>;
  findByEmail(email: string): Promise<User>;
  findAll(options: FindOptions): Promise<User[]>;
  save(user: User): Promise<User>;
  delete(id: string): Promise<void>;
}

// Implementation
@Injectable()
export class TypeOrmUserRepository implements IUserRepository {
  constructor(
    @InjectRepository(UserEntity)
    private repo: Repository<UserEntity>,
  ) {}

  async findById(id: string): Promise<User> {
    const entity = await this.repo.findOne({ where: { id } });
    return this.toDomain(entity);
  }

  async findByEmail(email: string): Promise<User> {
    const entity = await this.repo.findOne({ where: { email } });
    return this.toDomain(entity);
  }

  async findAll(options: FindOptions): Promise<User[]> {
    const entities = await this.repo.find({
      skip: options.offset,
      take: options.limit,
      order: { [options.sortBy]: options.sortOrder },
    });
    return entities.map((e) => this.toDomain(e));
  }

  async save(user: User): Promise<User> {
    const entity = this.toPersistence(user);
    const saved = await this.repo.save(entity);
    return this.toDomain(saved);
  }

  async delete(id: string): Promise<void> {
    await this.repo.delete(id);
  }

  private toDomain(entity: UserEntity): User {
    return new User(entity.id, entity.email, entity.name);
  }

  private toPersistence(user: User): UserEntity {
    const entity = new UserEntity();
    entity.id = user.id;
    entity.email = user.email;
    entity.name = user.name;
    return entity;
  }
}

// Module
@Module({
  providers: [
    {
      provide: "IUserRepository",
      useClass: TypeOrmUserRepository,
    },
  ],
})
export class UserModule {}

// Service использует interface (не зависит от implementation)
@Injectable()
export class UserService {
  constructor(
    @Inject("IUserRepository")
    private userRepo: IUserRepository,
  ) {}

  async getUser(id: string): Promise<User> {
    return this.userRepo.findById(id);
  }
}
```

---

## 🚀 NestJS: Архитектура и Паттерны

### NestJS Architecture Overview

**NestJS** = Angular-inspired, TypeScript-first, построен на Express/Fastify

**Core Concepts:**

1. **Modules** - организация кода в bounded contexts
2. **Controllers** - обработка HTTP requests
3. **Providers** - бизнес-логика (services, repositories)
4. **Middleware** - функции перед route handlers
5. **Guards** - логика authorization
6. **Interceptors** - transform request/response
7. **Pipes** - validation и transformation
8. **Filters** - обработка exceptions

---

### 1. **Dependency Injection (DI)**

**Pattern:** Inversion of Control (IoC)

```typescript
// provider.ts
@Injectable()
export class UserService {
  constructor(
    private userRepo: UserRepository,
    private emailService: EmailService,
    private logger: Logger,
  ) {}

  async createUser(dto: CreateUserDto): Promise<User> {
    const user = await this.userRepo.save(dto);
    await this.emailService.sendWelcome(user.email);
    this.logger.log(`User created: ${user.id}`);
    return user;
  }
}

// module.ts
@Module({
  providers: [UserService, UserRepository, EmailService, Logger],
  controllers: [UserController],
})
export class UserModule {}
```

**DI Patterns в NestJS:**

```typescript
// 1. Class-based injection
@Injectable()
export class UserService {
  constructor(private userRepo: UserRepository) {}
}

// 2. Interface-based injection
@Injectable()
export class UserService {
  constructor(
    @Inject('IUserRepository')
    private userRepo: IUserRepository,
  ) {}
}

// 3. Value injection
@Module({
  providers: [
    {
      provide: 'API_KEY',
      useValue: process.env.API_KEY,
    },
  ],
})

// 4. Factory injection
@Module({
  providers: [
    {
      provide: 'DATABASE_CONNECTION',
      useFactory: async (config: ConfigService) => {
        return createConnection(config.get('database'));
      },
      inject: [ConfigService],
    },
  ],
})

// 5. Async factory
@Module({
  providers: [
    {
      provide: 'ASYNC_CONNECTION',
      useFactory: async (): Promise<Connection> => {
        const connection = await createConnection();
        return connection;
      },
    },
  ],
})
```

---

### 2. **Module Pattern**

**Организация кода по bounded contexts**

```typescript
// user.module.ts
@Module({
  imports: [TypeOrmModule.forFeature([UserEntity]), EmailModule],
  providers: [
    UserService,
    UserRepository,
    {
      provide: "IUserRepository",
      useClass: UserRepository,
    },
  ],
  controllers: [UserController],
  exports: [UserService], // Доступен другим модулям
})
export class UserModule {}

// order.module.ts
@Module({
  imports: [
    UserModule, // Import UserModule чтобы использовать UserService
    ProductModule,
  ],
  providers: [OrderService],
  controllers: [OrderController],
})
export class OrderModule {}

// app.module.ts
@Module({
  imports: [
    ConfigModule.forRoot(),
    TypeOrmModule.forRoot(databaseConfig),
    UserModule,
    OrderModule,
    ProductModule,
  ],
})
export class AppModule {}
```

**Dynamic Modules:**

```typescript
// database.module.ts
@Module({})
export class DatabaseModule {
  static forRoot(options: DatabaseOptions): DynamicModule {
    return {
      module: DatabaseModule,
      providers: [
        {
          provide: "DATABASE_CONNECTION",
          useFactory: () => createConnection(options),
        },
      ],
      exports: ["DATABASE_CONNECTION"],
      global: true,
    };
  }

  static forFeature(entities: any[]): DynamicModule {
    const providers = entities.map((entity) => ({
      provide: `${entity.name}Repository`,
      useFactory: (connection) => connection.getRepository(entity),
      inject: ["DATABASE_CONNECTION"],
    }));

    return {
      module: DatabaseModule,
      providers,
      exports: providers,
    };
  }
}

// Usage
@Module({
  imports: [
    DatabaseModule.forRoot({
      host: "localhost",
      port: 5432,
    }),
    DatabaseModule.forFeature([UserEntity, OrderEntity]),
  ],
})
export class AppModule {}
```

---

### 3. **Middleware Pattern**

**Request preprocessing**

```typescript
// logger.middleware.ts
@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log(`${req.method} ${req.url}`);
    const start = Date.now();

    res.on("finish", () => {
      const duration = Date.now() - start;
      console.log(
        `${req.method} ${req.url} - ${res.statusCode} - ${duration}ms`,
      );
    });

    next();
  }
}

// auth.middleware.ts
@Injectable()
export class AuthMiddleware implements NestMiddleware {
  async use(req: Request, res: Response, next: NextFunction) {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      throw new UnauthorizedException("No token provided");
    }

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req["user"] = decoded;
      next();
    } catch (error) {
      throw new UnauthorizedException("Invalid token");
    }
  }
}

// Применение middleware
@Module({})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(LoggerMiddleware).forRoutes("*"); // На все routes

    consumer
      .apply(AuthMiddleware)
      .exclude(
        { path: "auth/login", method: RequestMethod.POST },
        { path: "auth/register", method: RequestMethod.POST },
      )
      .forRoutes("*"); // На все кроме exclude
  }
}
```

---

### 4. **Guard Pattern** (Authorization)

**Check permissions перед выполнением handler**

```typescript
// auth.guard.ts
@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = request.headers.authorization?.split(" ")[1];

    if (!token) {
      throw new UnauthorizedException();
    }

    try {
      const user = jwt.verify(token, process.env.JWT_SECRET);
      request.user = user;
      return true;
    } catch {
      throw new UnauthorizedException();
    }
  }
}

// roles.guard.ts
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.get<string[]>(
      "roles",
      context.getHandler(),
    );

    if (!requiredRoles) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    return requiredRoles.some((role) => user.roles?.includes(role));
  }
}

// Custom decorator
export const Roles = (...roles: string[]) => SetMetadata("roles", roles);

// Usage
@Controller("users")
@UseGuards(AuthGuard, RolesGuard)
export class UserController {
  @Get("admin")
  @Roles("admin")
  getAdminData() {
    return { message: "Admin only data" };
  }

  @Get("profile")
  @Roles("user", "admin")
  getProfile(@Request() req) {
    return req.user;
  }
}
```

---

### 5. **Interceptor Pattern**

**Transform request/response, logging, caching**

```typescript
// logging.interceptor.ts
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const { method, url } = request;
    const now = Date.now();

    return next.handle().pipe(
      tap(() => {
        const response = context.switchToHttp().getResponse();
        const delay = Date.now() - now;
        console.log(`${method} ${url} ${response.statusCode} - ${delay}ms`);
      }),
    );
  }
}

// transform.interceptor.ts
@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  Response<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => ({
        success: true,
        data,
        timestamp: new Date().toISOString(),
      })),
    );
  }
}

// cache.interceptor.ts
@Injectable()
export class CacheInterceptor implements NestInterceptor {
  private cache = new Map<string, any>();

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const request = context.switchToHttp().getRequest();
    const cacheKey = `${request.method}_${request.url}`;

    if (this.cache.has(cacheKey)) {
      return of(this.cache.get(cacheKey));
    }

    return next.handle().pipe(
      tap((data) => {
        this.cache.set(cacheKey, data);

        // Clear cache after 1 minute
        setTimeout(() => {
          this.cache.delete(cacheKey);
        }, 60000);
      }),
    );
  }
}

// Usage
@Controller("users")
@UseInterceptors(LoggingInterceptor, TransformInterceptor)
export class UserController {
  @Get()
  @UseInterceptors(CacheInterceptor)
  findAll() {
    return this.userService.findAll();
  }
}
```

---

### 6. **Pipe Pattern** (Validation & Transformation)

**Transform и validate input data**

```typescript
// validation.pipe.ts (built-in)
@Post()
async create(
  @Body(ValidationPipe) dto: CreateUserDto,
) {
  return this.userService.create(dto);
}

// create-user.dto.ts
export class CreateUserDto {
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @IsString()
  @MinLength(3)
  @MaxLength(50)
  name: string;

  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'Password must contain uppercase, lowercase and number',
  })
  password: string;

  @IsInt()
  @Min(18)
  @Max(120)
  age: number;
}

// parse-int.pipe.ts (built-in)
@Get(':id')
async findOne(
  @Param('id', ParseIntPipe) id: number,
) {
  return this.userService.findOne(id);
}

// Custom pipe
@Injectable()
export class TrimPipe implements PipeTransform {
  transform(value: any) {
    if (typeof value === 'string') {
      return value.trim();
    }
    if (typeof value === 'object') {
      Object.keys(value).forEach(key => {
        if (typeof value[key] === 'string') {
          value[key] = value[key].trim();
        }
      });
    }
    return value;
  }
}

// Usage
@Post()
async create(
  @Body(TrimPipe, ValidationPipe) dto: CreateUserDto,
) {
  return this.userService.create(dto);
}
```

---

### 7. **Exception Filter Pattern**

**Централизованная обработка ошибок**

```typescript
// http-exception.filter.ts
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    const status = exception.getStatus();

    response.status(status).json({
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message,
    });
  }
}

// all-exceptions.filter.ts
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      message = exception.message;
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    // Log error
    this.logger.error(
      `${request.method} ${request.url}`,
      exception instanceof Error ? exception.stack : exception,
    );

    response.status(status).json({
      success: false,
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message,
    });
  }
}

// Usage
@Controller("users")
@UseFilters(HttpExceptionFilter)
export class UserController {
  @Get(":id")
  async findOne(@Param("id") id: string) {
    const user = await this.userService.findOne(id);
    if (!user) {
      throw new NotFoundException(`User ${id} not found`);
    }
    return user;
  }
}

// Global filter
async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalFilters(new AllExceptionsFilter(new Logger()));
  await app.listen(3000);
}
```

---

### 8. **NestJS CQRS Module**

**Command Query Responsibility Segregation**

```bash
npm install @nestjs/cqrs
```

```typescript
// commands/create-user.command.ts
export class CreateUserCommand {
  constructor(
    public readonly email: string,
    public readonly name: string,
  ) {}
}

// commands/handlers/create-user.handler.ts
@CommandHandler(CreateUserCommand)
export class CreateUserHandler implements ICommandHandler<CreateUserCommand> {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly eventBus: EventBus,
  ) {}

  async execute(command: CreateUserCommand): Promise<string> {
    const user = new UserEntity();
    user.email = command.email;
    user.name = command.name;

    const saved = await this.userRepository.save(user);

    // Publish event
    this.eventBus.publish(new UserCreatedEvent(saved.id, saved.email));

    return saved.id;
  }
}

// queries/get-user.query.ts
export class GetUserQuery {
  constructor(public readonly id: string) {}
}

// queries/handlers/get-user.handler.ts
@QueryHandler(GetUserQuery)
export class GetUserHandler implements IQueryHandler<GetUserQuery> {
  constructor(private readonly userRepository: UserRepository) {}

  async execute(query: GetUserQuery): Promise<UserDto> {
    const user = await this.userRepository.findById(query.id);
    if (!user) throw new NotFoundException();
    return user;
  }
}

// events/user-created.event.ts
export class UserCreatedEvent {
  constructor(
    public readonly userId: string,
    public readonly email: string,
  ) {}
}

// events/handlers/user-created.handler.ts
@EventsHandler(UserCreatedEvent)
export class UserCreatedHandler implements IEventHandler<UserCreatedEvent> {
  constructor(private readonly emailService: EmailService) {}

  async handle(event: UserCreatedEvent) {
    await this.emailService.sendWelcomeEmail(event.email);
  }
}

// user.module.ts
@Module({
  imports: [CqrsModule],
  providers: [
    // Command handlers
    CreateUserHandler,
    UpdateUserHandler,

    // Query handlers
    GetUserHandler,
    GetUsersHandler,

    // Event handlers
    UserCreatedHandler,

    // Other services
    UserRepository,
    EmailService,
  ],
  controllers: [UserController],
})
export class UserModule {}

// user.controller.ts
@Controller("users")
export class UserController {
  constructor(
    private readonly commandBus: CommandBus,
    private readonly queryBus: QueryBus,
  ) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    const userId = await this.commandBus.execute(
      new CreateUserCommand(dto.email, dto.name),
    );
    return { id: userId };
  }

  @Get(":id")
  async findOne(@Param("id") id: string) {
    return this.queryBus.execute(new GetUserQuery(id));
  }
}
```

---

### 9. **API Versioning Pattern**

```typescript
// main.ts
async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableVersioning({
    type: VersioningType.URI,
  });

  await app.listen(3000);
}

// v1/user.controller.ts
@Controller({
  path: "users",
  version: "1",
})
export class UserV1Controller {
  @Get()
  findAll() {
    return { version: "v1", users: [] };
  }
}

// v2/user.controller.ts
@Controller({
  path: "users",
  version: "2",
})
export class UserV2Controller {
  @Get()
  findAll(@Query() dto: PaginationDto) {
    // v2 поддерживает pagination
    return {
      version: "v2",
      users: [],
      pagination: dto,
    };
  }
}

// Routes:
// GET /v1/users
// GET /v2/users
```

---

## 🎯 Выбор Архитектуры для Проекта

### Decision Matrix

| Фактор         | Monolith  | Microservices | Serverless | Hexagonal | Clean Arch |
| -------------- | --------- | ------------- | ---------- | --------- | ---------- |
| Team Size      | 1-10      | 50+           | 1-20       | 10-50     | 10-50      |
| Complexity     | Low-Med   | High          | Low-Med    | Med-High  | Med-High   |
| Scale          | Small-Med | Large         | Variable   | Med-Large | Med-Large  |
| DevOps         | Simple    | Complex       | Zero       | Medium    | Medium     |
| Cost           | Low       | High          | Variable   | Medium    | Medium     |
| Time to Market | Fast      | Slow          | Fast       | Medium    | Medium     |

---

### Когда использовать каждую архитектуру?

#### ✅ **Monolith** если:

- 🎯 MVP или early-stage продукт
- 🎯 Команда < 10 человек
- 🎯 Простой business domain
- 🎯 Ограниченный бюджет
- 🎯 Нужен быстрый time-to-market
- 🎯 CRUD приложение с не очень сложной логикой

**Примеры:** Blog, CMS, Internal tools, Small SaaS

#### ✅ **Microservices** если:

- 🎯 Large-scale application (Netflix, Uber, Amazon)
- 🎯 Много команд (> 50 разработчиков)
- 🎯 Нужно независимое масштабирование
- 🎯 Different SLA для разных частей
- 🎯 Полиглот persistence (разные DB для разных сервисов)
- 🎯 Разные технологии для разных частей

**Примеры:** E-commerce platforms, Streaming services, Social networks

#### ✅ **Serverless** если:

- 🎯 Event-driven workloads
- 🎯 Непредсказуемый traffic (спайки)
- 🎯 Background jobs (image processing, email)
- 🎯 Стартап с ограниченным DevOps
- 🎯 Pay-per-use model важен

**Примеры:** Image processing, API backends, Scheduled tasks

#### ✅ **Hexagonal/Clean** если:

- 🎯 Complex business logic
- 🎯 Long-lived project (5+ лет)
- 🎯 Enterprise application
- 🎯 Часто меняется infrastructure
- 🎯 Высокие требования к testability
- 🎯 Большая команда с senior разработчиками

**Примеры:** Banking systems, Healthcare, Government, ERP

---

## ⚠️ Best Practices и Anti-patterns

### ✅ Best Practices

#### 1. **Separation of Concerns**

```typescript
// ✅ Хорошо: четкое разделение
@Controller("users")
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto); // Controller только routing
  }
}

@Injectable()
export class UserService {
  constructor(private readonly userRepo: UserRepository) {}

  async create(dto: CreateUserDto): Promise<User> {
    // Business logic здесь
    const exists = await this.userRepo.findByEmail(dto.email);
    if (exists) throw new ConflictException("Email exists");

    return this.userRepo.save(dto);
  }
}
```

#### 2. **Dependency Injection за интерфейсами**

```typescript
// ✅ Хорошо: зависимость от interface
export interface IUserRepository {
  findById(id: string): Promise<User>;
  save(user: User): Promise<User>;
}

@Injectable()
export class UserService {
  constructor(
    @Inject("IUserRepository")
    private userRepo: IUserRepository, // Interface, не concrete class
  ) {}
}
```

#### 3. **Environment Configuration**

```typescript
// config/database.config.ts
export default registerAs("database", () => ({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT, 10) || 5432,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
}));

// app.module.ts
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [databaseConfig],
    }),
  ],
})
export class AppModule {}
```

#### 4. **DTOs для validation**

```typescript
// ✅ Хорошо: использовать DTOs
export class CreateUserDto {
  @IsEmail()
  email: string;

  @IsString()
  @MinLength(3)
  name: string;

  @IsStrongPassword()
  password: string;
}

@Post()
async create(@Body(ValidationPipe) dto: CreateUserDto) {
  return this.userService.create(dto);
}
```

#### 5. **Error Handling**

```typescript
// ✅ Хорошо: использовать NestJS exceptions
@Get(':id')
async findOne(@Param('id') id: string) {
  const user = await this.userService.findOne(id);

  if (!user) {
    throw new NotFoundException(`User ${id} not found`);
  }

  return user;
}

// Custom exception
export class UserAlreadyExistsException extends ConflictException {
  constructor(email: string) {
    super(`User with email ${email} already exists`);
  }
}
```

---

### ❌ Anti-patterns

#### 1. **❌ God Object / Service**

```typescript
// ❌ Плохо: один service делает всё
@Injectable()
export class UserService {
  async createUser() {}
  async updateUser() {}
  async deleteUser() {}
  async sendEmail() {}
  async uploadAvatar() {}
  async generateReport() {}
  async processPayment() {}
  // ... 50 методов
}

// ✅ Хорошо: разделить ответственности
@Injectable()
export class UserService {
  async createUser() {}
  async updateUser() {}
}

@Injectable()
export class UserEmailService {
  async sendWelcome() {}
  async sendPasswordReset() {}
}

@Injectable()
export class UserAvatarService {
  async upload() {}
  async delete() {}
}
```

#### 2. **❌ Tight Coupling к Database**

```typescript
// ❌ Плохо: TypeORM напрямую в service
@Injectable()
export class UserService {
  constructor(
    @InjectRepository(UserEntity)
    private repo: Repository<UserEntity>, // Tight coupling
  ) {}
}

// ✅ Хорошо: Repository pattern
@Injectable()
export class UserService {
  constructor(
    @Inject("IUserRepository")
    private userRepo: IUserRepository, // Abstraction
  ) {}
}
```

#### 3. **❌ Business Logic в Controllers**

```typescript
// ❌ Плохо
@Controller("users")
export class UserController {
  @Post()
  async create(@Body() dto: CreateUserDto) {
    // ❌ Business logic в controller
    const exists = await this.userRepo.findByEmail(dto.email);
    if (exists) throw new ConflictException();

    const hashedPassword = await bcrypt.hash(dto.password, 10);
    const user = await this.userRepo.save({ ...dto, password: hashedPassword });

    await this.emailService.sendWelcome(user.email);
    return user;
  }
}

// ✅ Хорошо
@Controller("users")
export class UserController {
  @Post()
  async create(@Body() dto: CreateUserDto) {
    return this.userService.create(dto); // Делегировать service
  }
}
```

#### 4. **❌ Circular Dependencies**

```typescript
// ❌ Плохо: A depends on B, B depends on A
@Injectable()
export class UserService {
  constructor(private orderService: OrderService) {}
}

@Injectable()
export class OrderService {
  constructor(private userService: UserService) {}
}

// ✅ Хорошо: использовать events
@Injectable()
export class UserService {
  constructor(private eventEmitter: EventEmitter2) {}

  async createUser(dto: CreateUserDto) {
    const user = await this.userRepo.save(dto);
    this.eventEmitter.emit("user.created", user);
    return user;
  }
}

@Injectable()
export class OrderService {
  @OnEvent("user.created")
  async handleUserCreated(user: User) {
    // Handle user creation
  }
}
```

---

## 🎤 Interview Questions & Answers

### Q1: "Какую архитектуру ты выберешь для нового проекта?"

**Ответ:**

"Зависит от контекста. Я задам уточняющие вопросы:

**1. Team & Timeline:**

- Размер команды?
- Timeline до MVP?
- Технический опыт команды?

**2. Business Requirements:**

- Сложность business logic?
- Expected нагрузка?
- Нужно ли scalability?

**3. Resources:**

- DevOps ресурсы?
- Бюджет?

**Мои рекомендации:**

**Для стартапа (< 6 месяцев до MVP):**

- **Monolith** с модульной структурой
- NestJS + TypeScript
- PostgreSQL
- Deployment: Docker + DigitalOcean/Heroku

**Для масштабируемого продукта:**

- **Модульный Monolith** вначале
- Потом **Microservices** для bottleneck модулей
- API Gateway (Kong/Nginx)
- Message broker (RabbitMQ/Kafka)

**Для enterprise:**

- **Hexagonal/Clean Architecture**
- CQRS + Event Sourcing (если нужен audit trail)
- Domain-Driven Design
- Microservices с bounded contexts"

---

### Q2: "Monolith vs Microservices - что выбрать?"

**Ответ:**

"**Start with Monolith** - это мой default choice для большинства проектов.

**Почему Monolith лучше вначале:**

- ✅ Faster time-to-market
- ✅ Проще debugging и testing
- ✅ Меньше operational overhead
- ✅ Проще транзакции
- ✅ Можно всегда разбить на microservices позже

**Когда переходить на Microservices:**

- Team вырос до > 30 разработчиков
- Определенные части приложения - bottleneck (нужно независимое scale)
- Разные части имеют разные SLA requirements
- Хотим использовать разные технологии для разных частей

**Важно:** Можно начать с **Modular Monolith** - четкие module boundaries внутри monolith, что упростит переход на microservices.

**Мой опыт:**
В проекте для retail сети начали с monolith. Через год выделили:

1. **Inventory Service** (высокая нагрузка)
2. **Payment Service** (strict SLA, PCI compliance)
3. **Notification Service** (async processing)

Остальные 80% кода остались в monolith, и это работает отлично."

---

### Q3: "Какие паттерны ты используешь в NestJS?"

**Ответ:**

"NestJS уже использует много паттернов:

**Built-in Patterns:**

1. **Dependency Injection** - автоматически через decorators
2. **Module Pattern** - организация кода
3. **Decorator Pattern** - @Injectable(), @Controller()
4. **Chain of Responsibility** - Middleware, Guards, Pipes, Interceptors
5. **Observer Pattern** - EventEmitter для events
6. **Singleton** - Services по умолчанию singleton

**Паттерны которые я добавляю:**

1. **Repository Pattern**:

```typescript
export interface IUserRepository {
  findById(id: string): Promise<User>;
  save(user: User): Promise<User>;
}

@Injectable()
export class UserService {
  constructor(
    @Inject("IUserRepository")
    private userRepo: IUserRepository,
  ) {}
}
```

2. **Factory Pattern** для сложных объектов:

```typescript
@Injectable()
export class PaymentFactory {
  create(type: "stripe" | "paypal"): PaymentProcessor {
    // ...
  }
}
```

3. **CQRS** для сложных domains:

```typescript
@CommandHandler(CreateUserCommand)
export class CreateUserHandler {}

@QueryHandler(GetUserQuery)
export class GetUserHandler {}
```

4. **Saga Pattern** для distributed transactions:

```typescript
@Saga()
orderSaga = (events$: Observable<any>) => {
  return events$.pipe(
    ofType(OrderCreatedEvent),
    map(event => new ReserveInventoryCommand(event.orderId)),
  );
};
```

**Anti-patterns которых я избегаю:**

- ❌ Business logic в controllers
- ❌ Direct database access без repository
- ❌ Circular dependencies
- ❌ God services"

---

### Q4: "Как организовать большой NestJS проект?"

**Ответ:**

"Я использую **Domain-Driven структуру**:

```
src/
├── modules/
│   ├── user/
│   │   ├── domain/
│   │   │   ├── entities/
│   │   │   ├── value-objects/
│   │   │   └── interfaces/
│   │   ├── application/
│   │   │   ├── commands/
│   │   │   ├── queries/
│   │   │   └── services/
│   │   ├── infrastructure/
│   │   │   ├── repositories/
│   │   │   └── adapters/
│   │   ├── presentation/
│   │   │   ├── controllers/
│   │   │   └── dtos/
│   │   └── user.module.ts
│   ├── order/
│   └── payment/
├── shared/
│   ├── guards/
│   ├── interceptors/
│   ├── pipes/
│   └── utils/
└── config/
```

**Principles:**

1. **Bounded Contexts** - каждый module = bounded context
2. **Separation of Concerns** - domain, application, infrastructure layers
3. **Clear Dependencies** - внутренние слои не зависят от внешних
4. **Shared Kernel** - общий код в shared/

**Module Organization:**

- `domain/` - бизнес-логика (entities, value objects)
- `application/` - use cases (commands, queries)
- `infrastructure/` - технические детали (DB, external APIs)
- `presentation/` - HTTP layer (controllers, DTOs)

**Benefits:**

- Easy to navigate
- Clear boundaries
- Testable (domain изолирован)
- Scalable (легко выделить модули в microservices)"

---

### Q5: "CQRS - когда использовать?"

**Ответ:**

"CQRS - это не silver bullet. Использую в специфических случаях.

**Когда ИСПОЛЬЗОВАТЬ:**

1. **Read/Write asymmetry** - когда чтение намного чаще записи (или наоборот):
   - E-commerce product catalog (много reads, мало writes)
   - Analytics dashboards

2. **Complex queries** - когда read model сильно отличается от write model:
   - Reporting (агрегации, joins из многих таблиц)
   - Search (Elasticsearch read model)

3. **Event Sourcing** - когда нужен audit trail:
   - Banking transactions
   - Healthcare records
   - Compliance requirements

4. **Independent scaling** - когда read и write имеют разную нагрузку

**Когда НЕ использовать:**

1. Simple CRUD - overkill
2. Small projects - добавляет сложность
3. Не нужна eventual consistency
4. Junior team - steep learning curve

**Мой Experience:**

В проекте e-commerce использовал CQRS для:

- **Product Catalog** - много reads, мало writes, используем Elasticsearch для reads
- **Orders** - традиционный подход работал отлично, CQRS не нужен

**Implementation:**

````typescript
// Write Model - normalized для consistency
@CommandHandler(CreateOrderCommand)
export class CreateOrderHandler {
  async execute(command: CreateOrderCommand) {
    // Save to PostgreSQL
    const order = await this.orderRepo.save(command);

    // Emit event для read model
    this.eventBus.publish(new OrderCreatedEvent(order));
  }
}

// Read Model - denormalized для performance
@QueryHandler(GetOrderDetailsQuery)
export class GetOrderDetailsHandler {
  async execute(query: GetOrderDetailsQuery) {
    // Read from denormalized table
    // Includes user, products, shipping - all в одном query
    return this.orderReadRepo.findById(query.orderId);
  }
}
```"

---

### Q6: "Event-Driven Architecture - challenges?"

**Ответ:**

"EDA имеет много benefits, но есть challenges:

**Challenges:**

1. **Eventual Consistency**
   - События обрабатываются асинхронно
   - Read model может отставать от write model
   - Solution: показывать optimistic UI updates

2. **Event Versioning**
   - Старые events могут иметь другую структуру
   - Solution: Event Upcasting, версионирование событий

3. **Debugging Complexity**
   - Distributed tracing через несколько сервисов
   - Solution: Correlation IDs, distributed tracing (Jaeger, Zipkin)

4. **Message Ordering**
   - События могут прийти не в порядке
   - Solution: Event sequencing, idempotent handlers

5. **Duplicate Events**
   - Message broker может доставить event дважды
   - Solution: Idempotent handlers

**Мои Best Practices:**

```typescript
// 1. Correlation ID для tracing
@EventsHandler(OrderCreatedEvent)
export class OrderCreatedHandler {
  async handle(event: OrderCreatedEvent) {
    const correlationId = event.correlationId;
    this.logger.log(`[${correlationId}] Processing order ${event.orderId}`);

    try {
      await this.processOrder(event);
      this.logger.log(`[${correlationId}] Order processed successfully`);
    } catch (error) {
      this.logger.error(`[${correlationId}] Failed to process order`, error);
      throw error;
    }
  }
}

// 2. Idempotent handlers
@EventsHandler(PaymentProcessedEvent)
export class PaymentProcessedHandler {
  private processedEvents = new Set<string>();

  async handle(event: PaymentProcessedEvent) {
    const eventId = event.eventId;

    // Check if already processed
    if (this.processedEvents.has(eventId)) {
      this.logger.warn(`Event ${eventId} already processed, skipping`);
      return;
    }

    await this.processPayment(event);

    // Mark as processed
    this.processedEvents.add(eventId);
  }
}

// 3. Event versioning
export class OrderCreatedEventV2 extends OrderCreatedEventV1 {
  version = 2;
  shippingAddress: Address; // New field
}

@EventsHandler(OrderCreatedEventV1, OrderCreatedEventV2)
export class OrderCreatedHandler {
  async handle(event: OrderCreatedEventV1 | OrderCreatedEventV2) {
    if (event.version === 1) {
      // Handle old version
    } else {
      // Handle new version
    }
  }
}
```"

---

### Q7: "Microservices Communication: Sync vs Async?"

**Ответ:**

"Выбор зависит от use case:

**Synchronous (REST, gRPC):**

**Когда использовать:**
- ✅ Нужен immediate response
- ✅ Simple request-response
- ✅ User waiting для результата

**Примеры:**
- Get user profile
- Authentication
- Search

**Implementation (gRPC):**
```typescript
// user.proto
service UserService {
  rpc GetUser (GetUserRequest) returns (UserResponse);
}

// user.service.ts
@Injectable()
export class UsersService {
  @GrpcMethod('UserService', 'GetUser')
  async getUser(data: GetUserRequest): Promise<UserResponse> {
    const user = await this.userRepo.findById(data.id);
    return { user };
  }
}
````

**Asynchronous (Message Queue):**

**Когда использовать:**

- ✅ Long-running operations
- ✅ Не нужен immediate response
- ✅ Event-driven workflows
- ✅ Нужна resilience (retry, dead letter queue)

**Примеры:**

- Send email
- Image processing
- Order fulfillment
- Analytics

**Implementation (RabbitMQ):**

```typescript
// Publisher
@Injectable()
export class OrderService {
  constructor(
    @Inject("RABBITMQ_CLIENT")
    private client: ClientProxy,
  ) {}

  async createOrder(dto: CreateOrderDto) {
    const order = await this.orderRepo.save(dto);

    // Async event - не ждем response
    this.client.emit("order.created", {
      orderId: order.id,
      userId: order.userId,
    });

    return order;
  }
}

// Consumer
@Controller()
export class EmailController {
  @EventPattern("order.created")
  async handleOrderCreated(data: OrderCreatedEvent) {
    await this.emailService.sendOrderConfirmation(data.userId);
  }
}
```

**Мой подход:**

1. **User-facing operations** → Synchronous
2. **Background tasks** → Asynchronous
3. **Critical operations** → Synchronous + Async compensation
4. **Analytics, logging** → Asynchronous

**Hybrid Example:**

````typescript
@Post('orders')
async createOrder(@Body() dto: CreateOrderDto) {
  // 1. Sync: создать order
  const order = await this.orderService.create(dto);

  // 2. Async: отправить email (не ждем)
  this.client.emit('order.created', order);

  // 3. Вернуть response сразу
  return order;
}
```"

---

## 📚 Ресурсы для Изучения

### Книги
1. **"Clean Architecture"** - Robert C. Martin
2. **"Domain-Driven Design"** - Eric Evans
3. **"Building Microservices"** - Sam Newman
4. **"Patterns of Enterprise Application Architecture"** - Martin Fowler

### NestJS
- [NestJS Documentation](https://docs.nestjs.com/)
- [NestJS CQRS](https://docs.nestjs.com/recipes/cqrs)
- [NestJS Microservices](https://docs.nestjs.com/microservices/basics)

### Практика
- Реализовать проект с разными архитектурами
- Contribute в Open Source NestJS проекты
- Code review других проектов

---

## 🎯 Чеклист для Interview

- [ ] Знаешь разницу между Monolith и Microservices
- [ ] Можешь объяснить DDD, Hexagonal, Clean Architecture
- [ ] Знаешь основные Design Patterns (Factory, Repository, Strategy, Observer)
- [ ] Понимаешь NestJS architecture (Modules, DI, Guards, Interceptors)
- [ ] Умеешь выбрать архитектуру под project requirements
- [ ] Знаешь trade-offs каждого подхода
- [ ] Можешь привести real-world примеры из опыта
- [ ] Понимаешь CQRS и Event Sourcing
- [ ] Знаешь challenges Microservices (distributed transactions, eventual consistency)
- [ ] Знаешь best practices и anti-patterns

---

**Готов к Senior Backend Interview! 🚀**

**Key Takeaway:** Не существует "лучшей" архитектуры - всё зависит от контекста. Важно знать trade-offs и уметь обосновать свой выбор.
````
