const mongoose = require('mongoose');
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { success, error, paginated } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

exports.getProfile = asyncHandler(async (req, res) => {
  const rawId = req.params.id;
  const userId = rawId && rawId !== 'me' && mongoose.Types.ObjectId.isValid(rawId)
    ? rawId
    : req.user?.id;

  if (!userId) return error(res, 'Not authenticated', 401);
  const user = await User.findById(userId);
  if (!user) return error(res, 'User not found', 404);
  success(res, user);
});

exports.updateProfile = async (req, res) => {
  const allowed = ['name', 'bio', 'headline', 'website', 'social'];
  const updates = {};
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user.id, updates, { new: true, runValidators: true });
  success(res, user, 'Profile updated');
};

exports.updateAvatar = async (req, res) => {
  if (!req.file) return error(res, 'No file uploaded', 400);
  const user = await User.findByIdAndUpdate(
    req.user.id,
    { avatar: req.file.path },
    { new: true }
  );
  success(res, user, 'Avatar updated');
};

exports.getEnrolledCourses = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Enrollment.countDocuments({ student: req.user.id, status: 'active' });
  const enrollments = await Enrollment.find({ student: req.user.id, status: 'active' })
    .populate({ path: 'course', select: 'title thumbnail instructor rating totalLessons totalDuration' })
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  paginated(res, enrollments, { page, limit, total, pages: Math.ceil(total / limit) });
};

exports.getWishlist = async (req, res) => {
  const user = await User.findById(req.user.id).populate('wishlist');
  success(res, user.wishlist);
};

exports.toggleWishlist = async (req, res) => {
  const user = await User.findById(req.user.id);
  const courseId = req.params.courseId;
  const idx = user.wishlist.indexOf(courseId);

  if (idx === -1) {
    user.wishlist.push(courseId);
  } else {
    user.wishlist.splice(idx, 1);
  }

  await user.save();
  success(res, user.wishlist, idx === -1 ? 'Added to wishlist' : 'Removed from wishlist');
};

exports.getAllInstructors = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  const total = await User.countDocuments({ role: 'instructor', isActive: true });
  const instructors = await User.find({ role: 'instructor', isActive: true })
    .select('name avatar headline bio social')
    .skip(skip)
    .limit(limit);

  paginated(res, instructors, { page, limit, total, pages: Math.ceil(total / limit) });
};

exports.getDashboardStats = async (req, res) => {
  const [enrollments, completedCount] = await Promise.all([
    Enrollment.find({ student: req.user.id }).populate('course', 'title thumbnail slug instructor'),
    Enrollment.countDocuments({ student: req.user.id, status: 'completed' }),
  ]);

  const inProgress = enrollments.filter((e) => e.progress > 0 && e.status !== 'completed').length;
  const avgProgress =
    enrollments.length > 0
      ? Math.round(enrollments.reduce((a, e) => a + e.progress, 0) / enrollments.length)
      : 0;

  success(res, {
    totalEnrolled: enrollments.length,
    completed: completedCount,
    inProgress,
    avgProgress,
    recentCourses: enrollments.slice(0, 5),
  });
};
