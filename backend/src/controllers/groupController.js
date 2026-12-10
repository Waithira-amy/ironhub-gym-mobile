const GroupModel = require('../models/groupModel');

exports.listGroups = (_req, res) => {
  res.json(GroupModel.getAllGroups());
};

exports.joinGroup = (req, res) => {
  GroupModel.joinGroup(req.user.id, Number(req.params.id));
  res.json({ message: 'Joined Connect Group!' });
};

exports.listPosts = (req, res) => {
  res.json(GroupModel.getPostsByGroup(Number(req.params.id)));
};

exports.createPost = (req, res) => {
  const { title, routine_body, is_pinned } = req.body;
  if (!title || !routine_body) {
    return res.status(400).json({ error: 'Title and routine body are required' });
  }
  const canPin = req.user.role === 'TRAINER' && Boolean(is_pinned);
  GroupModel.createPost({
    groupId: Number(req.params.id),
    userId: req.user.id,
    title,
    routine_body,
    is_pinned: canPin,
  });
  res.status(201).json({ message: 'Routine posted' });
};