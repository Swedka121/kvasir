# Kvasir

[English](./README.md) | [Українська](./README.uk.md)

**Від сирого конспекту — до глибокого розуміння.** Kvasir — навчальна EdTech-платформа та десктопний застосунок, що розробляється для конкурсу **The Best Computer Program 2026**. Вона перетворює PDF на структурований та вимірюваний навчальний цикл.

Kvasir допомагає розв'язати три поширені проблеми навчання: плутання знайомства з текстом зі справжнім розумінням, пояснення ШІ, що виходять за межі навчальної програми, та труднощі зі структуруванням великих конспектів. Кожне джерело перетворюється на **Том** — навчальну збірку з тематичними **Рунами** (навчальними модулями), пов'язаними з відповідними уривками й зображеннями з джерела.

## Як працює Kvasir

1. **Імпорт і структурування:** Kvasir аналізує джерело, розбиває його на змістовні фрагменти та структурує у 4–8 Рун. Векторні представлення тексту й зображень пов'язують кожну тему з її джерелом і формують цільову mini-RAG базу знань. На основі цього матеріалу система створює запитання та флеш-картки.
2. **Активне пригадування:** учень обирає Руну та відповідає на запитання або проходить картки. Результати показують, наскільки добре пригадуються ключові терміни, факти й поняття.
3. **Пояснення для глибшого розуміння:** у діалозі за методом Фейнмана учень пояснює тему допитливому ШІ-учневі. ШІ використовує лише уривки, пов'язані з вибраною Руною, просить пояснити простіше чи навести приклади та вказує на прогалини в міркуваннях.
4. **Вимірювання засвоєння:** Kvasir окремо відстежує пригадування та пояснення. Руна отримує статус **«Засвоєно»** лише тоді, коли обидва показники становлять щонайменше 80%, тож прогрес видно для кожної теми.

Завдяки тому, що запитання й відгук ШІ спираються на власні навчальні матеріали користувача, підготовка залишається зосередженою на програмі курсу, а не на сторонніх знаннях універсального чат-бота.

Репозиторій організований як Nx-монорепозиторій. Основні складові:

- **Frontend** — вебінтерфейс на Next.js і React, також запакований у десктопний застосунок на Tauri.
- **Backend** — API на NestJS, збереження даних у PostgreSQL через MikroORM, обробка PDF і запити до Gemini через Vertex AI.
- **Lending** — супровідний застосунок на Next.js для публічної сторінки та входу через Google у браузері.
- **Спільні пакети** — повторно використовувані UI-компоненти та спільні типи TypeScript.

## Структура репозиторію

У корені репозиторію розміщена конфігурація Dev Container, а Nx-воркспейс знаходиться в `project/`.

```text
.devcontainer/                 # Конфігурація контейнера розробки
README.md
project/
  apps/
    backend/                   # API на NestJS та обробка PDF/ШІ
    backend-e2e/               # End-to-end тести backend
    frontend/                  # Застосунок Next.js і десктопна оболонка Tauri
    lending/                   # Лендинг і застосунок для входу через браузер
  packages/
    types/                     # Спільні типи TypeScript
    ui/                        # Спільні React UI-компоненти
  .env                         # Локальні налаштування (не комітити)
  start-tauri.sh               # Запуск десктопного застосунку на хост-машині
```

## Налаштування середовища розробки

### 1. Запустіть Dev Container та встановіть залежності

Відкрийте репозиторій у VS Code і виберіть **Dev Containers: Reopen in Container**. PostgreSQL надається конфігурацією контейнера.

У терміналі всередині контейнера встановіть залежності з кореня Nx-воркспейсу:

```bash
cd project
npm install
```

### 2. Налаштуйте змінні середовища

Створіть файл `project/.env` (у корені воркспейсу) та задайте значення для свого локального середовища. Нижче наведено приклад із заповнювачами: замініть їх реальними значеннями й ніколи не комітьте облікові дані.

```dotenv
# Рядок підключення до PostgreSQL
DB_URL=postgresql://USER:PASSWORD@localhost:5432/DATABASE

# URL backend та адреси, доступні браузеру
BETTER_AUTH_BASE_URL=http://localhost:4000
NEXT_PUBLIC_BACKEND_URL=http://localhost:4000
NEXT_PUBLIC_LENDING_URL=http://localhost:3001

# Секрет Better Auth: згенеруйте довге випадкове значення
BETTER_AUTH_SECRET=replace-with-a-private-random-secret

# Облікові дані Google OAuth для входу
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret

# Бакет Google Cloud Storage для зображень, витягнутих із PDF
GCS_BUCKET_NAME=your-private-bucket-name

# Необов'язково: задайте це значення, якщо використовуєте ключ
# service account замість іншого способу налаштування ADC.
# GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account-key.json

# Необов'язково: типове значення — us-central1
GOOGLE_CLOUD_LOCATION=us-central1
```

Довідник змінних середовища:

| Змінна                           | Призначення                                                                                                                                                                                                      |
| -------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DB_URL`                         | URI підключення до PostgreSQL. Обов'язкова для backend.                                                                                                                                                          |
| `BETTER_AUTH_BASE_URL`           | Основна адреса backend для Better Auth; у локальному середовищі використовуйте `http://localhost:4000`.                                                                                                          |
| `BETTER_AUTH_SECRET`             | Приватний секрет Better Auth. Задайте надійне випадкове значення та не додавайте його до системи контролю версій.                                                                                                |
| `GOOGLE_CLIENT_ID`               | Ідентифікатор OAuth-клієнта для входу через Google.                                                                                                                                                              |
| `GOOGLE_CLIENT_SECRET`           | Секрет OAuth-клієнта для входу через Google.                                                                                                                                                                     |
| `NEXT_PUBLIC_BACKEND_URL`        | Адреса backend, потрібна для запитів frontend і клієнтів автентифікації; локально використовуйте `http://localhost:4000`.                                                                                        |
| `NEXT_PUBLIC_LENDING_URL`        | Адреса застосунку Lending для входу через браузер і посилань на лендинг; локально використовуйте `http://localhost:3001`. Значення `NEXT_PUBLIC_` потрапляє до коду браузера, тому воно не має містити секретів. |
| `GCS_BUCKET_NAME`                | Приватний бакет Google Cloud Storage для зображень, витягнутих із PDF.                                                                                                                                           |
| `GOOGLE_APPLICATION_CREDENTIALS` | Необов'язковий шлях до файлу ключа Google service account. Якщо не задано, бібліотеки Google Cloud використовують налаштовані облікові дані ADC. Не комітьте файли ключів.                                       |
| `GOOGLE_CLOUD_LOCATION`          | Необов'язковий регіон Vertex AI; типове значення — `us-central1`.                                                                                                                                                |
| `GOOGLE_GEMINI_ENDPOINT`         | Необов'язкова адреса API Vertex AI; типове значення — `aiplatform.us.rep.googleapis.com`.                                                                                                                        |
| `TRUSTED_ORIGINS`                | Необов'язковий список додаткових довірених адрес браузера через кому для HTTP, авторизації та WebSocket CORS backend. Задайте його для production-доменів.                                                       |

Поточний backend звертається до Gemini через Vertex AI та використовує облікові дані Google Cloud; автентифікація за API-ключем не використовується. Змінні `GOOGLE_GEMINI_API_KEY` і `GOOGLE_GEMINI_EMAIL` можуть залишитися у старих локальних файлах `.env`, але поточний код проєкту їх не читає, і вони не потрібні.

Для обробки ШІ та зберігання витягнутих зображень налаштуйте Google Cloud Application Default Credentials (ADC), увімкніть Vertex AI API та надайте відповідній ідентичності права на використання налаштованої моделі Gemini й бакета. `GOOGLE_APPLICATION_CREDENTIALS` — альтернатива, якщо ви використовуєте ключ service account.

Для входу через Google налаштуйте OAuth-клієнт у Google Cloud, додайте локальні джерела (`http://localhost:3000` і `http://localhost:3001`) до дозволених і вкажіть `http://localhost:4000/api/auth/callback/google` як дозволену URI-адресу перенаправлення. Better Auth підключено на backend за адресою `/api/auth`.

### 3. Запустіть застосунки

Запускайте кожен застосунок в окремому терміналі з каталогу `project/` усередині Dev Container:

```bash
# Термінал 1: основний вебзастосунок (http://localhost:3000)
npx nx dev @org/frontend
```

```bash
# Термінал 2: API (http://localhost:4000/api)
npx nx serve @org/backend
```

```bash
# Термінал 3: супровідний лендинг/вхід (http://localhost:3001)
PORT=3001 npx nx dev @org/lending
```

Під час запуску backend застосовує очікувані міграції бази даних. Документація API доступна за адресою `http://localhost:4000/reference`.

### 4. Запуск десктопного застосунку (необов'язково)

Оболонка Tauri має запускатися на хост-машині, а не всередині Dev Container. Спершу запустіть frontend, backend і lending, як описано вище. Потім у терміналі хост-машини виконайте:

```bash
cd /path/to/kvasir/project
bash ./start-tauri.sh
```

Скрипт перевіряє наявність системних залежностей Linux і компонентів Rust/Tauri та за потреби може їх встановити. Для цього можуть знадобитися доступ до мережі й `sudo`.

## Розгортання у production (Docker)

Для власного production-розгортання рекомендується Docker Compose із PostgreSQL 18 (з pgvector) і Nginx як зворотним проксі з TLS. Залишайте PostgreSQL і backend у приватній мережі Compose; відкривайте в інтернет лише Nginx. Використовуйте HTTPS для всіх публічних адрес.

### Завантаження опублікованих образів

CI публікує образи backend і lending у GitHub Container Registry, коли змінюються відповідні застосунки у гілці `main` або виходить реліз. Тег `latest` відповідає `main` і релізам; релізи також отримують тег релізу, а інші збірки `main` — тег `sha-<commit>`. Для відтворюваного розгортання використовуйте конкретний тег релізу або SHA.

```bash
docker pull ghcr.io/swedka121/kvasir/backend:latest
docker pull ghcr.io/swedka121/kvasir/lending:latest
```

Завантажте пакети Tauri з GitHub Release.

### Налаштування Docker Compose

Створіть `.env.production` поруч із Compose-файлом. Використовуйте надійні унікальні секрети й не комітьте цей файл:

```dotenv
POSTGRES_DB=kvasir
POSTGRES_USER=kvasir
# Використовуйте URL-безпечні символи або кодуйте пароль у DB_URL.
POSTGRES_PASSWORD=replace-with-a-long-random-database-password
BETTER_AUTH_SECRET=replace-with-a-long-random-auth-secret
BETTER_AUTH_BASE_URL=https://auth.example.com
TRUSTED_ORIGINS=https://auth.example.com,https://app.example.com
GOOGLE_CLIENT_ID=your-google-oauth-client-id
GOOGLE_CLIENT_SECRET=your-google-oauth-client-secret
GCS_BUCKET_NAME=your-private-bucket-name
GOOGLE_CLOUD_LOCATION=us-central1
```

`auth.example.com` нижче — публічна адреса застосунку lending і проксі API. Nginx переспрямовує `/api/` і `/socket.io/` до backend, а решту запитів — до lending. Якщо основний frontend розміщено на `app.example.com`, задайте для його збірки `NEXT_PUBLIC_BACKEND_URL` і `NEXT_PUBLIC_LENDING_URL`, як показано нижче, та додайте його адресу до `TRUSTED_ORIGINS`.

Збережіть як `compose.yaml`:

```yaml
services:
  db:
    image: pgvector/pgvector:pg18
    restart: unless-stopped
    environment:
      POSTGRES_DB: ${POSTGRES_DB}
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql
    healthcheck:
      test:
        ["CMD-SHELL", 'pg_isready -U "$${POSTGRES_USER}" -d "$${POSTGRES_DB}"']
      interval: 10s
      timeout: 5s
      retries: 5

  backend:
    image: ghcr.io/swedka121/kvasir/backend:${KVASIR_IMAGE_TAG:-latest}
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    environment:
      NODE_ENV: production
      PORT: 4000
      DB_URL: postgresql://${POSTGRES_USER}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB}
      BETTER_AUTH_BASE_URL: ${BETTER_AUTH_BASE_URL}
      BETTER_AUTH_SECRET: ${BETTER_AUTH_SECRET}
      TRUSTED_ORIGINS: ${TRUSTED_ORIGINS}
      GOOGLE_CLIENT_ID: ${GOOGLE_CLIENT_ID}
      GOOGLE_CLIENT_SECRET: ${GOOGLE_CLIENT_SECRET}
      GCS_BUCKET_NAME: ${GCS_BUCKET_NAME}
      GOOGLE_CLOUD_LOCATION: ${GOOGLE_CLOUD_LOCATION:-us-central1}
      # Для ключа розкоментуйте цей рядок і відповідний volume нижче.
      # GOOGLE_APPLICATION_CREDENTIALS: /run/secrets/google-service-account.json
    # volumes:
    #   - ./google-service-account.json:/run/secrets/google-service-account.json:ro
    expose:
      - "4000"

  lending:
    image: ghcr.io/swedka121/kvasir/lending:${KVASIR_IMAGE_TAG:-latest}
    restart: unless-stopped
    environment:
      PORT: 3001
      HOSTNAME: 0.0.0.0
    expose:
      - "3001"

  nginx:
    image: nginx:stable-alpine
    restart: unless-stopped
    depends_on:
      - backend
      - lending
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/conf.d/default.conf:ro
      - /etc/letsencrypt:/etc/letsencrypt:ro

volumes:
  postgres_data:
```

Збережіть як `nginx.conf`, замініть адресу на свою та отримайте TLS-сертифікат (наприклад, через Certbot на хост-машині) до запуску Nginx:

```nginx
map $http_upgrade $connection_upgrade {
    default upgrade;
    '' close;
}

server {
    listen 80;
    server_name auth.example.com;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name auth.example.com;
    client_max_body_size 25m;
    ssl_certificate /etc/letsencrypt/live/auth.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/auth.example.com/privkey.pem;

    location /api/ {
        proxy_pass http://backend:4000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /socket.io/ {
        proxy_pass http://backend:4000/socket.io/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection $connection_upgrade;
        proxy_set_header Host $host;
        proxy_read_timeout 3600s;
    }

    location /reference {
        proxy_pass http://backend:4000/reference;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location / {
        proxy_pass http://lending:3001;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    }
}
```

Запустіть сервіси з каталогу, де лежать `.env.production`, `compose.yaml` і `nginx.conf`:

```bash
docker compose --env-file .env.production pull
docker compose --env-file .env.production up -d
docker compose --env-file .env.production logs -f backend
```

Backend застосовує міграції бази даних під час запуску. Створюйте резервні копії тому `postgres_data` і перевірте відновлення з резервної копії. Налаштуйте облікові дані Google Cloud для backend через workload identity/ADC хостингу, якщо це доступно; або змонтуйте ключ service account лише для читання та задайте `GOOGLE_APPLICATION_CREDENTIALS` шляхом до нього всередині контейнера. Надайте доступ до Vertex AI та налаштованого приватного бакета. Не відкривайте порт бази даних в інтернет.

Для Google OAuth додайте `https://auth.example.com/api/auth/callback/google` як дозволену URI-адресу перенаправлення. Додайте всі публічні адреси frontend до `TRUSTED_ORIGINS` через кому, без шляхів і кінцевих слешів. Backend використовує цей список для HTTP, Better Auth і WebSocket-перевірок джерел.

Щоб зібрати статичний frontend для production, задайте публічні адреси сервісів під час збірки:

```bash
NEXT_PUBLIC_BACKEND_URL=https://auth.example.com \
NEXT_PUBLIC_LENDING_URL=https://auth.example.com \
npx nx build @org/frontend --skipNxCache
```

Розмістіть згенерований каталог `apps/frontend/out` на frontend-хості та переконайтеся, що його адресу додано до `TRUSTED_ORIGINS`.

## Поширені команди Nx

Виконуйте їх із каталогу `project/`:

```bash
npx nx build @org/frontend
npx nx build @org/backend
npx nx test @org/backend
npx nx lint @org/frontend
```

## Настанови для розробки

Дивіться [`project/AGENTS.md`](./project/AGENTS.md) щодо налаштування воркспейсу та рекомендацій з розробки.

## Ліцензія

GPL-3.0
