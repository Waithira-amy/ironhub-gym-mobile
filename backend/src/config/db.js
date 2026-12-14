const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const crypto = require('crypto');

const dbPath = path.resolve(__dirname, '../../ironhub.sqlite');
const rawDb = new DatabaseSync(dbPath);

// Compatibility wrapper matching sqlite3 callback methods
const db = {
  serialize(fn) {
    if (fn) fn();
  },
  run(sql, params = [], callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    try {
      const stmt = rawDb.prepare(sql);
      const info = stmt.run(...params);
      if (callback) {
        callback.call(
          { lastID: Number(info.lastInsertRowid), changes: info.changes },
          null
        );
      }
    } catch (err) {
      if (callback) callback(err);
      else throw err;
    }
  },
  get(sql, params = [], callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    try {
      const stmt = rawDb.prepare(sql);
      const row = stmt.get(...params);
      if (callback) callback(null, row);
    } catch (err) {
      if (callback) callback(err);
      else throw err;
    }
  },
  all(sql, params = [], callback) {
    if (typeof params === 'function') {
      callback = params;
      params = [];
    }
    try {
      const stmt = rawDb.prepare(sql);
      const rows = stmt.all(...params);
      if (callback) callback(null, rows);
    } catch (err) {
      if (callback) callback(err);
      else throw err;
    }
  },
};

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