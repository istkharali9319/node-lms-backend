const express = require('express');
const dashboard = require('../../controllers/admin/dashboardController');

const router = express.Router();

router.get('/', dashboard.getDashboardStats);

module.exports = router;
