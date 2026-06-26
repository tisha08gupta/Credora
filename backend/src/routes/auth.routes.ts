import { Router } from 'express';
import {
  instituteSignup,
  studentSignup,
  login,
  requestOTP,
  verifyOTP,
  getCurrentUser,
} from '../controllers/auth.controller.js';
import { authenticate, optionalAuth } from '../middleware/auth.middleware.js';
import { authRateLimiter, otpRateLimiter } from '../middleware/rateLimiter.middleware.js';
import { validate, schemas } from '../middleware/validation.middleware.js';

const router = Router();

// Public routes
router.post('/institute/signup', authRateLimiter, validate(schemas.instituteSignup), instituteSignup);
router.post('/student/signup', authRateLimiter, validate(schemas.register), studentSignup);
router.post('/login', authRateLimiter, validate(schemas.login), login);

// OTP routes
router.post('/otp/request', otpRateLimiter, validate(schemas.requestOTP), requestOTP);
router.post('/otp/verify', authRateLimiter, validate(schemas.verifyOTP), verifyOTP);

// Protected routes
router.get('/me', authenticate, getCurrentUser);

export default router;
