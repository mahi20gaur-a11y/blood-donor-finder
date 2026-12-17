const express = require('express');
const { z } = require('zod');
const { validate } = require('../middleware/validate');
const { protect, optionalAuth } = require('../middleware/auth');
const { authLimiter, otpLimiter } = require('../middleware/rateLimit');
const authController = require('../controllers/authController');

const router = express.Router();

const phoneField = z.string().trim().min(10, 'Phone number must be 10 digits').max(16);

const sendOtpSchema = z.object({
  phone: phoneField
});

const verifyOtpSchema = z.object({
  phone: phoneField,
  code: z.string().trim().regex(/^\d{6}$/, 'OTP must be a 6-digit code')
});

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  phone: phoneField,
  password: z.string().min(6, 'Password must be at least 6 characters').max(100),
  verificationToken: z.string().trim().optional()
});

const loginSchema = z.object({
  phone: phoneField,
  password: z.string().min(1, 'Password is required').max(100)
});

router.post('/send-otp', otpLimiter, validate({ body: sendOtpSchema }), authController.sendOtp);
router.post(
  '/verify-otp',
  otpLimiter,
  optionalAuth,
  validate({ body: verifyOtpSchema }),
  authController.verifyOtpCode
);
router.post('/register', authLimiter, validate({ body: registerSchema }), authController.register);
router.post('/login', authLimiter, validate({ body: loginSchema }), authController.login);
router.post('/refresh', authLimiter, authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', protect, authController.getMe);

module.exports = router;
