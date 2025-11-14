const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');

//posts
router.post('/posts', postController.createPost);           //POST /posts
router.get('/posts', postController.getAllPosts);           //GET /posts
router.get('/posts/:id', postController.getPostById);       //GET /posts/:id
router.put('/posts/:id', postController.updatePost);        //PUT /posts/:id
router.patch('/posts/:id', postController.updatePost);      //PATCH /posts/:id
router.delete('/posts/:id', postController.deletePost);     //DELETE /posts/:id
router.delete('/posts', postController.deleteAllPosts);     //DELETE /posts

//like a post
router.post('/posts/:id/liked_by', postController.likePost);    //POST /posts/:id/like

//comments
router.post('/posts/:id/comments', postController.addComment);                  //POST /posts/:id/comments
router.get('/posts/:id/comments', postController.getComments);                  //GET /posts/:id/comments
router.get('/posts/:id/comments/:commentId', postController.getCommentById);    //GET /posts/:id/comments/:commentId
router.patch('/posts/:id/comments/:commentId', postController.updateComment);   //PATCH /posts/:id/comments/:commentId
router.delete('/posts/:id/comments/:commentId', postController.deleteComment);  //DELETE /posts/:id/comments/:commentId
router.delete('/posts/:id/comments', postController.deleteAllComments);         //DELETE /posts/:id/comments

//images
router.post('/posts/:post_id/images', postController.addImage);   // POST /posts/:post_id/images

module.exports = router;