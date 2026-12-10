const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const crypto = require('crypto');

const dbPath = path.resolve(__dirname, '../../ironhub.sqlite');
const db = new sqlite3.Database(dbPath);

const hashPassword = (password) =>
  crypto.createHash('sha256').update(password).digest('hex');

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'MEMBER',
      fitness_goal TEXT DEFAULT 'Weight Loss',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

module.exports = { db, hashPassword };