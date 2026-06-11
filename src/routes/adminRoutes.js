const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const admin = require('../controllers/adminController');
const { adminProtect } = require('../middleware/adminAuth');
const { validate } = require('../middleware/validate');

/* ─── PUBLIC: Admin Login ──────────────────────────── */
router.post(
  '/auth/login',
  [
    body('email').isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validate,
  admin.adminLogin
);

/* ─── PUBLIC: categories list (read-only) ──────────── */
router.get('/categories/public', admin.getCategories);

/* ─── ALL ROUTES BELOW REQUIRE ADMIN TOKEN ─────────── */
router.use(adminProtect);

router.get('/auth/me', admin.getAdminMe);

// Dashboard
router.get('/dashboard', admin.getDashboardStats);

// Users
router.get('/users', admin.getUsers);
router.get('/users/:id', admin.getUserById);
router.patch('/users/:id', admin.updateUser);
router.delete('/users/:id', admin.deleteUser);

// Categories
router.get('/categories', admin.getCategories);
router.post('/categories', [body('name').trim().notEmpty()], validate, admin.createCategory);
router.patch('/categories/:id', admin.updateCategory);
router.delete('/categories/:id', admin.deleteCategory);

// Courses
router.get('/courses', admin.getCourses);
router.post('/courses', admin.createCourse);
router.patch('/courses/:id', admin.updateCourse);
router.delete('/courses/:id', admin.deleteCourse);
router.get('/courses/:id/content', admin.getCourseContent);
router.put('/courses/:id/content', admin.updateCourseContent);

// Orders
router.get('/orders', admin.getOrders);

// Blogs
router.get('/blogs', admin.getBlogs);
router.post('/blogs', admin.createBlog);
router.patch('/blogs/:id', admin.updateBlog);
router.delete('/blogs/:id', admin.deleteBlog);

module.exports = router;
