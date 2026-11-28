# Сервіс скорочення посилань (URL shortener)

Лабораторна робота № 6: Express.js 5 + PostgreSQL + Docker, API за специфікацією OpenAPI (design-first).

## Що потрібно

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (містить Docker Engine і Docker Compose)
- Git

Node.js на комп'ютері не обов'язковий: сервер збирається і працює в контейнері.

## Запуск з нуля

```bash
git clone https://github.com/polinka098fomenko77-ai/lab6veb.git
cd lab6veb

# 1. Створити файл налаштувань з шаблону і вписати свої значення
cp .env.sample .env
```

Приклад заповненого `.env` (пароль придумайте свій):

```
DB_HOST=db
DB_PORT=5432
DB_NAME=shortener
DB_USER=shortener
DB_PASSWORD=придумайте_пароль
NODE_DOCKER_PORT=8080
BASE_URL=http://localhost:8080
```

```bash
# 2. Зібрати образ і запустити сервер та базу однією командою
docker compose up --build
```

Перевірка: <http://localhost:8080/health> → `{"status":"ok","database":"up"}`.

## Зупинка

```bash
docker compose down            # контейнери видалено, дані в томі db-data збережено
docker compose down --volumes  # УВАГА: видаляє і том з базою — дані зникнуть
```

## Перевірка бази через psql

```bash
docker compose exec db psql -U shortener -d shortener -c '\d links'
```

## Як користуватися

| Що | Адреса |
|---|---|
| Документація Swagger UI (можна виконувати запити) | <http://localhost:8080/docs> |
| Специфікація API | [`openapi.yaml`](openapi.yaml) |
| Перевірка стану сервера і бази | <http://localhost:8080/health> |
| Перехід за коротким посиланням | `http://localhost:8080/<код>` |

Приклад:

```bash
# створити посилання з власним alias
curl -i -X POST http://localhost:8080/api/links \
  -H "Content-Type: application/json" \
  -d '{"url":"https://expressjs.com/","alias":"express"}'

# перейти (302 + Location) — лічильник clicks збільшиться
curl -i http://localhost:8080/express
```

Команди для перевірки кожного коду стану — у файлі [`test.txt`](test.txt).

## Перевірка специфікації

```bash
npx @redocly/cli lint openapi.yaml
```

## Структура проєкту

```
├─ compose.yaml        сервіси server і db, том db-data
├─ Dockerfile          образ сервера
├─ openapi.yaml        контракт API — єдине джерело правди
├─ db/initdb.sql       створення таблиці links (лише при першому запуску бази)
└─ src/
   ├─ server.js        застосунок Express: порядок middleware і маршрутів
   ├─ config.js        порт і BASE_URL з .env
   ├─ db.js            підключення pg-promise
   ├─ errors.js        єдиний формат помилок, 404, обробник помилок
   ├─ validation.js    перевірка url, alias і тіла запиту
   └─ routes/
      ├─ health.js     GET /health
      ├─ links.js      /api/links і /api/links/:code
      └─ redirect.js   GET /:code
```
