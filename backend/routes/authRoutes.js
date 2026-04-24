const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const { registerUser, loginUser, getMe } = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

// Validation rules
const registerValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').notEmpty().trim(),
  body('role').isIn(['donor', 'hospital']),
];

// Routes
router.post('/register', registerValidation, registerUser);
router.post('/login', loginUser);
router.get('/me', protect, getMe);

module.exports = router;