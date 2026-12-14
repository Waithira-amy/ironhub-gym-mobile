const db = require('../config/db');

const StoreModel = {
  getAllProducts: () => db.prepare('SELECT * FROM store_products').all(),

  createOrderAtomic: (userId, items, fulfillmentMethod) => {
    db.exec('BEGIN');
    try {
      let totalKes = 0;
      const summaryParts = [];

      for (const item of items) {
        const prod = db
          .prepare('SELECT * FROM store_products WHERE id = ?')
          .get(item.productId);
        if (!prod) throw new Error(`Product ${item.productId} not found`);
        if (prod.stock < item.quantity) {
          throw new Error(`Insufficient stock for ${prod.name}`);
        }

        db.prepare('UPDATE store_products SET stock = stock - ? WHERE id = ?').run(
          item.quantity,
          prod.id
        );
        totalKes += prod.price_kes * item.quantity;
        summaryParts.push(`${item.quantity}x ${prod.name}`);
      }

      const itemsSummary = summaryParts.join(', ');
      db.prepare(
        'INSERT INTO store_orders (user_id, total_kes, fulfillment_method, items_summary, status) VALUES (?, ?, ?, ?, ?)'
      ).run(userId, totalKes, fulfillmentMethod, itemsSummary, 'CONFIRMED');

      db.exec('COMMIT');
      return { total_kes: totalKes, items_summary: itemsSummary };
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  },

  getUserOrders: (userId) =>
    db
      .prepare('SELECT * FROM store_orders WHERE user_id = ? ORDER BY id DESC')
      .all(userId),
};

module.exports = StoreModel;