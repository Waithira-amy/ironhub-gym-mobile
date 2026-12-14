const db = require('../config/db');

const GroupModel = {
  getAllGroups: () => db.prepare('SELECT * FROM connect_groups').all(),

  joinGroup: (userId, groupId) => {
    db.prepare(
      'INSERT OR IGNORE INTO group_members (user_id, group_id) VALUES (?, ?)'
    ).run(userId, groupId);
  },

  getPostsByGroup: (groupId) =>
    db
      .prepare(
        `SELECT gp.*, u.name AS author_name, u.role AS author_role
         FROM group_posts gp
         JOIN users u ON gp.user_id = u.id
         WHERE gp.group_id = ?
         ORDER BY gp.is_pinned DESC, gp.id DESC`
      )
      .all(groupId),

  createPost: ({ groupId, userId, title, routine_body, is_pinned }) => {
    db.prepare(
      'INSERT INTO group_posts (group_id, user_id, title, routine_body, is_pinned) VALUES (?, ?, ?, ?, ?)'
    ).run(groupId, userId, title, routine_body, is_pinned ? 1 : 0);
  },

  getUserGroups: (userId) =>
    db
      .prepare(
        `SELECT cg.* FROM connect_groups cg
         JOIN group_members gm ON cg.id = gm.group_id
         WHERE gm.user_id = ?`
      )
      .all(userId),
};

module.exports = GroupModel;