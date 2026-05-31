const crypto = require('crypto');
const User = require('../models/User');
const { sendTokenResponse, verifyRefreshToken, signToken } = require('../utils/jwt');
const { sendEmail, emailTemplates } = require('../utils/email');
const { success, error } = require('../utils/apiResponse');

exports.register = async (req, res) => {
  const { name, email, password, role } = req.body;

  const existing = await User.findOne({ email });
  if (existing) return error(res, 'Email already registered', 400);

  const user = await User.create({
    name,
    email,
    password,
    role: role === 'instructor' ? 'instructor' : 'student',
  });

  const tmpl = emailTemplates.welcome(user.name);
  sendEmail({ to: user.email, ...tmpl }).catch(() => {});

  sendTokenResponse(user, 201, res);
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    return error(res, 'Invalid email or password', 401);
  }

  if (!user.isActive) return error(res, 'Account has been deactivated', 403);

  user.lastLogin = new Date();
  await user.save({ validateBeforeSave: false });

  sendTokenResponse(user, 200, res);
};

exports.logout = (req, res) => {
  res.cookie('token', '', { maxAge: 1, httpOnly: true });
  res.cookie('refreshToken', '', { maxAge: 1, httpOnly: true });
  success(res, null, 'Logged out successfully');
};

exports.getMe = async (req, res) => {
  const user = await User.findById(req.user.id);
  success(res, user);
};

exports.refreshToken = async (req, res) => {
  const token = req.cookies.refreshToken || req.body.refreshToken;
  if (!token) return error(res, 'No refresh token', 401);

  const decoded = verifyRefreshToken(token);
  const user = await User.findById(decoded.id);
  if (!user) return error(res, 'User not found', 401);

  const newToken = signToken(user._id);
  success(res, { token: newToken });
};

exports.forgotPassword = async (req, res) => {
  const user = await User.findOne({ email: req.body.email });
  if (!user) return error(res, 'No user with that email', 404);

  const resetToken = crypto.randomBytes(32).toString('hex');
  user.passwordResetToken = crypto.createHash('sha256').update(resetToken).digest('hex');
  user.passwordResetExpires = Date.now() + 10 * 60 * 1000;
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  const tmpl = emailTemplates.passwordReset(resetUrl);
  await sendEmail({ to: user.email, ...tmpl });

  success(res, null, 'Password reset email sent');
};

exports.resetPassword = async (req, res) => {
  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    passwordResetToken: hashed,
    passwordResetExpires: { $gt: Date.now() },
  });

  if (!user) return error(res, 'Invalid or expired token', 400);

  user.password = req.body.password;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;
  await user.save();

  sendTokenResponse(user, 200, res);
};

exports.changePassword = async (req, res) => {
  const user = await User.findById(req.user.id).select('+password');
  if (!(await user.comparePassword(req.body.currentPassword))) {
    return error(res, 'Current password is incorrect', 401);
  }
  user.password = req.body.newPassword;
  await user.save();
  success(res, null, 'Password changed successfully');
};
