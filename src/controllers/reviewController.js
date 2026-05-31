const Review = require('../models/Review');
const Enrollment = require('../models/Enrollment');
const { success, error, paginated } = require('../utils/apiResponse');

exports.getCourseReviews = async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const skip = (page - 1) * limit;

  const total = await Review.countDocuments({ course: req.params.courseId });
  const reviews = await Review.find({ course: req.params.courseId })
    .populate('student', 'name avatar')
    .sort('-createdAt')
    .skip(skip)
    .limit(limit);

  paginated(res, reviews, { page, limit, total, pages: Math.ceil(total / limit) });
};

exports.createReview = async (req, res) => {
  const enrollment = await Enrollment.findOne({
    student: req.user.id,
    course: req.params.courseId,
  });
  if (!enrollment) return error(res, 'You must be enrolled to review', 403);

  const existing = await Review.findOne({ student: req.user.id, course: req.params.courseId });
  if (existing) return error(res, 'Already reviewed this course', 400);

  const review = await Review.create({
    course: req.params.courseId,
    student: req.user.id,
    rating: req.body.rating,
    comment: req.body.comment,
  });

  const populated = await review.populate('student', 'name avatar');
  success(res, populated, 'Review submitted', 201);
};

exports.updateReview = async (req, res) => {
  const review = await Review.findOne({ _id: req.params.id, student: req.user.id });
  if (!review) return error(res, 'Review not found', 404);

  review.rating = req.body.rating ?? review.rating;
  review.comment = req.body.comment ?? review.comment;
  await review.save();
  success(res, review, 'Review updated');
};

exports.deleteReview = async (req, res) => {
  const review = await Review.findOne({ _id: req.params.id });
  if (!review) return error(res, 'Review not found', 404);

  const isOwner = review.student.toString() === req.user.id;
  if (!isOwner && req.user.role !== 'admin') return error(res, 'Not authorized', 403);

  await review.deleteOne();
  success(res, null, 'Review deleted');
};

exports.replyToReview = async (req, res) => {
  const review = await Review.findById(req.params.id).populate('course', 'instructor');
  if (!review) return error(res, 'Review not found', 404);
  if (review.course.instructor.toString() !== req.user.id) return error(res, 'Not authorized', 403);

  review.instructorReply = req.body.reply;
  review.repliedAt = new Date();
  await review.save();
  success(res, review, 'Reply added');
};
