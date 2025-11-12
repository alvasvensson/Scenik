const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');

router.post('/posts', postController.createPost);   //POST /posts
router.get('/posts', postController.getAllPosts);   //GET /posts
router.get('/posts', postController.getPostById);   //GET /posts/:id
router.put('/posts', postController.updatePost);    //PUT /posts/:id
router.patch('/posts', postController.updatePost);  //PATCH /posts/:id
router.delete('/posts', postController.deletePost); //DELETE /posts/:id

module.exports = router;