const Enrollment = require('../models/Enrollment');
const Course = require('../models/Course');
const Certificate = require('../models/Certificate');
const Notification = require('../models/Notification');
const { success, error } = require('../utils/apiResponse');

exports.enrollFree = async (req, res) => {
  const course = await Course.findById(req.params.courseId);
  if (!course) return error(res, 'Course not found', 404);
  if (!course.isFree) return error(res, 'This course is not free', 400);

  const existing = await Enrollment.findOne({ student: req.user.id, course: course._id });
  if (existing) return error(res, 'Already enrolled', 400);

  const enrollment = await Enrollment.create({ student: req.user.id, course: course._id });
  await Course.findByIdAndUpdate(course._id, { $inc: { enrollmentCount: 1 } });

  await Notification.create({
    recipient: req.user.id,
    type: 'enrollment',
    title: 'Enrollment Confirmed',
    message: `You have been enrolled in "${course.title}"`,
    link: `/learn/${course.slug}`,
  });

  success(res, enrollment, 'Enrolled successfully', 201);
};

exports.updateProgress = async (req, res) => {
  const { lessonId, watchedSeconds, completed } = req.body;

  const enrollment = await Enrollment.findOne({
    student: req.user.id,
    course: req.params.courseId,
  });
  if (!enrollment) return error(res, 'Not enrolled', 404);

  const lessonProgress = enrollment.lessonsProgress.find(
    (lp) => lp.lessonId.toString() === lessonId
  );

  if (lessonProgress) {
    if (watchedSeconds !== undefined) lessonProgress.watchedSeconds = watchedSeconds;
    if (completed !== undefined) {
      lessonProgress.completed = completed;
      if (completed) lessonProgress.completedAt = new Date();
    }
  } else {
    enrollment.lessonsProgress.push({ lessonId, watchedSeconds, completed });
  }

  const course = await Course.findById(req.params.courseId);
  const totalLessons = course.totalLessons || 1;
  const completedCount = enrollment.lessonsProgress.filter((lp) => lp.completed).length;
  enrollment.progress = Math.round((completedCount / totalLessons) * 100);
  enrollment.lastAccessedAt = new Date();

  if (enrollment.progress === 100 && enrollment.status !== 'completed') {
    enrollment.status = 'completed';
    enrollment.completedAt = new Date();

    if (course.certificate) {
      const cert = await Certificate.create({
        student: req.user.id,
        course: req.params.courseId,
        enrollment: enrollment._id,
      });
      enrollment.certificateIssued = true;

      await Notification.create({
        recipient: req.user.id,
        type: 'certificate',
        title: 'Certificate Issued!',
        message: `Congratulations! You earned a certificate for "${course.title}"`,
        link: `/certificates/${cert._id}`,
      });
    }
  }

  await enrollment.save();
  success(res, { progress: enrollment.progress, status: enrollment.status });
};

exports.getEnrollment = async (req, res) => {
  const enrollment = await Enrollment.findOne({
    student: req.user.id,
    course: req.params.courseId,
  }).populate('course');

  if (!enrollment) return error(res, 'Enrollment not found', 404);
  success(res, enrollment);
};
