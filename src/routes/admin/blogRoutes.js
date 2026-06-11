const express = require('express');
const blogs = require('../../controllers/admin/blogController');

const router = express.Router();

router.get('/', blogs.getBlogs);
router.post('/', blogs.createBlog);
router.patch('/:id', blogs.updateBlog);
router.delete('/:id', blogs.deleteBlog);

module.exports = router;
