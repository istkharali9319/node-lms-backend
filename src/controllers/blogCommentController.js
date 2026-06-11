const Blog        = require('../models/Blog');
const BlogComment = require('../models/BlogComment');
const { success, error } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

const getBlog = async (slug) => {
  const blog = await Blog.findOne({ slug, status: 'published' }).select('_id');
  return blog;
};

exports.getComments = asyncHandler(async (req, res) => {
  const blog = await getBlog(req.params.slug);
  if (!blog) return error(res, 'Blog not found', 404);

  const comments = await BlogComment.find({ blog: blog._id })
    .sort('-createdAt')
    .lean();

  success(res, comments);
});

exports.addComment = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content?.trim()) return error(res, 'Content is required', 400);

  const blog = await getBlog(req.params.slug);
  if (!blog) return error(res, 'Blog not found', 404);

  const authorName   = req.user?.name   || req.body.authorName || 'Anonymous';
  const authorAvatar = req.user?.avatar || '';
  const author       = req.user?._id    || undefined;

  const comment = await BlogComment.create({
    blog: blog._id,
    author,
    authorName,
    authorAvatar,
    content: content.trim(),
  });

  success(res, comment, 'Comment added', 201);
});

exports.likeComment = asyncHandler(async (req, res) => {
  if (!req.user) return error(res, 'Login to like comments', 401);

  const comment = await BlogComment.findById(req.params.commentId);
  if (!comment) return error(res, 'Comment not found', 404);

  const uid    = req.user._id.toString();
  const liked  = comment.likes.some((id) => id.toString() === uid);

  if (liked) {
    comment.likes = comment.likes.filter((id) => id.toString() !== uid);
  } else {
    comment.likes.push(req.user._id);
  }
  await comment.save();

  success(res, { likes: comment.likes.length, liked: !liked });
});

exports.addReply = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content?.trim()) return error(res, 'Content is required', 400);

  const comment = await BlogComment.findById(req.params.commentId);
  if (!comment) return error(res, 'Comment not found', 404);

  const reply = {
    author:       req.user?._id    || undefined,
    authorName:   req.user?.name   || req.body.authorName || 'Anonymous',
    authorAvatar: req.user?.avatar || '',
    content:      content.trim(),
  };

  comment.replies.push(reply);
  await comment.save();

  success(res, comment.replies[comment.replies.length - 1], 'Reply added', 201);
});

exports.likeReply = asyncHandler(async (req, res) => {
  if (!req.user) return error(res, 'Login to like replies', 401);

  const comment = await BlogComment.findById(req.params.commentId);
  if (!comment) return error(res, 'Comment not found', 404);

  const reply = comment.replies.id(req.params.replyId);
  if (!reply) return error(res, 'Reply not found', 404);

  const uid   = req.user._id.toString();
  const liked = reply.likes.some((id) => id.toString() === uid);

  if (liked) {
    reply.likes = reply.likes.filter((id) => id.toString() !== uid);
  } else {
    reply.likes.push(req.user._id);
  }
  await comment.save();

  success(res, { likes: reply.likes.length, liked: !liked });
});

exports.deleteComment = asyncHandler(async (req, res) => {
  if (!req.user) return error(res, 'Not authenticated', 401);

  const comment = await BlogComment.findById(req.params.commentId);
  if (!comment) return error(res, 'Comment not found', 404);

  const isOwner = comment.author?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) return error(res, 'Not authorized', 403);

  await comment.deleteOne();
  success(res, null, 'Comment deleted');
});

exports.deleteReply = asyncHandler(async (req, res) => {
  if (!req.user) return error(res, 'Not authenticated', 401);

  const comment = await BlogComment.findById(req.params.commentId);
  if (!comment) return error(res, 'Comment not found', 404);

  const reply = comment.replies.id(req.params.replyId);
  if (!reply) return error(res, 'Reply not found', 404);

  const isOwner = reply.author?.toString() === req.user._id.toString();
  const isAdmin = req.user.role === 'admin';
  if (!isOwner && !isAdmin) return error(res, 'Not authorized', 403);

  reply.deleteOne();
  await comment.save();
  success(res, null, 'Reply deleted');
});
