const router = require('express').Router();
const gymController = require('../controllers/gymController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/plans', gymController.listPlans);
router.post('/memberships/activate', requireAuth, gymController.activateMembership);
router.get('/classes', gymController.listClasses);
router.post('/classes/:id/book', requireAuth, gymController.bookClass);
router.get('/dashboard', requireAuth, gymController.getMemberDashboard);

module.exports = router;