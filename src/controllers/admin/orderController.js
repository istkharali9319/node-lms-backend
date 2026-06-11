const Order = require('../../models/Order');
const { success, paginated } = require('../../utils/apiResponse');
const asyncHandler = require('../../middleware/asyncHandler');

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
