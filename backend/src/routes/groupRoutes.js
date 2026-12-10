const router = require('express').Router();
const groupController = require('../controllers/groupController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/', groupController.listGroups);
router.post('/:id/join', requireAuth, groupController.joinGroup);
router.get('/:id/posts', groupController.listPosts);
router.post('/:id/posts', requireAuth, groupController.createPost);

module.exports = router;