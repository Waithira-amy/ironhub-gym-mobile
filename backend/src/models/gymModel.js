const db = require('../config/db');

const GymModel = {
  getAllPlans: () => db.prepare('SELECT * FROM membership_plans').all(),

  getPlanById: (id) =>
    db.prepare('SELECT * FROM membership_plans WHERE id = ?').get(id),

  activateMembership: (userId, planId, expiresAt) => {
    db.prepare("UPDATE user_memberships SET status = 'EXPIRED' WHERE user_id = ?").run(userId);
    db.prepare(
      'INSERT INTO user_memberships (user_id, plan_id, expires_at, status) VALUES (?, ?, ?, ?)'
    ).run(userId, planId, expiresAt, 'ACTIVE');
  },

  getActiveMembership: (userId) =>
    db
      .prepare(
        `SELECT um.*, mp.name AS plan_name, mp.perks
         FROM user_memberships um
         JOIN membership_plans mp ON um.plan_id = mp.id
         WHERE um.user_id = ? AND um.status = 'ACTIVE'
         ORDER BY um.id DESC LIMIT 1`
      )
      .get(userId),

  getAllClasses: () =>
    db
      .prepare(
        `SELECT c.*,
          (SELECT COUNT(*) FROM class_bookings cb WHERE cb.class_id = c.id) AS booked_count
         FROM gym_classes c`
      )
      .all(),

  bookClassAtomic: (userId, classId) => {
    db.exec('BEGIN');
    try {
      const cls = db.prepare('SELECT * FROM gym_classes WHERE id = ?').get(classId);
      if (!cls) throw new Error('Class not found');

      const already = db
        .prepare('SELECT id FROM class_bookings WHERE user_id = ? AND class_id = ?')
        .get(userId, classId);
      if (already) throw new Error('You already booked this class');

      const { count } = db
        .prepare('SELECT COUNT(*) AS count FROM class_bookings WHERE class_id = ?')
        .get(classId);
      if (count >= cls.capacity) throw new Error('This class is full');

      db.prepare('INSERT INTO class_bookings (user_id, class_id) VALUES (?, ?)').run(
        userId,
        classId
      );
      db.exec('COMMIT');
      return cls;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  },

  getUserBookedClasses: (userId) =>
    db
      .prepare(
        `SELECT c.* FROM gym_classes c
         JOIN class_bookings cb ON c.id = cb.class_id
         WHERE cb.user_id = ?`
      )
      .all(userId),
};

module.exports = GymModel;