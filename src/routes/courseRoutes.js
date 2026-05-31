const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const reviewController = require('../controllers/reviewController');
const enrollmentController = require('../controllers/enrollmentController');
const { protect, optionalAuth, authorize } = require('../middleware/auth');
const { uploadImage } = require('../middleware/upload');

router.get('/', courseController.getCourses);
router.get('/featured', courseController.getFeaturedCourses);
router.get('/:slug', optionalAuth, courseController.getCourseBySlug);

router.use(protect);

router.post('/', authorize('instructor', 'admin'), courseController.createCourse);
router.patch('/:id', authorize('instructor', 'admin'), courseController.updateCourse);
router.delete('/:id', authorize('instructor', 'admin'), courseController.deleteCourse);
router.patch('/:id/thumbnail', authorize('instructor', 'admin'), uploadImage.single('thumbnail'), courseController.uploadThumbnail);
router.patch('/:id/publish', authorize('instructor', 'admin'), courseController.publishCourse);
router.get('/instructor/my-courses', authorize('instructor', 'admin'), courseController.getInstructorCourses);

router.get('/:courseId/reviews', reviewController.getCourseReviews);
router.post('/:courseId/reviews', reviewController.createReview);
router.patch('/:courseId/reviews/:id', reviewController.updateReview);
router.delete('/:courseId/reviews/:id', reviewController.deleteReview);
router.post('/:courseId/reviews/:id/reply', authorize('instructor', 'admin'), reviewController.replyToReview);

router.post('/:courseId/enroll', enrollmentController.enrollFree);
router.get('/:courseId/enrollment', enrollmentController.getEnrollment);
router.patch('/:courseId/progress', enrollmentController.updateProgress);

module.exports = router;
