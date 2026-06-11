const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const publicRoutes = require('./admin/publicRoutes');
const authRoutes = require('./admin/authRoutes');
const dashboardRoutes = require('./admin/dashboardRoutes');
const userRoutes = require('./admin/userRoutes');
const categoryRoutes = require('./admin/categoryRoutes');
const courseRoutes = require('./admin/courseRoutes');
const orderRoutes = require('./admin/orderRoutes');
const blogRoutes = require('./admin/blogRoutes');

router.use(publicRoutes);

/* ─── ALL ROUTES BELOW REQUIRE ADMIN TOKEN ─────────── */
router.use(adminProtect);

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/users', userRoutes);
router.use('/categories', categoryRoutes);
router.use('/courses', courseRoutes);
router.use('/orders', orderRoutes);
router.use('/blogs', blogRoutes);

module.exports = router;
