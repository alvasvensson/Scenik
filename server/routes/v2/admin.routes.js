const express = require('express');
const router = express.Router();
const adminController = require('../../controllers/v2/admin.controller');
const { requireAuth, requireAdmin } = require('../../authentication/auth.middleware');

/**
 * All admin routes are protected:
 * - requireAuth checks JWT and sets req.user
 * - requireAdmin ensures the user has admin privileges
 */

router.use(requireAuth);
router.use(requireAdmin);

// Posts
router.delete('/posts', adminController.deleteAllPostsByAdmin);

// Tags
router.post('/tags', adminController.adminCreateTag);
router.delete('/tags/:tagId', adminController.adminDeleteTag);

// User management by admin
router.delete('/users', adminController.deleteAllUsersByAdmin);

module.exports = router;
