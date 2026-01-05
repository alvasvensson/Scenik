const express = require('express');
const {
  createUser,
  updateName,
  changePassword,
  authenticateUser,
  getUserById,
  logOutUser,
  deleteUser,
  getUserByUsername
} = require('../../controllers/v2/user.controller');
const { requireAuth } = require('../../authentication/auth.middleware');


const router = express.Router();

// Create new user
router.post('/', createUser);

// Authenticate user (login)
router.post('/login', authenticateUser);

// LogOut to clear cookie with token
router.post('/logOut', logOutUser);

router.use(requireAuth);

// Get User 
router.get('/@:username', getUserByUsername);
router.get('/:userId', getUserById);

// Update username (requires auth)
router.patch('/:userId/name', updateName);

// Change password (requires auth)
router.patch('/:userId/password', changePassword);

// Delete account
router.delete('/:userId', deleteUser);

module.exports = router;
