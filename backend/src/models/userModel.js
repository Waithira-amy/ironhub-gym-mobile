const db = require('../config/db');

const UserModel = {
  findByEmail: (email) =>
    db.prepare('SELECT * FROM users WHERE email = ?').get(email),

  findById: (id) =>
    db.prepare('SELECT id, name, email, role, fitness_goal FROM users WHERE id = ?').get(id),

  create: ({ name, email, password_hash, role, fitness_goal }) => {
    const info = db
      .prepare(
        'INSERT INTO users (name, email, password_hash, role, fitness_goal) VALUES (?, ?, ?, ?, ?)'
      )
      .run(name, email, password_hash, role || 'MEMBER', fitness_goal || 'General Fitness');
    return UserModel.findById(info.lastInsertRowid);
  },
};

module.exports = UserModel;