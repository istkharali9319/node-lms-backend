const User = require('../../models/User');
const Course = require('../../models/Course');
const Enrollment = require('../../models/Enrollment');
const Order = require('../../models/Order');
const { success } = require('../../utils/apiResponse');
const asyncHandler = require('../../middleware/asyncHandler');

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
