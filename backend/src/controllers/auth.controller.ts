import { Request, Response } from 'express';
import prisma from '../config/database.js';
import { hashPassword, verifyPassword, validatePasswordStrength, generateOTP } from '../utils/security.js';
import { generateToken } from '../utils/jwt.js';
import { successResponse, errorResponse, asyncHandler } from '../utils/response.js';
import { sendWelcomeEmail, sendOTPEmail, sendOTPSMS } from '../services/email.service.js';

/**
 * Institute Signup
 */
export const instituteSignup = asyncHandler(async (req: Request, res: Response) => {
  const {
    name,
    email,
    password,
    phone,
    address,
    type,
    website,
    registrationNumber,
    authorizedPersonName,
  } = req.body;

  // Check if institute already exists
  const existingInstitute = await prisma.institute.findUnique({
    where: { email },
  });

  if (existingInstitute) {
    return errorResponse(res, 'Institute with this email already exists', 400);
  }

  // Validate password strength
  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    return errorResponse(res, 'Password does not meet requirements', 400, {
      password: passwordValidation.errors,
    });
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user and institute in transaction
  const result = await prisma.$transaction(async (tx) => {
    // Create user
    const user = await tx.user.create({
      data: {
        email,
        password: hashedPassword,
        role: 'INSTITUTE',
      },
    });

    // Create institute
    const institute = await tx.institute.create({
      data: {
        userId: user.id,
        name,
        email,
        phone,
        address,
        type,
        website,
        registrationNumber,
        authorizedPersonName,
        approvalStatus: 'PENDING', // Requires admin approval
      },
    });

    return { user, institute };
  });

  // Send welcome email (async, don't wait)
  sendWelcomeEmail(email, name, 'INSTITUTE').catch(console.error);

  return successResponse(
    res,
    {
      message: 'Institute registration successful. Pending admin approval.',
      instituteId: result.institute.id,
    },
    'Registration successful',
    201
  );
});

/**
 * Student Signup
 */
export const studentSignup = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password, phone, instituteId } = req.body;

  // Check if student already exists
  const existingStudent = await prisma.student.findUnique({
    where: { email },
  });

  if (existingStudent) {
    return errorResponse(res, 'Student with this email already exists', 400);
  }

  // Validate password strength
  const passwordValidation = validatePasswordStrength(password);
  if (!passwordValidation.isValid) {
    return errorResponse(res, 'Password does not meet requirements', 400, {
      password: passwordValidation.errors,
    });
  }

  // Hash password
  const hashedPassword = await hashPassword(password);

  // Create user and student in transaction
  const result = await prisma.$transaction(async (tx) => {
    // Create user
    const user = await tx.user.create({
      data: {
        email,
        password: hashedPassword,
        role: 'STUDENT',
      },
    });

    // Create student
    const student = await tx.student.create({
      data: {
        userId: user.id,
        instituteId,
        name,
        email,
        phone,
        enrollmentDate: new Date(),
      },
    });

    return { user, student };
  });

  // Send welcome email (async, don't wait)
  sendWelcomeEmail(email, name, 'STUDENT').catch(console.error);

  // Generate token
  const token = generateToken({
    userId: result.user.id,
    email: result.user.email,
    role: result.user.role,
    studentId: result.student.id,
  });

  return successResponse(
    res,
    {
      token,
      user: {
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
        name: result.student.name,
      },
    },
    'Student registration successful',
    201
  );
});

/**
 * Login with Email/Password
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = req.body;

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      institute: true,
      student: true,
    },
  });

  if (!user) {
    return errorResponse(res, 'Invalid email or password', 401);
  }

  // Verify password
  const isPasswordValid = await verifyPassword(password, user.password);
  if (!isPasswordValid) {
    return errorResponse(res, 'Invalid email or password', 401);
  }

  // Check institute approval status
  if (user.role === 'INSTITUTE' && user.institute) {
    if (user.institute.approvalStatus === 'PENDING') {
      return errorResponse(res, 'Your institute registration is pending approval', 403);
    }
    if (user.institute.approvalStatus === 'REJECTED') {
      return errorResponse(
        res,
        'Your institute registration was rejected. Please contact support.',
        403
      );
    }
  }

  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    instituteId: user.institute?.id,
    studentId: user.student?.id,
  });

  // Prepare user data
  const userData: any = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  if (user.institute) {
    userData.institute = {
      id: user.institute.id,
      name: user.institute.name,
    };
  }

  if (user.student) {
    userData.student = {
      id: user.student.id,
      name: user.student.name,
    };
  }

  return successResponse(res, { token, user: userData }, 'Login successful');
});

/**
 * Request OTP for login
 */
export const requestOTP = asyncHandler(async (req: Request, res: Response) => {
  const { email, phone } = req.body;

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  // Generate OTPs
  const emailOTP = generateOTP(6);
  const phoneOTP = generateOTP(6);

  // Store OTP in database
  await prisma.oTP.create({
    data: {
      email,
      phone,
      emailOTP,
      phoneOTP,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    },
  });

  // Send OTP email and SMS (async, don't wait)
  sendOTPEmail(email, emailOTP, phoneOTP).catch(console.error);
  sendOTPSMS(phone, phoneOTP).catch(console.error);

  // In development, also log to console
  if (process.env.NODE_ENV === 'development') {
    console.log('🔐 OTP Generated:');
    console.log(`📧 Email OTP for ${email}: ${emailOTP}`);
    console.log(`📱 Phone OTP for ${phone}: ${phoneOTP}`);
  }

  return successResponse(res, { message: 'OTP sent successfully' }, 'OTP sent');
});

/**
 * Verify OTP and login
 */
export const verifyOTP = asyncHandler(async (req: Request, res: Response) => {
  const { email, emailOTP, phoneOTP } = req.body;

  // Find OTP record
  const otpRecord = await prisma.oTP.findFirst({
    where: {
      email,
      verified: false,
      expiresAt: {
        gte: new Date(),
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (!otpRecord) {
    return errorResponse(res, 'OTP not found or expired', 400);
  }

  // Check attempts
  if (otpRecord.attempts >= 3) {
    return errorResponse(res, 'Maximum OTP verification attempts exceeded', 400);
  }

  // Verify OTPs
  if (otpRecord.emailOTP !== emailOTP || otpRecord.phoneOTP !== phoneOTP) {
    // Increment attempts
    await prisma.oTP.update({
      where: { id: otpRecord.id },
      data: { attempts: otpRecord.attempts + 1 },
    });

    return errorResponse(
      res,
      `Invalid OTP. ${3 - otpRecord.attempts - 1} attempts remaining`,
      400
    );
  }

  // Mark OTP as verified
  await prisma.oTP.update({
    where: { id: otpRecord.id },
    data: { verified: true },
  });

  // Find user
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      institute: true,
      student: true,
    },
  });

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  // Generate token
  const token = generateToken({
    userId: user.id,
    email: user.email,
    role: user.role,
    instituteId: user.institute?.id,
    studentId: user.student?.id,
  });

  // Prepare user data
  const userData: any = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  if (user.institute) {
    userData.institute = {
      id: user.institute.id,
      name: user.institute.name,
    };
  }

  if (user.student) {
    userData.student = {
      id: user.student.id,
      name: user.student.name,
    };
  }

  return successResponse(res, { token, user: userData }, 'Login successful');
});

/**
 * Get current user
 */
export const getCurrentUser = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return errorResponse(res, 'Not authenticated', 401);
  }

  const user = await prisma.user.findUnique({
    where: { id: req.user.userId },
    select: {
      id: true,
      email: true,
      role: true,
      createdAt: true,
      institute: {
        select: {
          id: true,
          name: true,
          phone: true,
          address: true,
          type: true,
          logo: true,
          approvalStatus: true,
        },
      },
      student: {
        select: {
          id: true,
          name: true,
          phone: true,
          enrollmentDate: true,
          photo: true,
        },
      },
    },
  });

  if (!user) {
    return errorResponse(res, 'User not found', 404);
  }

  return successResponse(res, user, 'User retrieved successfully');
});

export default {
  instituteSignup,
  studentSignup,
  login,
  requestOTP,
  verifyOTP,
  getCurrentUser,
};
