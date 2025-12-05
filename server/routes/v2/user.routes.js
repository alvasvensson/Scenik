const express = require('express');
const {
  createUser,
  updateName,
  changePassword,
  authenticateUser,
  getUserById,
  deleteUser
} = require('../../controllers/v2/user.controller');
const { requireAuth } = require('../../authentication/auth.middleware');


const router = express.Router();

// Create new user
router.post('/', createUser);

// Authenticate user (login)
router.post('/login', authenticateUser);

router.use(requireAuth);

// Get User 
router.get('/:userId', getUserById);

// Update username (requires auth)
router.patch('/:userId/name', updateName);

// Change password (requires auth)
router.patch('/:userId/password', changePassword);

// Delete account
router.delete('/:userId', deleteUser);

module.exports = router;
