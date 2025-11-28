const path = require('path');
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const PORT = process.env.PORT || 4003;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'orders.db');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const db = new sqlite3.Database(DB_FILE);

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      total REAL NOT NULL,
      address TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'created',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  );

  db.run(
    `CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      title TEXT,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    )`
  );
});

const authenticate = (req, res, next) => {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Требуется токен' });
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ error: 'Недействительный токен' });
  }
};

const requireAdmin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ error: 'Доступ только для администратора' });
  }
  next();
};

app.post('/api/orders', authenticate, (req, res) => {
  const { items, total, address } = req.body;
  if (!Array.isArray(items) || items.length === 0 || !total || !address) {
    return res.status(400).json({ error: 'Укажите товары, сумму и адрес' });
  }

  db.run(
    `INSERT INTO orders (user_id, total, address) VALUES (?, ?, ?)`,
    [req.user.id, Number(total), address],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Не удалось создать заказ' });
      }

      const orderId = this.lastID;
      const stmt = db.prepare(
        `INSERT INTO order_items (order_id, product_id, title, quantity, price)
         VALUES (?, ?, ?, ?, ?)`
      );

      items.forEach((item) =>
        stmt.run(orderId, item.productId, item.title || '', item.quantity, item.price)
      );
      stmt.finalize();

      res.status(201).json({ orderId, status: 'created' });
    }
  );
});

app.get('/api/orders', authenticate, (req, res) => {
  const requestedUserId = req.query.userId;
  const userId = req.user.role === 'admin' && requestedUserId ? requestedUserId : req.user.id;

  db.all(
    `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC`,
    [userId],
    (err, orders) => {
      if (err) {
        return res.status(500).json({ error: 'Не удалось получить заказы' });
      }
      const orderIds = orders.map((o) => o.id);
      if (!orderIds.length) {
        return res.json([]);
      }
      db.all(
        `SELECT * FROM order_items WHERE order_id IN (${orderIds.map(() => '?').join(',')})`,
        orderIds,
        (itemsErr, items) => {
          if (itemsErr) {
            return res.status(500).json({ error: 'Не удалось получить товары заказа' });
          }
          const grouped = items.reduce((acc, item) => {
            acc[item.order_id] = acc[item.order_id] || [];
            acc[item.order_id].push(item);
            return acc;
          }, {});
          res.json(orders.map((order) => ({ ...order, items: grouped[order.id] || [] })));
        }
      );
    }
  );
});

app.get('/api/orders/:id', authenticate, (req, res) => {
  const { id } = req.params;
  db.get(`SELECT * FROM orders WHERE id = ?`, [id], (err, order) => {
    if (err) {
      return res.status(500).json({ error: 'Не удалось получить заказ' });
    }
    if (!order) {
      return res.status(404).json({ error: 'Заказ не найден' });
    }
    if (order.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Нет доступа к заказу' });
    }

    db.all(`SELECT * FROM order_items WHERE order_id = ?`, [id], (itemsErr, items) => {
      if (itemsErr) {
        return res.status(500).json({ error: 'Не удалось получить товары заказа' });
      }
      res.json({ ...order, items });
    });
  });
});

app.put('/api/orders/:id/status', authenticate, requireAdmin, (req, res) => {
  const { status } = req.body;
  if (!status) {
    return res.status(400).json({ error: 'Укажите статус' });
  }

  db.run(
    `UPDATE orders SET status = ? WHERE id = ?`,
    [status, req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Не удалось обновить статус' });
      }
      if (!this.changes) {
        return res.status(404).json({ error: 'Заказ не найден' });
      }
      db.get(`SELECT * FROM orders WHERE id = ?`, [req.params.id], (_, order) => res.json(order));
    }
  );
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Orders service running on port ${PORT}`);
  });
}

module.exports = app;

