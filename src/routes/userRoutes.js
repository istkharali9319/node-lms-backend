const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

router.get('/instructors', userController.getAllInstructors);
router.get('/profile/:id', userController.getProfile);

router.use(protect);

router.get('/me/profile', userController.getProfile);
router.patch('/me/profile', userController.updateProfile);
router.patch('/me/avatar', uploadImage.single('avatar'), userController.updateAvatar);
router.get('/me/courses', userController.getEnrolledCourses);
router.get('/me/wishlist', userController.getWishlist);
router.post('/me/wishlist/:courseId', userController.toggleWishlist);
router.get('/me/dashboard', userController.getDashboardStats);

module.exports = router;
