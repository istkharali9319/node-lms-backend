const Category = require('../../models/Category');
const Course = require('../../models/Course');
const { success, error } = require('../../utils/apiResponse');
const asyncHandler = require('../../middleware/asyncHandler');

exports.getCategories = asyncHandler(async (req, res) => {
  const categories = await Category.find().sort('name');
  success(res, categories);
});

exports.createCategory = asyncHandler(async (req, res) => {
  const category = await Category.create(req.body);
  success(res, category, 'Category created', 201);
});

exports.updateCategory = asyncHandler(async (req, res) => {
  const category = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!category) return error(res, 'Category not found', 404);
  success(res, category, 'Category updated');
});

exports.deleteCategory = asyncHandler(async (req, res) => {
  const inUse = await Course.countDocuments({ category: req.params.id });
  if (inUse > 0) return error(res, `Cannot delete — ${inUse} course(s) use this category`, 400);

  const category = await Category.findByIdAndDelete(req.params.id);
  if (!category) return error(res, 'Category not found', 404);
  success(res, null, 'Category deleted');
});
