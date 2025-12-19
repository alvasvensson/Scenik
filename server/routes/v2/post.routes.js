const express = require('express');
const router = express.Router();
const postController = require('../../controllers/v2/post.controller');
const { requireAuth } = require('../../authentication/auth.middleware');
const upload = require('../../aws-s3/upload')

router.use(requireAuth);

//posts (requires auth)
router.get('/', postController.getAllPosts);
router.get("/near", postController.getNearbyPosts);
router.get('/:id', postController.getPostById);

//comments (requires auth)
router.get('/:id/comments', postController.getComments);
router.get('/:id/comments/:commentId', postController.getCommentById);


//posts (requires auth)
router.post('/', upload.array("images", 10), postController.createPost);
router.put('/:id', postController.updatePost);
router.patch('/:id', upload.array("images", 10), postController.updatePost);
router.delete('/:id', postController.deletePost);

//like a post (requires auth)
router.post('/:id/liked_by', postController.likePost);

//comments (requires auth)
router.post('/:id/comments', postController.addComment);
router.patch('/:id/comments/:commentId', postController.updateComment);
router.delete('/:id/comments/:commentId', postController.deleteComment);

//images (requires auth)
router.post('/:post_id/images', postController.addImage);

module.exports = router;