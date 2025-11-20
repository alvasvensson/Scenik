const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const { requireAuth } = require('../authentication/auth.middleware');

//posts
router.get('/', postController.getAllPosts);          
router.get('/:id', postController.getPostById); 

//comments
router.get('/:id/comments', postController.getComments);  
router.get('/:id/comments/:commentId', postController.getCommentById);    

router.use(requireAuth);


//posts (requires auth)
router.post('/', postController.createPost);                
router.put('/:id', postController.updatePost);        
router.patch('/:id', postController.updatePost);      
router.delete('/:id', postController.deletePost);     
router.delete('/', postController.deleteAllPosts);     

//like a post (requires auth)
router.post('/:id/liked_by', postController.likePost);    

//comments (requires auth)
router.post('/:id/comments', postController.addComment);                                  
router.patch('/:id/comments/:commentId', postController.updateComment);   
router.delete('/:id/comments/:commentId', postController.deleteComment);  
router.delete('/:id/comments', postController.deleteAllComments);         

//images (requires auth)
router.post('/:post_id/images', postController.addImage);   

module.exports = router;