const router = require('express').Router();
const storeController = require('../controllers/storeController');
const { requireAuth } = require('../middleware/authMiddleware');

router.get('/products', storeController.listProducts);
router.post('/orders', requireAuth, storeController.placeOrder);

module.exports = router;