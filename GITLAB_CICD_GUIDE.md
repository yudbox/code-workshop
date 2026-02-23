# 🚀 GitLab CI/CD & Quality Guide

> **Для Senior Frontend позиції - концепції, аналогії, практичні поради**

---

## 🎯 Що таке CI/CD?

### Аналогія: Автомобільний завод

**Без CI/CD:**

- Кожен робітник збирає авто сам
- Один забув перевірити гальма
- Авто виїхало з заводу з дефектом
- Покупець скаржиться через місяць
- 💰 Дорогий recall

**З CI/CD:**

- Конвеєр з автоматичними перевірками
- Кожен етап тестується (двигун → гальма → фари)
- Дефект знайдено на заводі за 5 хвилин
- Не доїхало до покупця
- 💰 Дешево виправити

---

### CI vs CD

**CI (Continuous Integration)** = Постійна інтеграція

- Часті commits (кілька разів на день)
- Автоматичний build
- Автоматичні тести
- Швидкий feedback

**CD (Continuous Delivery)** = Постійна доставка

- Код завжди готовий до deploy
- Deploy вимагає manual approval

**CD (Continuous Deployment)** = Постійний deployment

- Автоматичний deploy на production
- Немає manual approval
- Кожен commit → production (якщо тести пройшли)

---

## 🦊 GitLab CI/CD

### Що це?

**GitLab CI/CD** - вбудована система автоматизації в GitLab

**VS конкуренти:**

- GitHub Actions (newer, simpler)
- Jenkins (older, more complex)
- CircleCI (speedy, SaaS)
- Azure DevOps (enterprise)

**GitLab переваги:**

- ✅ All-in-one (repos + CI/CD + issue tracking)
- ✅ Built-in (не треба інтегрувати)
- ✅ Self-hosted option (privacy)
- ✅ Strong Docker integration

---

## 📝 .gitlab-ci.yml - Серце CI/CD

### Аналогія: Рецепт для робота

**Формат:** YAML (human-readable config)

**Розташування:** Корінь репозиторію

**Що описує:**

- Які кроки виконати
- В якому порядку
- За яких умов
- З якими інструментами

---

### Базова структура

```yaml
# Stages = фази конвеєра
stages:
  - build # Збираємо
  - test # Тестуємо
  - deploy # Деплоїмо

# Jobs = конкретні задачі
build-job:
  stage: build
  script:
    - npm install
    - npm run build

test-job:
  stage: test
  script:
    - npm run test

deploy-job:
  stage: deploy
  script:
    - npm run deploy
```

**Логіка:**

- Jobs в одному stage виконуються **паралельно**
- Наступний stage починається тільки якщо попередній **успішний**
- Якщо job падає → pipeline зупиняється

---

## 🔄 Stages - Фази Pipeline

### Аналогія: Приготування обіду

**Stage 1: Prep** (підготовка інгредієнтів)

- Помити овочі
- Нарізати м'ясо
- Jobs можуть бути паралельно (один миє, другий ріже)

**Stage 2: Cook** (готування)

- Смажити м'ясо
- Варити овочі
- Починається тільки після Prep

**Stage 3: Serve** (подача)

- Викласти на тарілки
- Тільки після Cook

---

### Типовий Frontend Pipeline

```
stages:
  1. install      → Install dependencies
  2. lint         → Code quality checks
  3. test         → Unit, integration tests
  4. build        → Build production bundle
  5. test:e2e     → E2E tests на build
  6. deploy:staging → Deploy to staging
  7. deploy:prod  → Deploy to production (manual)
```

**Чому така послідовність?**

- Install перший (треба dependencies для всього)
- Lint швидкий (fail fast якщо code style problems)
- Tests перед build (навіщо building якщо тести падають?)
- E2E на build (тестуємо production bundle)
- Staging перед production (безпека)

---

## 💼 Jobs - Окремі задачі

### Анатомія Job

**Job** = одна задача в pipeline

**Компоненти:**

- **stage:** В якому stage виконується
- **script:** Команди для виконання
- **image:** Docker image (оточення)
- **artifacts:** Що зберегти після job
- **cache:** Що кешувати між runs
- **rules/only/except:** Коли запускати

---

### Приклад: Unit Tests Job

```yaml
unit-tests:
  stage: test
  image: node:18

  before_script:
    - npm ci # Clean install

  script:
    - npm run test:unit
    - npm run test:coverage

  coverage: '/Statements\s+:\s+(\d+\.\d+)%/'

  artifacts:
    reports:
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura-coverage.xml
```

**Пояснення:**

- Використовує Node 18 Docker image
- `npm ci` швидший за `npm install` (clean install)
- Запускає tests + coverage
- Парсить coverage % з output
- Зберігає coverage report як artifact

---

### Паралельні Jobs - Performance

**Аналогія:** Багато кас в супермаркеті

**Без паралелізму:**

```
Test Unit → 5 min
Test E2E → 10 min
Lint → 2 min
Total: 17 min
```

**З паралелізмом (same stage):**

```
Test Unit  → 5 min  \
Test E2E   → 10 min  } паралельно
Lint       → 2 min  /
Total: 10 min (найдовший job)
```

**Практика:**

- Jobs без залежностей → same stage (parallel)
- Jobs з залежностями → різні stages (sequential)

---

## 🧪 Test Automation Integration

### Shift-Left в GitLab CI/CD

**Філософія:** Чим раніше знайдеш баг, тим дешевше виправити

**Pipeline як серія воріт:**

```
Commit → [Lint] → [Unit] → [Integration] → [E2E] → [Deploy]
         ❌ Fail  ❌ Fail  ❌ Fail          ❌ Fail

Кожні ворота = checkpoint. Не проходиш → далі не йдеш.
```

---

### Unit Tests Job

**Характеристики:**

- ⚡ Швидкі (секунди)
- 🎯 Ізольовані (mock dependencies)
- 📊 Coverage report

```yaml
unit-tests:
  stage: test
  script:
    - npm run test:unit
  artifacts:
    when: always # Навіть якщо fail
    reports:
      junit: junit.xml
```

**Best Practice:**

- Fail fast (unit tests першими)
- Coverage gate (мінімум 80%)
- Parallel execution якщо багато tests

---

### Integration Tests Job

**Характеристики:**

- 🐢 Повільніші (секунди-хвилини)
- 🔗 Реальні залежності або mocks
- 🗄️ Test database

```yaml
integration-tests:
  stage: test
  services:
    - postgres:14 # Test DB
    - redis:7 # Test cache

  variables:
    DATABASE_URL: "postgresql://test:test@postgres/test_db"

  script:
    - npm run test:integration
```

**Services:** GitLab запускає додаткові Docker containers (DB, Redis)

---

### E2E Tests Job

**Характеристики:**

- 🐌 Найповільніші (хвилини)
- 🌐 Реальний браузер
- 📹 Screenshots/videos на fail

```yaml
e2e-tests:
  stage: test
  image: mcr.microsoft.com/playwright:latest

  script:
    - npm run build
    - npm run test:e2e

  artifacts:
    when: on_failure # Тільки якщо fail
    paths:
      - playwright-report/
      - test-results/
    expire_in: 30 days
```

**Best Practices:**

- Запускати ПІСЛЯ build (тестуємо production bundle)
- Зберігати screenshots/videos тільки на failure
- Timeout для flaky tests (retry 2-3 рази)
- Паралельно на різних браuzers

---

### Test Reports в GitLab UI

**JUnit XML format:**

- GitLab парсить результати
- Показує в Merge Request
- ✅ 45 passed, ❌ 2 failed (які саме)

**Coverage integration:**

- Badge в README
- Trend graph (coverage росте чи падає?)
- MR blocks якщо coverage падає

---

## 📦 Artifacts - Зберігання результатів

### Аналогія: Пакунки на конвеєрі

**Без artifacts:**

```
Stage Build → створює bundle.js
Stage Deploy → потрібен bundle.js
❌ Немає bundle.js (вже видалено)
→ Треба build знову
```

**З artifacts:**

```
Stage Build → створює bundle.js → зберігає як artifact
Stage Deploy → завантажує artifact bundle.js
✅ Використовує той самий bundle
```

---

### Види Artifacts

**1. Build Outputs** (найпопулярніше)

```yaml
build:
  script:
    - npm run build
  artifacts:
    paths:
      - dist/
      - .next/
    expire_in: 1 week
```

**2. Test Reports**

```yaml
artifacts:
  reports:
    junit: junit.xml
    coverage_report:
      coverage_format: cobertura
      path: coverage/cobertura.xml
```

**3. Documentation**

```yaml
artifacts:
  paths:
    - public/ # GitLab Pages
```

---

### Artifacts Best Practices

**Size optimization:**

- ✅ Store only essentials (dist/, не node_modules/)
- ✅ Set expiration (expire_in: 7 days)
- ❌ Не зберігай те що можна перегенерувати

**Dependencies між jobs:**

```yaml
build:
  artifacts:
    paths:
      - dist/

deploy:
  dependencies:
    - build # Завантажить artifacts з build job
  script:
    - deploy dist/
```

---

## 🚀 Cache - Прискорення Pipeline

### Аналогія: Кухонна комора

**Без cache:**

```
Кожен раз купуєш усі продукти в магазині (повільно)
npm install → 2 min каждого разу
```

**З cache:**

```
Продукти які не псуються зберігаєш в коморі
npm install → 2 min (перший раз)
npm install → 15 sec (з кешу)
```

---

### Cache vs Artifacts

| Feature         | Cache                      | Artifacts                  |
| --------------- | -------------------------- | -------------------------- |
| **Призначення** | Прискорення (dependencies) | Передача результатів       |
| **Коли**        | Між pipelines              | Між jobs в одному pipeline |
| **Приклад**     | node_modules/              | dist/ (build output)       |
| **Guarantee**   | Best effort (може не бути) | Гарантовано                |
| **Lifetime**    | Weeks                      | Days (expire_in)           |

**Правило:** Cache для deps, Artifacts для outputs

---

### Cache Configuration

**Per-branch cache:**

```yaml
cache:
  key: ${CI_COMMIT_REF_SLUG} # master, feature-123
  paths:
    - node_modules/
    - .npm/
```

**Global cache (швидше, але ризик conflict):**

```yaml
cache:
  key: global-cache
  paths:
    - node_modules/
```

**Cache policy:**

```yaml
install:
  cache:
    policy: pull-push # Read & Write
  script:
    - npm ci

test:
  cache:
    policy: pull # Read only
  script:
    - npm run test
```

---

### 💡 Cache Best Practices

**1. Cache dependencies, не outputs**

```yaml
✅ Cache: node_modules/, .npm/, .cache/
❌ Don't cache: dist/, build/
```

**2. Use cache key strategically**

```yaml
# Per-branch (safe, але більше storage)
key: ${CI_COMMIT_REF_SLUG}

# Per package.json (efficient)
key:
  files:
    - package-lock.json
```

**3. Fallback cache**

```yaml
cache:
  key: ${CI_COMMIT_REF_SLUG}
  paths:
    - node_modules/
  fallback_keys:
    - master # Якщо немає cache для branch
```

---

## 🔀 Advanced GitLab CI Concepts

### Rules - Умовна логіка

**Коли запускати job:**

```yaml
deploy-prod:
  stage: deploy
  rules:
    - if: '$CI_COMMIT_BRANCH == "main"' # Тільки main
      when: manual # Manual trigger
    - when: never # Інакше не запускай
```

**Комбінації:**

- `if:` - умова (branch, tag, variable)
- `when:` - коли (on_success, manual, always, never)
- `changes:` - якщо змінились файли

---

### Variables - Змінні

**Predefined variables:**

```yaml
- $CI_COMMIT_SHA # Git commit hash
- $CI_COMMIT_BRANCH # Branch name
- $CI_PROJECT_DIR # Project directory
- $CI_PIPELINE_ID # Unique pipeline ID
```

**Custom variables:**

```yaml
variables:
  NODE_ENV: production
  API_URL: https://api.example.com

test:
  script:
    - echo $NODE_ENV # production
```

**Protected variables:** Для secrets (DB password, API keys)

---

### Manual Jobs - Human Approval

**Аналогія:** Контрольна точка з охоронцем

**Use case:** Deploy to production

```yaml
deploy-prod:
  stage: deploy
  when: manual # Треба натиснути кнопку
  environment:
    name: production
    url: https://example.com
  script:
    - npm run deploy:prod
```

**Workflow:**

- Pipeline доходить до deploy-prod
- Зупиняється і чекає
- Human натискає "Play" button
- Job виконується

---

### Environments - Tracking Deployments

**Environments:** staging, production

**Benefits:**

- Історія deployments
- Rollback button (один клік)
- URL для швидкого доступу
- Monitoring integration

```yaml
deploy-staging:
  environment:
    name: staging
    url: https://staging.example.com
    on_stop: stop-staging # Cleanup job

stop-staging:
  when: manual
  environment:
    name: staging
    action: stop
  script:
    - cleanup-staging.sh
```

---

## 🏗️ Типовий Frontend Pipeline

### Повна картина

```yaml
stages:
  - install
  - lint
  - test
  - build
  - test:e2e
  - deploy

# 📦 Install dependencies
install:
  stage: install
  script:
    - npm ci
  cache:
    key: ${CI_COMMIT_REF_SLUG}
    paths:
      - node_modules/
  artifacts:
    paths:
      - node_modules/
    expire_in: 1 hour

# ✨ Code quality
lint:
  stage: lint
  script:
    - npm run lint
    - npm run format:check

# 🧪 Unit tests
test:unit:
  stage: test
  script:
    - npm run test:unit
  coverage: '/Statements\s+:\s+(\d+\.\d+)%/'
  artifacts:
    reports:
      junit: junit.xml
      coverage_report:
        coverage_format: cobertura
        path: coverage/cobertura.xml

# 🏗️ Build
build:
  stage: build
  script:
    - npm run build
  artifacts:
    paths:
      - dist/
      - .next/
    expire_in: 1 week

# 🎭 E2E tests
test:e2e:
  stage: test:e2e
  image: mcr.microsoft.com/playwright:latest
  script:
    - npm run test:e2e
  artifacts:
    when: on_failure
    paths:
      - playwright-report/

# 🚀 Deploy staging
deploy:staging:
  stage: deploy
  environment:
    name: staging
    url: https://staging.example.com
  script:
    - npm run deploy:staging
  only:
    - develop

# 🔥 Deploy production
deploy:prod:
  stage: deploy
  when: manual
  environment:
    name: production
    url: https://example.com
  script:
    - npm run deploy:prod
  only:
    - main
```

---

## 🎯 GitLab vs GitHub Actions

### Порівняння

| Feature            | GitLab CI      | GitHub Actions           |
| ------------------ | -------------- | ------------------------ |
| **Config**         | .gitlab-ci.yml | .github/workflows/\*.yml |
| **Syntax**         | stages → jobs  | jobs → steps             |
| **Cache**          | Built-in       | Actions/cache            |
| **Artifacts**      | Built-in       | Actions/upload           |
| **Self-hosted**    | ✅ Так         | ✅ Так                   |
| **Free tier**      | 400 min/month  | 2000 min/month           |
| **Marketplace**    | ❌ Немає       | ✅ Велика                |
| **Learning curve** | Medium         | Easy                     |

**Коли GitLab:**

- All-in-one (не треба GitHub + Jenkins)
- Self-hosted requirement
- Enterprise з GitLab

**Коли GitHub Actions:**

- Open-source projects
- Більша free tier
- Ecosystem (marketplace)

---

## 💡 Питання на співбесіді - GitLab CI/CD

### "Досвід з GitLab CI/CD?"

**Якщо є досвід:**
"Налаштовував GitLab CI/CD pipelines для Next.js проєкту. Структура: lint → test (unit, integration) → build → e2e → deploy. Використовував artifacts для передачі build між stages, cache для node_modules. Налаштував manual approval для production deployments з environment tracking."

**Якщо немає досвіду, але є GitHub Actions:**
"Працював з GitHub Actions, GitLab CI схожий концептуально:

- Stages = Jobs в GitHub Actions
- Jobs = Steps
- Artifacts = artifacts/upload-artifact
- Cache = actions/cache

Синтаксис YAML, ті самі принципи (stages, parallel jobs, artifacts). Готовий швидко адаптуватись."

---

### "Як би ти оптимізував pipeline performance?"

**Відповідь:**

"Multi-layer approach:

**1. Parallelization:**

- Jobs без залежностей → same stage
- Наприклад: lint + unit tests + type-check паралельно

**2. Caching:**

- node_modules з key на package-lock.json
- Playwright browsers cache
- Build cache (.next/cache)

**3. Fail Fast:**

- Lint перший (найшвидший)
- Unit tests перед E2E (швидше знайти баг)

**4. Conditional Jobs:**

- E2E тільки на main/develop (не на кожен feature branch)
- Deploy staging тільки якщо tests passed

**5. Docker Layer Caching:**

- Multi-stage builds
- Базові images pre-pulled

**6. Test Distribution:**

- Playwright sharding (розділити tests на 4 runners)

**Result:** З 20 хв до 8 хв pipeline time."

---

### "Як би ти організував deployments?"

**Відповідь:**

"Environment-based strategy:

**Development:**

- Auto-deploy on push to `develop`
- Швидкий feedback для developers

**Staging:**

- Auto-deploy on PR merge to `develop`
- QA testing environment
- Matches production config

**Production:**

- Manual approval (when: manual)
- Тільки з `main` branch
- Environment URLs в GitLab
- Rollback button ready

**Safety nets:**

- Tests must pass (gates)
- Code review required (MR approval)
- Monitoring після deploy (Application Insights)
- Canary deploy для high-traffic (5% → 25% → 100%)

**Rollback plan:**

- Previous artifact зберігається
- Один клік rollback в GitLab UI
- Database migrations reversible"

---

### "Artifacts vs Cache - різниця?"

**Відповідь:**

"Різні призначення:

**Artifacts:**

- Передача результатів між jobs
- Гарантовано доступні
- Build outputs (dist/, bundles)
- Test reports, coverage
- Короткий lifetime (days)

**Cache:**

- Прискорення між pipelines
- Best effort (може не бути)
- Dependencies (node_modules/)
- Не критичні (regeneratable)
- Довший lifetime (weeks)

**Приклад:**

- Build creates dist/ → artifact (deploy потребує)
- npm install creates node_modules/ → cache (test може переіснити)

**Правило:** Якщо job ПОТРЕБУЄ це → artifact. Якщо просто ПРИСКОРЮЄ → cache."

---

## ✅ Checklist перед співбесідою

**GitLab CI/CD Basics:**

- [ ] Розумію .gitlab-ci.yml структуру (stages, jobs, script)
- [ ] Знаю різницю artifacts vs cache
- [ ] Можу пояснити typical pipeline (lint → test → build → deploy)
- [ ] Розумію parallel vs sequential execution

**Advanced Concepts:**

- [ ] Rules для conditional logic
- [ ] Variables (predefined, custom, protected)
- [ ] Manual jobs для production deploys
- [ ] Environments для tracking deployments

**Testing Integration:**

- [ ] Unit tests setup (jest, coverage)
- [ ] E2E tests з Playwright/Cypress
- [ ] Test reports в GitLab UI
- [ ] Fail fast strategy

**Performance:**

- [ ] Caching strategy (dependencies)
- [ ] Parallel jobs (same stage)
- [ ] Docker layer caching
- [ ] Pipeline optimization techniques

**Comparison:**

- [ ] GitLab vs GitHub Actions similarities
- [ ] Коли використовувати GitLab

---

## 🎤 Фінальна порада

**Якщо не працював з GitLab конкретно:**

✅ **Підкресли transferable skills:**
"Працював з [GitHub Actions/Jenkins/CircleCI]. Концепції CI/CD універсальні:

- Stages/Jobs/Steps
- Artifacts для передачі між етапами
- Caching для прискорення
- Test automation integration
- Environment-based deployments

GitLab має схожий підхід, готовий швидко адаптуватись."

✅ **Покажи розуміння принципів:**

- Fail fast (lint → unit → integration → e2e)
- Shift-left testing
- Artifacts для deps між jobs
- Manual approval для prod

❌ **НЕ кажи:**
"GitLab легко, за день вивчу" (показує неповагу до складності)

---

**Good luck! 🚀 CI/CD - це інвестиція в якість і швидкість!**
