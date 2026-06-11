const Course = require('../../models/Course');
const { success, error, paginated } = require('../../utils/apiResponse');
const asyncHandler = require('../../middleware/asyncHandler');

const sanitizeCourseBody = (body) => {
  const data = { ...body };

  if (!data.instructor) delete data.instructor;
  if (!data.category) delete data.category;
  if (!data.badge) delete data.badge;
  if (data.discountPrice === '' || data.discountPrice === null) delete data.discountPrice;
  if (data.price !== undefined) data.price = Number(data.price);
  if (data.discountPrice !== undefined) data.discountPrice = Number(data.discountPrice);

  return data;
};

exports.getCourses = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const skip = (page - 1) * limit;

  const filter = {};
  if (req.query.status) filter.status = req.query.status;
  if (req.query.search) filter.$text = { $search: req.query.search };

  const [total, courses] = await Promise.all([
    Course.countDocuments(filter),
    Course.find(filter)
      .populate('instructor', 'name email')
      .populate('category', 'name')
      .select('-sections')
      .sort('-createdAt')
      .skip(skip)
      .limit(limit),
  ]);

  paginated(res, courses, { page, limit, total, pages: Math.ceil(total / limit) });
});

exports.createCourse = asyncHandler(async (req, res) => {
  const data = sanitizeCourseBody(req.body);
  const course = await Course.create(data);
  await course.populate('instructor', 'name');
  await course.populate('category', 'name');
  success(res, course, 'Course created', 201);
});

exports.updateCourse = asyncHandler(async (req, res) => {
  const data = sanitizeCourseBody(req.body);
  const course = await Course.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true })
    .populate('instructor', 'name')
    .populate('category', 'name');

  if (!course) return error(res, 'Course not found', 404);
  success(res, course, 'Course updated');
});

exports.deleteCourse = asyncHandler(async (req, res) => {
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return error(res, 'Course not found', 404);
  success(res, null, 'Course deleted');
});

exports.getCourseContent = asyncHandler(async (req, res) => {
  const course = await Course.findById(req.params.id).select('title sections totalLessons totalDuration');
  if (!course) return error(res, 'Course not found', 404);
  success(res, course);
});

exports.updateCourseContent = asyncHandler(async (req, res) => {
  const { sections = [] } = req.body;

  let totalLessons = 0;
  let totalDuration = 0;

  const normalized = sections.map((section, sectionIndex) => ({
    ...section,
    order: sectionIndex + 1,
    lessons: (section.lessons || []).map((lesson, lessonIndex) => {
      totalLessons++;
      totalDuration += Number(lesson.videoDuration) || 0;
      return { ...lesson, order: lessonIndex + 1, videoDuration: Number(lesson.videoDuration) || 0 };
    }),
  }));

  const course = await Course.findByIdAndUpdate(
    req.params.id,
    { sections: normalized, totalLessons, totalDuration },
    { new: true }
  );

  if (!course) return error(res, 'Course not found', 404);
  success(res, course, 'Content updated');
});
