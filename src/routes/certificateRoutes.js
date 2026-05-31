const express = require('express');
const router = express.Router();
const certificateController = require('../controllers/certificateController');
const { protect } = require('../middleware/auth');

router.get('/verify/:certId', certificateController.verifyCertificate);

router.use(protect);

router.get('/', certificateController.getMyCertificates);
router.get('/:id', certificateController.getCertificate);

module.exports = router;
