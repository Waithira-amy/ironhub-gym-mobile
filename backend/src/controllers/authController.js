const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { JWT_SECRET } = require('../middleware/authMiddleware');
const { hashPassword } = db;

const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

const signUserToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, name: user.name, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

exports.register = (req, res) => {
  const { name, email, password, role = 'MEMBER', fitness_goal = 'Weight Loss' } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Full name, email, and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!isValidEmail(normalizedEmail)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ message: 'Password must be at least 6 characters long.' });
  }

  const passwordHash = hashPassword(password);

  db.run(
    `INSERT INTO users (name, email, password_hash, role, fitness_goal) VALUES (?, ?, ?, ?, ?)`,
    [name.trim(), normalizedEmail, passwordHash, role, fitness_goal],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ message: 'An account with this email already exists.' });
        }
        return res.status(500).json({ message: 'Database error creating account.' });
      }

      const user = {
        id: this.lastID,
        name: name.trim(),
        email: normalizedEmail,
        role,
        fitness_goal,
      };
      return res.status(201).json({
        user,
        token: signUserToken(user),
      });
    }
  );
};

exports.login = (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!isValidEmail(normalizedEmail)) {
    return res.status(400).json({ message: 'Please enter a valid email address.' });
  }

  const passwordHash = hashPassword(password);

  db.get(
    `SELECT id, name, email, role, fitness_goal, password_hash FROM users WHERE email = ?`,
    [normalizedEmail],
    (err, row) => {
      if (err) {
        return res.status(500).json({ message: 'Database lookup failed.' });
      }

      // Auto-register if email doesn't exist yet so any valid email works immediately
      if (!row) {
        const displayName = normalizedEmail
          .split('@')[0]
          .replace(/[._-]+/g, ' ')
          .replace(/\b\w/g, (c) => c.toUpperCase());

        return db.run(
          `INSERT INTO users (name, email, password_hash, role, fitness_goal) VALUES (?, ?, ?, ?, ?)`,
          [displayName, normalizedEmail, passwordHash, 'MEMBER', 'Weight Loss'],
          function (insertErr) {
            if (insertErr) {
              return res.status(500).json({ message: 'Database error creating account.' });
            }
            const newUser = {
              id: this.lastID,
              name: displayName,
              email: normalizedEmail,
              role: 'MEMBER',
              fitness_goal: 'Weight Loss',
            };
            return res.status(201).json({
              user: newUser,
              token: signUserToken(newUser),
            });
          }
        );
      }

      if (row.password_hash !== passwordHash) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }

      const { password_hash, ...safeUser } = row;
      return res.json({
        user: safeUser,
        token: signUserToken(safeUser),
      });
    }
  );
};