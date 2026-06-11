const express = require('express');
const router  = express.Router();
const blog    = require('../controllers/blogController');
const comment = require('../controllers/blogCommentController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/',            blog.getBlogs);
router.get('/categories',  blog.getCategories);
router.get('/:slug',       blog.getBlogBySlug);

// Comments — nested under blog slug
router.get( '/:slug/comments',                              comment.getComments);
router.post('/:slug/comments',               optionalAuth,  comment.addComment);

router.post('/:slug/comments/:commentId/likes',  protect,   comment.likeComment);
router.post('/:slug/comments/:commentId/replies', optionalAuth, comment.addReply);
router.post('/:slug/comments/:commentId/replies/:replyId/likes', protect, comment.likeReply);

router.delete('/:slug/comments/:commentId',                protect, comment.deleteComment);
router.delete('/:slug/comments/:commentId/replies/:replyId', protect, comment.deleteReply);

module.exports = router;
