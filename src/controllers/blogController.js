const Blog = require('../models/Blog');
const { success, error, paginated } = require('../utils/apiResponse');
const asyncHandler = require('../middleware/asyncHandler');

exports.getBlogs = asyncHandler(async (req, res) => {
  const page  = parseInt(req.query.page)  || 1;
  const limit = parseInt(req.query.limit) || 9;
  const skip  = (page - 1) * limit;

  const filter = { status: 'published' };
  if (req.query.category && req.query.category !== 'All') filter.category = req.query.category;
  if (req.query.featured === 'true') filter.featured = true;
  if (req.query.search) {
    filter.$or = [
      { title:    { $regex: req.query.search, $options: 'i' } },
      { excerpt:  { $regex: req.query.search, $options: 'i' } },
      { tags:     { $elemMatch: { $regex: req.query.search, $options: 'i' } } },
    ];
  }

  const [total, blogs] = await Promise.all([
    Blog.countDocuments(filter),
    Blog.find(filter)
      .select('-content')
      .sort(req.query.featured === 'true' ? '-views' : '-createdAt')
      .skip(skip)
      .limit(limit),
  ]);

  paginated(res, blogs, { page, limit, total, pages: Math.ceil(total / limit) });
});

exports.getBlogBySlug = asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ slug: req.params.slug, status: 'published' });
  if (!blog) return error(res, 'Blog post not found', 404);

  blog.views = (blog.views || 0) + 1;
  await blog.save();

  success(res, blog);
});

exports.getCategories = asyncHandler(async (req, res) => {
  const cats = await Blog.distinct('category', { status: 'published' });
  success(res, ['All', ...cats.sort()]);
});
