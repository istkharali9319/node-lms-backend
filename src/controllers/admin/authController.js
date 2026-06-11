const User = require('../../models/User');
const { signToken } = require('../../utils/jwt');
const { success, error } = require('../../utils/apiResponse');
const asyncHandler = require('../../middleware/asyncHandler');

exports.adminLogin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email, role: 'admin' }).select('+password');

  if (!user || !(await user.comparePassword(password))) {
    return error(res, 'Invalid admin credentials', 401);
  }

  const admin = user.toObject();
  delete admin.password;

  const token = signToken(user._id);
  success(res, { token, admin });
});

exports.getAdminMe = asyncHandler(async (req, res) => {
  success(res, req.admin);
});
