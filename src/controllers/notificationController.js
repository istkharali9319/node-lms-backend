const Notification = require('../models/Notification');
const { success, error, paginated } = require('../utils/apiResponse');

exports.getNotifications = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = { recipient: req.user.id };
  if (req.query.unread === 'true') filter.isRead = false;

  const [total, notifications] = await Promise.all([
    Notification.countDocuments(filter),
    Notification.find(filter).sort('-createdAt').skip(skip).limit(limit),
  ]);

  const unreadCount = await Notification.countDocuments({ recipient: req.user.id, isRead: false });

  paginated(res, notifications, { page, limit, total, pages: Math.ceil(total / limit), unreadCount });
};

exports.markAsRead = async (req, res) => {
  await Notification.findOneAndUpdate(
    { _id: req.params.id, recipient: req.user.id },
    { isRead: true, readAt: new Date() }
  );
  success(res, null, 'Marked as read');
};

exports.markAllAsRead = async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user.id, isRead: false },
    { isRead: true, readAt: new Date() }
  );
  success(res, null, 'All notifications marked as read');
};

exports.deleteNotification = async (req, res) => {
  await Notification.findOneAndDelete({ _id: req.params.id, recipient: req.user.id });
  success(res, null, 'Notification deleted');
};
