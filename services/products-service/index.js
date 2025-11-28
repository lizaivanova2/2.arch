const path = require('path');
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const jwt = require('jsonwebtoken');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const PORT = process.env.PORT || 4002;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'products.db');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const db = new sqlite3.Database(DB_FILE);

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0,
      image_url TEXT,
      category TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`
  );

  db.get('SELECT COUNT(*) as count FROM products', [], (err, row) => {
    if (!err && row.count === 0) {
      const seed = db.prepare(
        `INSERT INTO products (title, description, price, stock, image_url, category)
         VALUES (?, ?, ?, ?, ?, ?)`
      );
      [
        ['Gift Box Classic', 'Стильный набор подарков для любого события', 120, 10, '/assets/img2.png', 'classic'],
        ['Wedding Set', 'Праздничная коробка для свадьбы', 160, 5, '/assets/img3.png', 'wedding'],
        ['Holiday Joy', 'Новогодний набор радости', 140, 8, '/assets/img4.png', 'holiday'],
      ].forEach((item) => seed.run(item));
      seed.finalize();
    }
  });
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
    return res.status(403).json({ error: 'Доступ только для администраторов' });
  }
  next();
};

app.get('/api/products', (req, res) => {
  const { page = 1, limit = 20, category, search } = req.query;
  const offset = (Number(page) - 1) * Number(limit);

  let baseQuery = 'SELECT * FROM products';
  const params = [];
  const clauses = [];

  if (category) {
    clauses.push('category = ?');
    params.push(category);
  }
  if (search) {
    clauses.push('(title LIKE ? OR description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (clauses.length) {
    baseQuery += ` WHERE ${clauses.join(' AND ')}`;
  }

  baseQuery += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), offset);

  db.all(baseQuery, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка чтения каталога' });
    }
    res.json(rows);
  });
});

app.get('/api/products/:id', (req, res) => {
  db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (err, product) => {
    if (err) {
      return res.status(500).json({ error: 'Ошибка запроса' });
    }
    if (!product) {
      return res.status(404).json({ error: 'Товар не найден' });
    }
    res.json(product);
  });
});

app.post('/api/products', authenticate, requireAdmin, (req, res) => {
  const { title, description, price, stock, imageUrl, category } = req.body;
  if (!title || price == null || stock == null) {
    return res.status(400).json({ error: 'Заполните title, price и stock' });
  }

  db.run(
    `INSERT INTO products (title, description, price, stock, image_url, category)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [title, description || '', Number(price), Number(stock), imageUrl || '', category || ''],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Не удалось создать товар' });
      }
      db.get('SELECT * FROM products WHERE id = ?', [this.lastID], (_, product) => res.status(201).json(product));
    }
  );
});

app.put('/api/products/:id', authenticate, requireAdmin, (req, res) => {
  const { title, description, price, stock, imageUrl, category } = req.body;
  db.run(
    `UPDATE products SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      price = COALESCE(?, price),
      stock = COALESCE(?, stock),
      image_url = COALESCE(?, image_url),
      category = COALESCE(?, category)
     WHERE id = ?`,
    [title, description, price, stock, imageUrl, category, req.params.id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: 'Не удалось обновить товар' });
      }
      if (!this.changes) {
        return res.status(404).json({ error: 'Товар не найден' });
      }
      db.get('SELECT * FROM products WHERE id = ?', [req.params.id], (_, product) => res.json(product));
    }
  );
});

app.delete('/api/products/:id', authenticate, requireAdmin, (req, res) => {
  db.run('DELETE FROM products WHERE id = ?', [req.params.id], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Не удалось удалить товар' });
    }
    if (!this.changes) {
      return res.status(404).json({ error: 'Товар не найден' });
    }
    res.json({ success: true });
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Products service running on port ${PORT}`);
  });
}

module.exports = app;

