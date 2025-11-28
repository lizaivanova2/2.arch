# Simple Brown Box

Прототип интернет-магазина подарочных наборов с микросервисной архитектурой:

- **Frontend**: React + Vite + Redux Toolkit, адаптирован под стили исходных макетов.
- **Backend**: три Express-сервиса (Auth / Products / Orders) + SQLite для быстрой локальной разработки.
- **Документация**: `docs/architecture.md`, `docs/api.md`, `docs/report.md`.

## Быстрый старт

```bash
npm install           # зависимости корня (сервисы + инструменты)
cd frontend && npm install && cd ..  # (уже выполнено в репозитории)
npm run dev
```

Команда `npm run dev` параллельно запускает:

- Auth service — `http://localhost:4001`
- Products service — `http://localhost:4002`
- Orders service — `http://localhost:4003`
- React frontend — `http://localhost:5173`

### Переменные окружения
Из-за ограничений среды `.env.example` заменён на `env.sample` в каждой папке сервиса. Скопируйте файл в `.env` и при необходимости задайте:

```
PORT=4001
JWT_SECRET=super-secret-key
ACCESS_TOKEN_TTL=15m
DB_FILE=./auth.db
```

### Роли
Создайте администратора, указав `role: "admin"` при регистрации. Иначе создаётся обычный пользователь.

## Тесты

```bash
npm test                # backend (Jest + Supertest) + frontend (Vitest)
```

- `services/auth-service/__tests__/auth.test.js` — unit/integration.
- `frontend/src/components/__tests__` и `frontend/src/pages/__tests__` — React Testing Library.

## Структура

```
services/
  auth-service/
  products-service/
  orders-service/
frontend/
docs/
```

## Известные ограничения и дальнейшие шаги
- Хранение токенов в `localStorage` — компромисс для MVP. В README и отчёте описаны риски.
- Нет Docker Compose по требованию задания («без Docker»). Добавить при переносе в прод.
- Для production: перейти на PostgreSQL, добавить CI/CD (GitHub Actions), внедрить rate limiting и централизованное логирование.

