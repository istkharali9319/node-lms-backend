const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect } = require('../middleware/auth');

router.post('/webhook', express.raw({ type: 'application/json' }), orderController.stripeWebhook);

router.use(protect);

router.post('/payment-intent', orderController.createPaymentIntent);
router.post('/:orderId/confirm', orderController.confirmOrder);
router.get('/history', orderController.getOrderHistory);

module.exports = router;
