const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../../middleware/validate');
const auth = require('../../controllers/admin/authController');
const categories = require('../../controllers/admin/categoryController');

const router = express.Router();

router.post(
  '/auth/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validate,
  auth.adminLogin
);

router.get('/categories/public', categories.getCategories);

module.exports = router;
