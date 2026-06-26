import { Request, Response, NextFunction } from 'express';
import { z, ZodError } from 'zod';
import { errorResponse } from '../utils/response.js';

/**
 * Validate request data against Zod schema
 */
export const validate = (schema: z.ZodObject<any, any>) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors: Record<string, string[]> = {};
        
        error.errors.forEach((err) => {
          const field = err.path.join('.');
          if (!errors[field]) {
            errors[field] = [];
          }
          errors[field].push(err.message);
        });

        return errorResponse(res, 'Validation failed', 400, errors);
      }
      next(error);
    }
  };
};

// Common validation schemas
export const schemas = {
  // Auth schemas
  register: z.object({
    body: z.object({
      email: z.string().email('Invalid email format'),
      password: z.string().min(8, 'Password must be at least 8 characters'),
      name: z.string().min(2, 'Name must be at least 2 characters'),
      phone: z.string().min(10, 'Phone number must be at least 10 digits'),
    }),
  }),

  login: z.object({
    body: z.object({
      email: z.string().email('Invalid email format'),
      password: z.string().min(1, 'Password is required'),
    }),
  }),

  // Institute schemas
  instituteSignup: z.object({
    body: z.object({
      name: z.string().min(2, 'Institute name is required'),
      email: z.string().email('Invalid email format'),
      password: z.string().min(8, 'Password must be at least 8 characters'),
      phone: z.string().min(10, 'Phone number is required'),
      address: z.string().min(10, 'Address is required'),
      type: z.enum(['UNIVERSITY', 'COLLEGE', 'INSTITUTE', 'TRAINING_CENTER']),
      registrationNumber: z.string().min(1, 'Registration number is required'),
      authorizedPersonName: z.string().min(2, 'Authorized person name is required'),
    }),
  }),

  // Student schemas
  createStudent: z.object({
    body: z.object({
      name: z.string().min(2, 'Student name is required'),
      email: z.string().email('Invalid email format'),
      phone: z.string().min(10, 'Phone number is required'),
      enrollmentDate: z.string().min(1, 'Enrollment date is required'),
    }),
  }),

  // Certificate schemas
  createCertificate: z.object({
    body: z.object({
      studentId: z.string().min(1, 'Student ID is required'),
      courseName: z.string().min(2, 'Course name is required'),
      grade: z.string().min(1, 'Grade is required'),
      completionDate: z.string().min(1, 'Completion date is required'),
    }),
  }),

  // OTP schemas
  requestOTP: z.object({
    body: z.object({
      email: z.string().email('Invalid email format'),
      phone: z.string().min(10, 'Phone number is required'),
    }),
  }),

  verifyOTP: z.object({
    body: z.object({
      email: z.string().email('Invalid email format'),
      emailOTP: z.string().length(6, 'Email OTP must be 6 digits'),
      phoneOTP: z.string().length(6, 'Phone OTP must be 6 digits'),
    }),
  }),
};
