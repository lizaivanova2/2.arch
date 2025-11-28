# API спецификация

## Auth Service (`http://localhost:4001`)

### POST /api/auth/register
- Request: `{ "email": "", "password": "", "name": "", "role": "user|admin?" }`
- Response 201: `{ "id": 1, "email": "", "name": "", "role": "user" }`

### POST /api/auth/login
- Request: `{ "email": "", "password": "" }`
- Response 200:
```
{
  "accessToken": "<jwt>",
  "refreshToken": "<uuid>",
  "user": { "id": 1, "email": "", "name": "", "role": "user" }
}
```

### POST /api/auth/refresh
- Request: `{ "refreshToken": "<uuid>" }`
- Response 200: `{ "accessToken": "<jwt>" }`

### GET /api/auth/me
- Header: `Authorization: Bearer <access>`
- Response 200: `{ "id": 1, "email": "", "name": "", "role": "" }`

## Products Service (`http://localhost:4002`)

### GET /api/products
- Query: `page`, `limit`, `category`, `search`
- Response 200: `[{ "id": 1, "title": "", "price": 120, "stock": 5, ... }]`

### GET /api/products/:id
- Response 200: `{ "id": 1, ... }`

### POST /api/products (admin)
- Header: `Authorization`
- Body: `{ "title": "", "description": "", "price": 100, "stock": 5, "imageUrl": "", "category": "" }`
- Response 201: created product

### PUT /api/products/:id (admin)
- Partial update body, Response 200: updated product

### DELETE /api/products/:id (admin)
- Response 200: `{ "success": true }`

## Orders Service (`http://localhost:4003`)

### POST /api/orders
- Header: `Authorization`
- Body:
```
{
  "items": [
    { "productId": 1, "quantity": 2, "price": 1000, "title": "Gift" }
  ],
  "total": 2000,
  "address": "ул. Центральная, 12"
}
```
- Response 201: `{ "orderId": 12, "status": "created" }`

### GET /api/orders?userId= (admin optional)
- Response 200: `[{ "id": 1, "status": "", "items": [ ... ] }]`

### GET /api/orders/:id
- Response 200: `{ "id": 1, "items": [ ... ] }`

### PUT /api/orders/:id/status (admin)
- Body: `{ "status": "shipped" }`
- Response 200: updated order

