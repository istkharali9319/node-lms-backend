const Blog = require('../../models/Blog');
const { success, error, paginated } = require('../../utils/apiResponse');
const asyncHandler = require('../../middleware/asyncHandler');

exports.getBlogs = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;
  const filter = {};
  if (req.query.status) filter.status = req.query.status;

  const [total, blogs] = await Promise.all([
    Blog.countDocuments(filter),
    Blog.find(filter).sort('-createdAt').skip(skip).limit(limit),
  ]);

  paginated(res, blogs, { page, limit, total, pages: Math.ceil(total / limit) });
});

exports.createBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.create(req.body);
  success(res, blog, 'Blog created', 201);
});

exports.updateBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!blog) return error(res, 'Blog not found', 404);
  success(res, blog, 'Blog updated');
});

exports.deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findByIdAndDelete(req.params.id);
  if (!blog) return error(res, 'Blog not found', 404);
  success(res, null, 'Blog deleted');
});
