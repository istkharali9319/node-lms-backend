const express = require('express');
const auth = require('../../controllers/admin/authController');

const router = express.Router();

router.get('/me', auth.getAdminMe);

module.exports = router;
