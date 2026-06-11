const User = require('../models/User');
const Course = require('../models/Course');
const Category = require('../models/Category');
const Enrollment = require('../models/Enrollment');
const Order = require('../models/Order');
const Blog = require('../models/Blog');
const { signToken } = require('../utils/jwt');
const { success, error, paginated } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

/* ─── AUTH ─────────────────────────────────────────── */

exports.adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, role: 'admin' }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return error(res, 'Invalid admin credentials', 401);
  }
  const token = signToken(user._id);
  success(res, { token, admin: user });
});

exports.getAdminMe = asyncHandler(async (req, res) => {
  success(res, req.admin);
});

/* ─── DASHBOARD STATS ───────────────────────────────── */

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, totalCourses, totalOrders, revenueData, recentUsers, recentOrders] =
    await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Order.countDocuments({ status: 'completed' }),
      Order.aggregate([
        { $match: { status: 'completed' } },
        { $group: { _id: null, total: { $sum: '$finalAmount' } } },
      ]),
      User.find().sort('-createdAt').limit(5).select('name email role createdAt'),
      Order.find({ status: 'completed' })
        .populate('student', 'name email')
        .populate('items.course', 'title')
        .sort('-createdAt')
        .limit(5),
    ]);

  const totalRevenue = revenueData[0]?.total ?? 0;
  const totalEnrollments = await Enrollment.countDocuments();

  success(res, {
    totalUsers,
    totalCourses,
    totalOrders,
    totalRevenue,
    totalEnrollments,
    recentUsers,
    recentOrders,
  });
});

/* ─── USERS ─────────────────────────────────────────── */

exports.getUsers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.role) filter.role = req.query.role;
  if (req.query.search) {
    filter.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  const [total, users] = await Promise.all([
    User.countDocuments(filter),
    User.find(filter).sort('-createdAt').skip(skip).limit(limit),
  ]);

  paginated(res, users, { page, limit, total, pages: Math.ceil(total / limit) });
});

exports.getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return error(res, 'User not found', 404);
  success(res, user);
});

exports.updateUser = asyncHandler(async (req, res) => {
  const allowed = ['name', 'role', 'isActive'];
  const updates = {};
  allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!user) return error(res, 'User not found', 404);
  success(res, user, 'User updated');
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return error(res, 'User not found', 404);
  success(res, null, 'User deleted');
});

/* ─── CATEGORIES ────────────────────────────────────── */

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort('name');
  success(res, categories);
});

exports.createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  success(res, category, 'Category created', 201);
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) return error(res, 'Category not found', 404);
  success(res, category, 'Category updated');
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Course.countDocuments({ category: req.params.id });
  if (inUse > 0) return error(res, `Cannot delete — ${inUse} course(s) use this category`, 400);
  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return error(res, 'Category not found', 404);
  success(res, null, 'Category deleted');
});

/* ─── COURSES ───────────────────────────────────────── */

exports.getCourses = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.$text = { $search: req.query.search };

  const [total, courses] = await Promise.all([
    Course.countDocuments(filter),
    Course.find(filter)
      .populate('instructor', 'name email')
      .populate('category', 'name')
      .select('-sections')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
  ]);

  paginated(res, courses, { page, limit, total, pages: Math.ceil(total / limit) });
});

const sanitizeCourseBody = (body) => {
  const data = { ...body };
  // Strip empty strings for ObjectId fields — Mongoose throws BSONError on cast
  if (!data.instructor) delete data.instructor;
  if (!data.category) delete data.category;
  if (!data.badge) delete data.badge;
  if (data.discountPrice === '' || data.discountPrice === null) delete data.discountPrice;
  if (data.price !== undefined) data.price = Number(data.price);
  if (data.discountPrice !== undefined) data.discountPrice = Number(data.discountPrice);
  return data;
};

exports.createCourse = asyncHandler(async (req, res) => {
  const data = sanitizeCourseBody(req.body);
  const course = await Course.create(data);
  await course.populate('instructor', 'name');
  await course.populate('category', 'name');
  success(res, course, 'Course created', 201);
});

exports.updateCourse = asyncHandler(async (req, res) => {
  const data = sanitizeCourseBody(req.body);
  const course = await Course.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true })
    .populate('instructor', 'name')
    .populate('category', 'name');
  if (!course) return error(res, 'Course not found', 404);
  success(res, course, 'Course updated');
});

exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return error(res, 'Course not found', 404);
  success(res, null, 'Course deleted');
});

exports.getCourseContent = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).select('title sections totalLessons totalDuration');
  if (!course) return error(res, 'Course not found', 404);
  success(res, course);
});

exports.updateCourseContent = asyncHandler(async (req, res) => {
  const { sections = [] } = req.body;

  let totalLessons = 0;
  let totalDuration = 0;

  const normalized = sections.map((s, si) => ({
    ...s,
    order: si + 1,
    lessons: (s.lessons || []).map((l, li) => {
      totalLessons++;
      totalDuration += Number(l.videoDuration) || 0;
      return { ...l, order: li + 1, videoDuration: Number(l.videoDuration) || 0 };
    }),
  }));

  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { sections: normalized, totalLessons, totalDuration },
    { new: true }
  );
  if (!course) return error(res, 'Course not found', 404);
  success(res, course, 'Content updated');
});

/* ─── ORDERS ────────────────────────────────────────── */

exports.getOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [total, orders] = await Promise.all([
    Order.countDocuments(filter),
    Order.find(filter)
      .populate('student', 'name email')
      .populate('items.course', 'title')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
  ]);

  paginated(res, orders, { page, limit, total, pages: Math.ceil(total / limit) });
});

/* ─── BLOGS ─────────────────────────────────────────── */

exports.getBlogs = asyncHandler(async (req, res) => {
  const page   = parseInt(req.query.page)  || 1;
  const limit  = parseInt(req.query.limit) || 20;
  const skip   = (page - 1) * limit;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [total, blogs] = await Promise.all([
    Blog.countDocuments(filter),
    Blog.find(filter).sort('-createdAt').skip(skip).limit(limit),
  ]);

  paginated(res, blogs, { page, limit, total, pages: Math.ceil(total / limit) });
});

exports.createBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.create(req.body);
  success(res, blog, 'Blog created', 201);
});

exports.updateBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!blog) return error(res, 'Blog not found', 404);
  success(res, blog, 'Blog updated');
});

exports.deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findByIdAndDelete(req.params.id);
  if (!blog) return error(res, 'Blog not found', 404);
  success(res, null, 'Blog deleted');
});
