# Архитектура Simple Brown Box

## Диаграмма компонентов

```mermaid
flowchart LR
  subgraph Frontend [React Frontend]
    UI[Pages & Components]
    Store[Redux Store]
    API[API Layer]
  end

  subgraph Backend
    Auth[Auth Service\nNode.js + SQLite]
    Products[Products Service\nNode.js + SQLite]
    Orders[Orders Service\nNode.js + SQLite]
  end

  subgraph Data
    AuthDB[(auth.db)]
    ProductDB[(products.db)]
    OrdersDB[(orders.db)]
  end

  UI --> API --> Auth
  UI --> API --> Products
  UI --> API --> Orders

  Auth --> AuthDB
  Products --> ProductDB
  Orders --> OrdersDB
```

## Диаграмма сетевых взаимодействий

```mermaid
sequenceDiagram
  participant User
  participant Frontend as React App
  participant Auth as Auth API (4001)
  participant Products as Products API (4002)
  participant Orders as Orders API (4003)

  User->>Frontend: Регистрация / Логин
  Frontend->>Auth: POST /api/auth/register|login
  Auth-->>Frontend: JWT + user
  Frontend->>Products: GET /api/products
  Products-->>Frontend: Каталог
  User->>Frontend: Добавление в корзину
  Frontend->>Orders: POST /api/orders (JWT)
  Orders-->>Frontend: orderId + status
```

## Примечания

- Каждый сервис имеет собственную базу SQLite и общий `JWT_SECRET` для проверки токенов.
- Frontend общается с сервисами напрямую через прокси Vite (`/api/auth|products|orders`).
- Команда `npm run dev` запускает все сервисы и фронтенд параллельно. 
- Перенос в Docker описан в README как будущий шаг.

