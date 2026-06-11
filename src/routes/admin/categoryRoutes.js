const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../../middleware/validate');
const categories = require('../../controllers/admin/categoryController');

const router = express.Router();

router.get('/', categories.getCategories);
router.post('/', [body('name').trim().notEmpty()], validate, categories.createCategory);
router.patch('/:id', categories.updateCategory);
router.delete('/:id', categories.deleteCategory);

module.exports = router;
