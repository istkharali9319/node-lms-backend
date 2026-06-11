const User = require('../../models/User');
const { success, error, paginated } = require('../../utils/apiResponse');
const asyncHandler = require('../../middleware/asyncHandler');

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
  allowed.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true });
  if (!user) return error(res, 'User not found', 404);
  success(res, user, 'User updated');
});

exports.deleteUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return error(res, 'User not found', 404);
  success(res, null, 'User deleted');
});
