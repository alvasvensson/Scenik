import express from 'express';
import { createUser, updateName, changePassword, authenticateUser } from '../controllers/user.controller.js';

const router = express.Router();

// Create new user
router.post('/', createUser);

// Update username
router.patch('/:userId/name', updateName);

// Change password
router.patch('/:userId/password', changePassword);

// Authenticate user (login)
router.post('/login', authenticateUser);

export default router;
