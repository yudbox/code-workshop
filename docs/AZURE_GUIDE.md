# ☁️ Microsoft Azure Guide

> **Для Senior Frontend позиції - концепції, аналогії, практичні поради**

---

## 🎯 Що таке Microsoft Azure?

**Аналогія:** Azure = гігантський торговий центр з усіма сервісами

Якщо AWS = Amazon (перший і найбільший)  
Azure = Walmart (другий, але добре інтегрований з Microsoft ecosystem)  
GCP = Target (третій, сильний в ML/AI)

**Azure для frontend developer:** Hosting, functions, databases, monitoring, CI/CD

---

## 🌐 Azure App Service

### Аналогія: Готель для твого сайту

**Без App Service:** Купуєш сервер, встановлюєш OS, налаштовуєш, підтримуєш  
**З App Service:** Приходиш з сумками (код) → готель дає номер, інтернет, прибирання

---

### Що це?

**Azure App Service** - PaaS (Platform as a Service) для hosting веб-додатків

**Підтримує:**

- .NET, Java, Node.js, Python, PHP, Ruby
- Next.js, React SPA, Vue, Angular
- Docker containers
- Static sites

---

### Характеристики

**Переваги:**

- ✅ Zero infrastructure management (не треба думати про сервери)
- ✅ Auto-scaling (більше трафіку → більше instances)
- ✅ Built-in CI/CD (GitHub, GitLab, Azure DevOps)
- ✅ SSL certificates (безкоштовні)
- ✅ Custom domains
- ✅ Deployment slots (staging, production)
- ✅ Backups автоматичні

**Pricing Tiers:**

- **Free/Shared:** Для dev/testing (спільний сервер)
- **Basic:** Dedicated resources, custom domain
- **Standard:** Auto-scaling, staging slots
- **Premium:** Більше performance, VNet integration
- **Isolated:** Максимальна безпека (dedicated environment)

---

### Deployment Slots - Аналогія

**Аналогія:** Theatrical Rehearsal

**Production slot** = Основна сцена (users бачать це)  
**Staging slot** = Репетиційна сцена (тестуємо перед виставою)

**Workflow:**

1. Deploy в staging slot
2. Тестуємо (QA, smoke tests)
3. Swap staging ↔ production (0 downtime!)
4. Якщо проблеми → swap back (rollback за 10 секунд)

**Blue-Green Deployment:** Завжди є 2 версії готові

---

### Коли використовувати App Service

**✅ Ідеально для:**

- Next.js apps
- React/Vue/Angular SPAs
- Company websites
- Web APIs (REST, GraphQL)
- WordPress, Drupal

**❌ НЕ найкраще для:**

- Real-time processing (використовуй Functions)
- Long-running tasks (>30 min)
- Heavy compute (ML training)

---

## ⚡ Azure Functions

### Аналогія: Freelancer vs Full-time employee

**App Service** = Full-time працівник (завжди на робочому місці, платиш 24/7)  
**Azure Functions** = Freelancer (платиш тільки коли працює, приходить коли потрібно)

---

### Що це?

**Azure Functions** - Serverless compute (FaaS - Function as a Service)

**Концепція:** Пишеш функцію → Azure запускає коли потрібно → платиш за execution time

---

### Triggers - Що запускає функцію

**HTTP Trigger:**

- API endpoint
- Webhook від GitHub/Stripe

**Timer Trigger:**

- Cron job (кожну годину/день)
- Cleanup tasks, reports

**Queue Trigger:**

- Message з черги → process

**Blob Trigger:**

- File uploaded → process image

**Event Grid:**

- Event-driven architecture

---

### Характеристики

**Переваги:**

- ✅ Pay per execution (дешево для низького трафіку)
- ✅ Auto-scaling (0 → 1000 instances автоматично)
- ✅ No server management
- ✅ Підтримка багатьох мов (Node.js, Python, C#, Java)
- ✅ Event-driven

**Обмеження:**

- ⏱️ Max execution time (5-10 хв за замовчуванням)
- 🧠 Memory limits
- ❌ Cold start problem (перший запит повільний ~1-2s)

---

### Consumption Plan vs Premium Plan

**Consumption (Serverless):**

- Платиш за executions
- Cold starts
- ✅ Дешево для infrequent tasks

**Premium:**

- Pre-warmed instances (no cold start)
- VNet integration
- ✅ Краще для production критичних функцій

---

### Use Cases для Azure Functions

**✅ Ідеально для:**

- **Webhooks:** Stripe payment → send email
- **Image processing:** Upload photo → resize/compress
- **Scheduled jobs:** Daily backup, cleanup старих даних
- **Event processing:** User registered → send welcome email
- **API endpoints:** Serverless REST API
- **IoT data processing:** Sensor data → analyze

**❌ НЕ найкраще для:**

- Long-running tasks (>10 хв)
- Stateful operations
- High-frequency calls (краще App Service)

---

### 💡 App Service vs Functions

| Feature          | App Service                   | Azure Functions                         |
| ---------------- | ----------------------------- | --------------------------------------- |
| **Pricing**      | Фіксована (24/7)              | Per execution (дешевше для low traffic) |
| **Scaling**      | Manual/Auto                   | Auto (0 → ∞)                            |
| **Cold Start**   | ❌ Ні (завжди running)        | ✅ Так (~1-2s)                          |
| **Max Duration** | Unlimited                     | 5-10 хв (default)                       |
| **Use Case**     | Websites, APIs (high traffic) | Background jobs, webhooks, events       |
| **State**        | Stateful                      | Stateless                               |

**Правило:** App Service для main app, Functions для background tasks

---

## 🔄 Azure DevOps

### Аналогія: Конвеєр на фабриці

**Code → Build → Test → Deploy** автоматично

Якщо GitHub Actions = Tesla factory (сучасний, швидкий)  
Azure DevOps = Toyota factory (надійний, enterprise-grade, багато features)

---

### Що це?

**Azure DevOps** - платформа для CI/CD, project management, repos

**Компоненти:**

**1. Azure Repos** - Git repositories (як GitHub)  
**2. Azure Pipelines** - CI/CD (автоматизація build/test/deploy)  
**3. Azure Boards** - Project management (аналог Jira)  
**4. Azure Test Plans** - Test management  
**5. Azure Artifacts** - Package management (npm, NuGet)

---

### Azure Pipelines - CI/CD

**Що це:** Автоматизація від commit до production

**Pipeline Structure:**

```
Stages:
  - Build (compile, bundle)
  - Test (unit, integration, E2E)
  - Deploy (staging, production)
```

**Triggers:**

- Git commit/push
- Pull Request
- Schedule (nightly builds)
- Manual

---

### YAML Pipeline - Концепція

**Аналогія:** Рецепт для робота-кухаря

```yaml
1. Візьми інгредієнти (checkout code)
2. Розігрій духовку (install dependencies)
3. Готуй 30 хв (build)
4. Перевір температуру (run tests)
5. Подай на стіл (deploy)
```

**Stages → Jobs → Steps**

**Stage** = Фаза (Build, Test, Deploy)  
**Job** = Набір кроків (може бути паралельно)  
**Step** = Конкретна дія (npm install, npm test)

---

### Deployment Strategies в Pipelines

**1. Rolling Deployment**

- Update по 1 instance за раз
- ✅ Zero downtime
- ⚠️ Повільно

**2. Blue-Green**

- 2 environments (Blue = old, Green = new)
- Всі users на Blue → deploy в Green → switch → Green стає Blue
- ✅ Instant rollback
- ❌ Дорого (2x resources)

**3. Canary**

- 5% users → new version
- Якщо OK → 25% → 50% → 100%
- ✅ Safe (поступово)
- ⚠️ Складніше

---

### Artifacts в Pipeline

**Build Artifacts:** Результати build (bundles, images)

- Зберігаються між stages
- Наприклад: Stage Build → створює artifact → Stage Deploy використовує

**Package Artifacts:** npm packages, Docker images

- Azure Artifacts feed (private npm registry)

---

### Коли використовувати Azure DevOps

**✅ Ідеально для:**

- Enterprise companies (вже використовують Microsoft ecosystem)
- Складні pipelines (багато stages, environments)
- Compliance requirements (audit logs)
- On-premise + cloud hybrid

**VS GitHub Actions:**

- GitHub Actions: простіше, швидший setup, краще для open-source
- Azure DevOps: більше features, краще для enterprise

---

## 🐳 Azure Container Registry (ACR)

### Аналогія: Склад для упакованих товарів

**Docker Image** = Упакований контейнер з усім необхідним  
**Container Registry** = Склад де зберігаються ці контейнери

---

### Що це?

**ACR** - Private Docker registry в Azure

**Концепція Docker:**

- App + dependencies → Docker image
- Image зберігається в Registry
- Deploy → pull image → run container

---

### Навіщо потрібен ACR?

**Порівняння з Docker Hub:**

| Feature         | Docker Hub         | Azure ACR                         |
| --------------- | ------------------ | --------------------------------- |
| **Privacy**     | Public (free tier) | Private                           |
| **Integration** | Universal          | Azure-native                      |
| **Performance** | Global CDN         | Azure regions                     |
| **Security**    | Basic              | Advanced (vulnerability scanning) |
| **Pricing**     | Free (public)      | Pay for storage/bandwidth         |

**Використовуй ACR якщо:**

- Private images (не хочеш щоб публічно)
- Вже в Azure ecosystem
- Потрібен geo-replication
- Security compliance

---

### ACR + Azure DevOps Pipeline

**Workflow:**

1. Code commit
2. Pipeline build Docker image
3. Push image → ACR
4. Deploy → pull від ACR → Azure App Service / Kubernetes

**Переваги:**

- ✅ Private images
- ✅ Fast (близько до compute)
- ✅ Integrated auth (Azure AD)

---

### Коли використовувати Containers

**✅ Containers (Docker) для:**

- Microservices
- Складні dependencies
- Потрібна ізоляція
- Cross-platform (same image → dev, staging, prod)

**VS App Service напряму:**

- App Service проще для простих apps
- Containers дають більше контролю

---

## 📊 Application Insights - Monitoring

### Аналогія: Фітнес-трекер для твого додатку

**Без моніторингу:** Додаток падає → users скаржаться → ти дізнаєшся через годину  
**З Application Insights:** Додаток падає → alert через 30 секунд → фіксиш до того як users помітять

---

### Що це?

**Application Insights** - APM (Application Performance Monitoring) для Azure

**Моніторить:**

- ⏱️ Response times
- 🐛 Errors & exceptions
- 📈 Request rates
- 💾 Dependencies (DB, APIs)
- 👥 User behavior (page views, sessions)
- 🖥️ Server metrics (CPU, memory)

---

### Key Metrics

**1. Availability**

- Uptime percentage
- Response time
- Failed requests

**2. Performance**

- Server response time
- Browser page load time
- Dependency duration (DB queries)

**3. Usage**

- Active users
- Page views
- User flows

**4. Failures**

- Exception count
- Failed dependency calls
- HTTP 5xx errors

---

### Distributed Tracing - Аналогія

**Аналогія:** GPS tracking для delivery

**Без tracing:**

- Request failed
- Де саме? 🤷 (frontend? API? database?)

**З distributed tracing:**

```
User Request → Next.js (50ms)
  → API Gateway (20ms)
    → Auth Service (100ms)
      → Database (200ms) ← SLOW! 🐌
```

**Бачиш весь путь** + час на кожному кроці = easy debugging

---

### Alerts & Notifications

**Alert Rules:**

- Error rate > 5% → Slack notification
- Response time > 2s → Email team
- 50+ exceptions in 5 min → PagerDuty

**Smart Detection:**

- AI автоматично знаходить anomalies
- "Usually 100 req/min, now 1000 → alert!"

---

### Application Map

**Візуалізація архітектури:**

```
[Users]
   ↓
[Next.js App] → [Azure SQL]
   ↓
[API Service] → [Redis Cache]
   ↓           ↓
[Payment API] [Email Service]
```

**Кольори показують health:**

- 🟢 Green = OK
- 🟡 Yellow = Slow
- 🔴 Red = Errors

---

### Коли використовувати Application Insights

**✅ Обов'язково для:**

- Production apps
- Performance-critical apps
- Коли потрібен quick incident response
- Для розуміння user behavior

**Integration:**

- App Service (увімкнути 1 кліком)
- Azure Functions (automatic)
- Custom instrumentation (SDK для будь-якого app)

---

## 🏗️ Typical Azure Architecture для Next.js App

### Full-Stack Setup

```
[Users]
   ↓
[Azure Front Door] ← CDN, WAF, SSL
   ↓
[App Service (Next.js)] ← Main app (SSR)
   ↓
├─ [Azure Functions] ← Background jobs, webhooks
├─ [Azure SQL/Cosmos DB] ← Database
├─ [Azure Cache (Redis)] ← Session, cache
├─ [Azure Storage] ← File uploads, static assets
└─ [Application Insights] ← Monitoring

CI/CD: Azure DevOps Pipelines
Containers: Azure Container Registry
```

---

### Cost Optimization Tips

**1. Use Correct Tier**

- Dev/Test → Basic App Service
- Production → Standard (auto-scaling)
- Background jobs → Functions Consumption Plan

**2. Auto-scaling Rules**

- Scale out під час peak hours
- Scale in вночі (save $)

**3. Reserved Instances**

- 1-3 year commitment = 40-60% discount

**4. Delete unused resources**

- Staging environments вночі
- Dev resources на вихідних

---

## 💡 Питання на співбесіді - Azure

### "Досвід з Azure?"

**Якщо є досвід:**
"Використовував Azure App Service для hosting Next.js app. Налаштував CI/CD через Azure DevOps pipelines. Моніторинг через Application Insights для tracking errors і performance."

**Якщо немає досвіду:**
"Не працював безпосередньо з Azure, але маю досвід з AWS/Vercel. Розумію основні концепції:

- App Service = PaaS для hosting (аналог AWS Elastic Beanstalk)
- Functions = Serverless (аналог AWS Lambda)
- DevOps = CI/CD (аналог GitHub Actions)
- Container Registry = Private Docker hub

Готовий швидко вивчити Azure-specific tools, концепції cloud computing знаю."

---

### "Azure App Service vs Azure Functions?"

**Відповідь:**

**App Service для:**

- Main application (Next.js, API)
- Always-on services
- High-traffic consistent load

**Functions для:**

- Background jobs (image processing, cleanup)
- Webhooks (Stripe, GitHub)
- Event-driven tasks
- Low-traffic endpoints (pay per execution)

**Часто разом:** App Service = main app, Functions = background workers

---

### "Як би ти організував monitoring?"

**Відповідь:**

"Multi-layer approach:

**1. Application Insights:**

- Automatic instrumentation для App Service
- Custom events для business metrics
- Alerts для critical errors

**2. Metrics:**

- Response time < 2s (P95)
- Error rate < 1%
- Availability > 99.9%

**3. Alerts:**

- Slack для warnings
- PagerDuty для critical
- Alert fatigue - filter noise

**4. Dashboards:**

- Real-time dashboard для ops team
- Weekly reports для stakeholders

**5. Distributed Tracing:**

- Track requests across services
- Find bottlenecks quickly"

---

## ✅ Checklist перед співбесідою

**Azure Basics:**

- [ ] Розумію App Service (PaaS для web apps)
- [ ] Знаю Azure Functions use cases (serverless)
- [ ] Azure DevOps Pipelines (CI/CD концепція)
- [ ] Container Registry (private Docker hub)
- [ ] Application Insights (monitoring & alerts)

**Concepts:**

- [ ] PaaS vs IaaS vs FaaS відмінності
- [ ] CI/CD pipeline structure (stages, jobs, steps)
- [ ] Deployment strategies (blue-green, canary)
- [ ] Monitoring best practices (metrics, alerts, tracing)

**Practical:**

- [ ] Можу описати архітектуру для Next.js app в Azure
- [ ] Розумію cost optimization strategies
- [ ] Знаю коли використовувати App Service vs Functions

**Communication:**

- [ ] Можу пояснити через аналогії (AWS/GCP equivalents)
- [ ] Готовий сказати "не працював з Azure, але знаю AWS"
- [ ] Розумію що концепції cloud однакові між providers

---

## 🎯 Azure vs AWS vs GCP - Quick Comparison

| Service Type    | Azure                | AWS               | GCP              |
| --------------- | -------------------- | ----------------- | ---------------- |
| **Web Hosting** | App Service          | Elastic Beanstalk | App Engine       |
| **Serverless**  | Functions            | Lambda            | Cloud Functions  |
| **Containers**  | Container Instances  | ECS/Fargate       | Cloud Run        |
| **Kubernetes**  | AKS                  | EKS               | GKE              |
| **CI/CD**       | Azure DevOps         | CodePipeline      | Cloud Build      |
| **Monitoring**  | Application Insights | CloudWatch        | Cloud Monitoring |
| **Storage**     | Blob Storage         | S3                | Cloud Storage    |

**Головне:** Концепції однакові, тільки назви різні!

---

## 🎤 Фінальна порада

**Якщо це твоя перша позиція з Azure:**

✅ **ДО співбесіди:**

- Прочитай Azure docs: App Service, Functions
- Створи безкоштовний Azure account
- Deploy простий Next.js app (30 хв)
- Налаштуй Application Insights

✅ **НА співбесіді:**

- Підкресли transferable skills (знаєш AWS/Vercel → швидко вивчиш Azure)
- Покажи готовність вчитися
- Згадай документ Microsoft (детальні docs, хороша підтримка)

❌ **НЕ роби:**

- Не придумуй досвід якого немає
- Не кажи "Azure легко, я за день вивчу"

✅ **КАЖИ:**
"Не маю production досвіду з Azure, але розумію cloud concepts з [AWS/Vercel/GCP]. Azure App Service = [аналог], Functions = [аналог]. Готовий пройти Azure certification курс. Знаю що Microsoft має excellent documentation."

---

**Good luck! ☁️ Cloud is cloud - concepts are universal!**

---

## 📝 ШПАРГАЛКА: Azure для Frontend

**Azure Static Web Apps:**

- Безкоштовний SSL + CDN
- Auto deploy з GitHub/Azure DevOps
- Підтримка Next.js, React, Vue
- Serverless APIs через Azure Functions
- Custom domains + staging environments

**Azure App Service:**

- Managed hosting для Node.js/Next.js
- Auto-scaling + load balancing
- Деплой: Git, ZIP, Docker, VS Code extension
- Slots для staging/production

**Azure Functions (Serverless):**

- Triggers: HTTP, Timer, Queue, Blob
- Підтримка Node.js/TypeScript
- Pay-per-execution
- Consumption Plan vs Premium Plan

**Azure DevOps CI/CD:**

- Pipelines (YAML config)
- Repos, Boards, Test Plans
- Artifacts для packages
- Integration з GitHub

**Monitoring:**

- Application Insights (APM)
- Log Analytics, Metrics
- Performance профілювання

**Аналоги:** Static Web Apps = Vercel, App Service = Heroku, Functions = AWS Lambda
