const GymModel = require('../models/gymModel');
const GroupModel = require('../models/groupModel');
const StoreModel = require('../models/storeModel');

exports.listPlans = (_req, res) => {
  res.json(GymModel.getAllPlans());
};

exports.activateMembership = (req, res) => {
  const plan = GymModel.getPlanById(req.body.planId);
  if (!plan) return res.status(404).json({ error: 'Plan not found' });

  const expires = new Date(Date.now() + plan.duration_days * 86400000).toISOString();
  GymModel.activateMembership(req.user.id, plan.id, expires);
  res.json({ message: `${plan.name} activated!` });
};

exports.listClasses = (_req, res) => {
  res.json(GymModel.getAllClasses());
};

exports.bookClass = (req, res) => {
  try {
    const cls = GymModel.bookClassAtomic(req.user.id, Number(req.params.id));
    res.json({ message: `Reserved spot in ${cls.title}` });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

exports.getMemberDashboard = (req, res) => {
  const userId = req.user.id;
  res.json({
    membership: GymModel.getActiveMembership(userId) || null,
    bookedClasses: GymModel.getUserBookedClasses(userId),
    joinedGroups: GroupModel.getUserGroups(userId),
    orders: StoreModel.getUserOrders(userId),
  });
};