const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');

//posts
router.post('/', postController.createPost);          
router.get('/', postController.getAllPosts);          
router.get('/:id', postController.getPostById);       
router.put('/:id', postController.updatePost);        
router.patch('/:id', postController.updatePost);      
router.delete('/:id', postController.deletePost);     
router.delete('/', postController.deleteAllPosts); 
//get posts by tag:
router.get('/tag/:tagId', postController.getPostsByTag);

//like a post
router.post('/:id/liked_by', postController.likePost);    

//comments
router.post('/:id/comments', postController.addComment);                  
router.get('/:id/comments', postController.getComments);                  
router.get('/:id/comments/:commentId', postController.getCommentById);    
router.patch('/:id/comments/:commentId', postController.updateComment);   
router.delete('/:id/comments/:commentId', postController.deleteComment);  
router.delete('/:id/comments', postController.deleteAllComments);         

//images
router.post('/:post_id/images', postController.addImage);   

module.exports = router;