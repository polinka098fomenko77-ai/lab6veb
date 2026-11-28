# Сервіс скорочення посилань (URL shortener)

Лабораторна робота № 6: Express.js 5 + PostgreSQL + Docker, API за специфікацією OpenAPI (design-first).

## Що потрібно

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (містить Docker Engine і Docker Compose)
- Git

Node.js на комп'ютері не обов'язковий: сервер збирається і працює в контейнері.

## Запуск з нуля

```bash
git clone <адреса репозиторію>
cd lab6-url-shortener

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
