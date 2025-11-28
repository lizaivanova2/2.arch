const path = require('path');
const express = require('express');
const cors = require('cors');
const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const PORT = process.env.PORT || 4001;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const ACCESS_TOKEN_TTL = process.env.ACCESS_TOKEN_TTL || '15m';
const DB_FILE = process.env.DB_FILE || path.join(__dirname, 'auth.db');

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

const db = new sqlite3.Database(DB_FILE);

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user'
    )`
  );

  db.run(
    `CREATE TABLE IF NOT EXISTS refresh_tokens (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token TEXT UNIQUE NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )`
  );
});

const generateAccessToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: ACCESS_TOKEN_TTL }
  );

const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '');
  if (!token) {
    return res.status(401).json({ error: 'Требуется токен' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    next();
  } catch (error) {
    res.status(401).json({ error: 'Недействительный токен' });
  }
};

app.post('/api/auth/register', (req, res) => {
  const { email, password, name, role = 'user' } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Заполните email, пароль и имя' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const normalizedRole = role === 'admin' ? 'admin' : 'user';

  db.run(
    `INSERT INTO users (email, password_hash, name, role) VALUES (?, ?, ?, ?)`,
    [email, passwordHash, name, normalizedRole],
    function (err) {
      if (err) {
        return res.status(400).json({ error: 'Пользователь уже существует' });
      }
      res.status(201).json({ id: this.lastID, email, name, role: normalizedRole });
    }
  );
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Введите email и пароль' });
  }

  db.get(
    `SELECT * FROM users WHERE email = ?`,
    [email],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Ошибка сервера' });
      }
      if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ error: 'Неверный email или пароль' });
      }

      const refreshToken = uuidv4();
      db.run(
        `INSERT INTO refresh_tokens (user_id, token) VALUES (?, ?)`,
        [user.id, refreshToken],
        (insertErr) => {
          if (insertErr) {
            return res.status(500).json({ error: 'Не удалось сохранить токен' });
          }

          res.json({
            accessToken: generateAccessToken(user),
            refreshToken,
            user: { id: user.id, email: user.email, name: user.name, role: user.role },
          });
        }
      );
    }
  );
});

app.post('/api/auth/refresh', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: 'Не передан refreshToken' });
  }

  db.get(
    `SELECT users.* FROM refresh_tokens
     JOIN users ON users.id = refresh_tokens.user_id
     WHERE refresh_tokens.token = ?`,
    [refreshToken],
    (err, user) => {
      if (err) {
        return res.status(500).json({ error: 'Ошибка сервера' });
      }
      if (!user) {
        return res.status(401).json({ error: 'Неверный refreshToken' });
      }

      res.json({ accessToken: generateAccessToken(user) });
    }
  );
});

app.get('/api/auth/me', authenticate, (req, res) => {
  res.json(req.user);
});

app.delete('/api/auth/logout', (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ error: 'Не передан refreshToken' });
  }

  db.run(`DELETE FROM refresh_tokens WHERE token = ?`, [refreshToken], function (err) {
    if (err) {
      return res.status(500).json({ error: 'Ошибка сервера' });
    }
    res.json({ success: true });
  });
});

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Auth service running on port ${PORT}`);
  });
}

module.exports = app;

