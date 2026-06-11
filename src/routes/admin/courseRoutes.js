const express = require('express');
const courses = require('../../controllers/admin/courseController');

const router = express.Router();

router.get('/', courses.getCourses);
router.post('/', courses.createCourse);
router.patch('/:id', courses.updateCourse);
router.delete('/:id', courses.deleteCourse);
router.get('/:id/content', courses.getCourseContent);
router.put('/:id/content', courses.updateCourseContent);

module.exports = router;
