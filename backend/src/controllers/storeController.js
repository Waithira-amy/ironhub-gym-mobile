const StoreModel = require('../models/storeModel');

exports.listProducts = (_req, res) => {
  res.json(StoreModel.getAllProducts());
};

exports.placeOrder = (req, res) => {
  const { items, fulfillment_method } = req.body;
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' });
  }
  try {
    const order = StoreModel.createOrderAtomic(
      req.user.id,
      items,
      fulfillment_method || 'Front-Desk Gym Pickup'
    );
    res.status(201).json({
      message: 'Order placed!',
      total_kes: order.total_kes,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};