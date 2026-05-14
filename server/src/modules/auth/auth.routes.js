const express = require('express');
const authController = require('./auth.controller');
const { protect } = require('../../middleware/auth.middleware');
const { authLimiter } = require('../../middleware/rateLimit.middleware');
const validate = require('../../middleware/validation.middleware');
const {
  registerValidation,
  loginValidation,
  refreshTokenValidation,
  changePasswordValidation
} = require('./auth.validation');

const router = express.Router();

router.post('/register', authLimiter, registerValidation, validate, authController.register);
router.post('/login', authLimiter, loginValidation, validate, authController.login);
router.post('/refresh', refreshTokenValidation, validate, authController.refreshToken);
router.post('/logout', protect, authController.logout);
router.post('/logout-all', protect, authController.logoutAll);
router.post('/change-password', protect, changePasswordValidation, validate, authController.changePassword);
router.get('/me', protect, authController.getCurrentUser);

module.exports = router;
