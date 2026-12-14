const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const crypto = require('crypto');

const dbPath = path.resolve(__dirname, '../../ironhub.sqlite');
const db = new DatabaseSync(dbPath);

const hashPassword = (password) =>
  crypto.createHash('sha256').update(password).digest('hex');

db.hashPassword = hashPassword;
db.db = db;

// Callback-style adapters so authController.js works alongside db.prepare() models
db.run = function (sql, params = [], callback) {
  if (typeof params === 'function') {
    callback = params;
    params = [];
  }
  try {
    const info = db.prepare(sql).run(...params);
    if (callback) {
      callback.call({ lastID: Number(info.lastInsertRowid), changes: info.changes }, null);
    }
  } catch (err) {
    if (callback) callback(err);
    else throw err;
  }
};

db.get = function (sql, params = [], callback) {
  if (typeof params === 'function') {
    callback = params;
    params = [];
  }
  try {
    const row = db.prepare(sql).get(...params);
    if (callback) callback(null, row);
  } catch (err) {
    if (callback) callback(err);
    else throw err;
  }
};

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    role TEXT DEFAULT 'MEMBER',
    fitness_goal TEXT DEFAULT 'Weight Loss',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS membership_plans (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    price_kes INTEGER NOT NULL,
    duration_days INTEGER NOT NULL,
    perks TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS user_memberships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    plan_id INTEGER NOT NULL,
    expires_at TEXT NOT NULL,
    status TEXT DEFAULT 'ACTIVE',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS gym_classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    coach_name TEXT NOT NULL,
    schedule_time TEXT NOT NULL,
    capacity INTEGER NOT NULL,
    category TEXT DEFAULT 'Strength'
  );

  CREATE TABLE IF NOT EXISTS class_bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    class_id INTEGER NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS connect_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    goal_focus TEXT NOT NULL,
    description TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS group_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    group_id INTEGER NOT NULL,
    UNIQUE(user_id, group_id)
  );

  CREATE TABLE IF NOT EXISTS group_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    group_id INTEGER NOT NULL,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    routine_body TEXT NOT NULL,
    is_pinned INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS store_products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    category TEXT NOT NULL,
    price_kes INTEGER NOT NULL,
    stock INTEGER NOT NULL,
    description TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS store_orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    total_kes INTEGER NOT NULL,
    fulfillment_method TEXT NOT NULL,
    items_summary TEXT NOT NULL,
    status TEXT DEFAULT 'CONFIRMED',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed demo user
db.prepare(`
  INSERT OR IGNORE INTO users (name, email, password_hash, role, fitness_goal)
  VALUES (?, ?, ?, ?, ?)
`).run('Amy Ngunjiri', 'amy@ironhub.co.ke', hashPassword('IronHub123'), 'MEMBER', 'Glutes & Legs');

// Seed membership plans if empty
const planCount = db.prepare('SELECT COUNT(*) AS count FROM membership_plans').get().count;
if (planCount === 0) {
  const insertPlan = db.prepare(
    'INSERT INTO membership_plans (name, price_kes, duration_days, perks) VALUES (?, ?, ?, ?)'
  );
  insertPlan.run('Starter Pass', 3500, 30, 'Off-peak floor access, Locker room, 2 group classes/mo');
  insertPlan.run('Iron Pro', 6500, 30, '24/7 floor access, Unlimited classes, 1 PT assessment');
  insertPlan.run('Elite Annual', 60000, 365, 'All-access VIP, Sauna & recovery zone, 10% Gear Store discount');
}

// Seed gym classes if empty
const classCount = db.prepare('SELECT COUNT(*) AS count FROM gym_classes').get().count;
if (classCount === 0) {
  const insertClass = db.prepare(
    'INSERT INTO gym_classes (title, coach_name, schedule_time, capacity, category) VALUES (?, ?, ?, ?, ?)'
  );
  insertClass.run('Morning HIIT & Core', 'Coach Brian', 'Mon & Wed • 06:30 AM', 15, 'Cardio');
  insertClass.run('Glutes & Lower Body Sculpt', 'Coach Faith', 'Tue & Thu • 05:30 PM', 12, 'Strength');
  insertClass.run('Barbell Powerlifting Lab', 'Coach Kamau', 'Fri • 06:00 PM', 10, 'Strength');
  insertClass.run('Saturday Mobility & Spin', 'Coach Wanjiku', 'Sat • 09:00 AM', 20, 'Endurance');
}

// Seed connect groups + initial pinned routines if empty
const groupCount = db.prepare('SELECT COUNT(*) AS count FROM connect_groups').get().count;
if (groupCount === 0) {
  const insertGroup = db.prepare(
    'INSERT INTO connect_groups (name, goal_focus, description) VALUES (?, ?, ?)'
  );
  insertGroup.run('Glutes & Lower Body Builders', 'Hypertrophy', 'Progressive overload hip thrusts, RDLs, and split squat routines.');
  insertGroup.run('Nairobi 5AM HIIT Club', 'Weight Loss', 'High-tempo metabolic conditioning and accountability check-ins.');
  insertGroup.run('Strength & Compound Lifts', 'Strength', 'Squat, bench, and deadlift programming with form feedback.');

  const demoUser = db.prepare('SELECT id FROM users WHERE email = ?').get('amy@ironhub.co.ke');
  if (demoUser) {
    db.prepare(
      'INSERT INTO group_posts (group_id, user_id, title, routine_body, is_pinned) VALUES (?, ?, ?, ?, ?)'
    ).run(
      1,
      demoUser.id,
      '4-Day Lower Body Split',
      'Barbell Hip Thrusts 4x10, Romanian Deadlifts 4x8, Bulgarian Split Squats 3x12/leg, Cable Kickbacks 3x15.',
      1
    );
  }
}

// Seed store products if empty
const productCount = db.prepare('SELECT COUNT(*) AS count FROM store_products').get().count;
if (productCount === 0) {
  const insertProduct = db.prepare(
    'INSERT INTO store_products (name, category, price_kes, stock, description) VALUES (?, ?, ?, ?, ?)'
  );
  insertProduct.run('Adjustable Dumbbell Pair (24kg)', 'Weights', 18500, 8, 'Quick-lock dial dumbbells replacing 15 weight sets for compact home training.');
  insertProduct.run('Fabric Glute Resistance Bands (3-Pack)', 'Accessories', 2200, 25, 'Non-slip heavy-duty woven bands in light, medium, and heavy resistance.');
  insertProduct.run('IronHub Whey Isolate (2kg)', 'Nutrition', 7800, 14, '27g pure protein per scoop, low sugar, chocolate fudge flavor.');
  insertProduct.run('High-Density NBR Exercise Mat', 'Mobility', 3000, 18, '10mm cushioned non-slip mat with carrying strap.');
}

module.exports = db;