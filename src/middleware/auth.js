const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');
const { error } = require('../utils/apiResponse');

exports.protect = async (req, res, next) => {
  let token = req.cookies.token;
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return error(res, 'Not authenticated', 401);

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.id);
  if (!user || !user.isActive) return error(res, 'User not found or inactive', 401);

  req.user = user;
  next();
};

exports.optionalAuth = async (req, res, next) => {
  let token = req.cookies.token;
  if (!token && req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (token) {
    try {
      const decoded = verifyToken(token);
      req.user = await User.findById(decoded.id);
    } catch {}
  }
  next();
};

exports.authorize = (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return error(res, `Role '${req.user.role}' is not authorized`, 403);
    }
    next();
  };
