const express = require('express');
const {
  createUser,
  updateName,
  changePassword,
  authenticateUser
} = require('../../controllers/v2/user.controller');

const router = express.Router();

// Create new user
router.post('/', createUser);

// Update username
router.patch('/:userId/name', updateName);

// Change password
router.patch('/:userId/password', changePassword);

// Authenticate user (login)
router.post('/login', authenticateUser);

module.exports = router;
