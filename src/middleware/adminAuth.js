const { verifyToken } = require('../utils/jwt');
const User = require('../models/User');
const { error } = require('../utils/apiResponse');

exports.adminProtect = async (req, res, next) => {
  let token = req.headers['x-admin-token'];
  if (!token && req.headers.authorization?.startsWith('AdminBearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return error(res, 'Admin access denied — no token', 401);

  const decoded = verifyToken(token);
  const user = await User.findById(decoded.id);

  if (!user || user.role !== 'admin') {
    return error(res, 'Admin access denied — insufficient role', 403);
  }

  req.admin = user;
  next();
};
