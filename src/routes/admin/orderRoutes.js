const express = require('express');
const orders = require('../../controllers/admin/orderController');

const router = express.Router();

router.get('/', orders.getOrders);

module.exports = router;
