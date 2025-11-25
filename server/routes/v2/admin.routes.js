const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/v1/admin.controller');
const { requireAuth, requireAdmin } = require('../../authentication/auth.middleware');

/**
 * All admin routes are protected:
 * - requireAuth checks JWT and sets req.user
 * - requireAdmin ensures the user has admin privileges
 */

router.use(requireAuth);
router.use(requireAdmin);

// Posts
router.delete('/posts/:postId', adminController.deletePostByAdmin);        
router.delete('/posts', adminController.deleteAllPostsByAdmin);           

// Comments
router.delete('/posts/:postId/comments', adminController.deleteAllCommentsOnPost); 
router.delete('/comments/:commentId', adminController.deleteCommentByAdmin); 

//Tags
router.post('/tags', adminController.adminCreateTag);
router.delete('/tags/:tagId', adminController.adminDeleteTag);

// User management by admin
router.patch('/users/:userId/name', adminController.adminUpdateUserName); 
router.patch('/users/:userId/password', adminController.adminChangeUserPassword); 
router.patch('/users/:userId/admin', adminController.setAdmin); 

module.exports = router;
