const express = require('express');
const users = require('../../controllers/admin/userController');

const router = express.Router();

router.get('/', users.getUsers);
router.get('/:id', users.getUserById);
router.patch('/:id', users.updateUser);
router.delete('/:id', users.deleteUser);

module.exports = router;
