const mongoose = require('mongoose');
const Course = require('../models/Course');
const Category = require('../models/Category');
const Enrollment = require('../models/Enrollment');
const Review = require('../models/Review');
const { success, error, paginated } = require('../utils/apiResponse');

exports.getCourses = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 12;
  const skip = (page - 1) * limit;

  const filter = { status: 'published' };
  if (req.query.category) filter.category = req.query.category;
  if (req.query.level) filter.level = req.query.level;
  if (req.query.language) filter.language = req.query.language;
  if (req.query.free === 'true') filter.isFree = true;
  if (req.query.badge) filter.badge = req.query.badge;
  if (req.query.search) filter.$text = { $search: req.query.search };

  const sort = {};
  switch (req.query.sort) {
    case 'rating': sort.rating = -1; break;
    case 'popular': sort.enrollmentCount = -1; break;
    case 'newest': sort.createdAt = -1; break;
    case 'price_low': sort.price = 1; break;
    case 'price_high': sort.price = -1; break;
    default: sort.createdAt = -1;
  }

  const [total, courses] = await Promise.all([
    Course.countDocuments(filter),
    Course.find(filter)
      .populate('instructor', 'name avatar headline')
      .populate('category', 'name slug')
      .select('-sections')
      .sort(sort)
      .skip(skip)
      .limit(limit),
  ]);

  paginated(res, courses, { page, limit, total, pages: Math.ceil(total / limit) });
};

exports.getCourseBySlug = async (req, res) => {
  const param = req.params.slug;
  const isId = mongoose.Types.ObjectId.isValid(param) && param.length === 24;
  const query = isId ? { _id: param } : { slug: param, status: 'published' };
  const course = await Course.findOne(query)
    .populate('instructor', 'name avatar headline bio social')
    .populate('category', 'name slug');

  if (!course) return error(res, 'Course not found', 404);

  let isEnrolled = false;
  if (req.user) {
    const enrollment = await Enrollment.findOne({ student: req.user.id, course: course._id });
    isEnrolled = !!enrollment;
  }

  const reviews = await Review.find({ course: course._id })
    .populate('student', 'name avatar')
    .sort('-createdAt')
    .limit(5);

  success(res, { course, isEnrolled, reviews });
};

exports.createCourse = async (req, res) => {
  const course = await Course.create({ ...req.body, instructor: req.user.id });
  success(res, course, 'Course created', 201);
};

exports.updateCourse = async (req, res) => {
  let course = await Course.findById(req.params.id);
  if (!course) return error(res, 'Course not found', 404);
  if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
    return error(res, 'Not authorized', 403);
  }

  course = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  success(res, course, 'Course updated');
};

exports.deleteCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return error(res, 'Course not found', 404);
  if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
    return error(res, 'Not authorized', 403);
  }
  await course.deleteOne();
  success(res, null, 'Course deleted');
};

exports.uploadThumbnail = async (req, res) => {
  if (!req.file) return error(res, 'No file uploaded', 400);
  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { thumbnail: req.file.path },
    { new: true }
  );
  success(res, course, 'Thumbnail updated');
};

exports.getInstructorCourses = async (req, res) => {
  const courses = await Course.find({ instructor: req.user.id })
    .select('title thumbnail status enrollmentCount rating createdAt')
    .sort('-createdAt');
  success(res, courses);
};

exports.publishCourse = async (req, res) => {
  const course = await Course.findById(req.params.id);
  if (!course) return error(res, 'Course not found', 404);
  if (course.instructor.toString() !== req.user.id && req.user.role !== 'admin') {
    return error(res, 'Not authorized', 403);
  }
  course.status = course.status === 'published' ? 'draft' : 'published';
  await course.save();
  success(res, course, `Course ${course.status}`);
};

exports.getFeaturedCourses = async (req, res) => {
  const courses = await Course.find({ status: 'published' })
    .populate('instructor', 'name avatar')
    .populate('category', 'name')
    .select('-sections')
    .sort('-enrollmentCount -rating')
    .limit(8);
  success(res, courses);
};
