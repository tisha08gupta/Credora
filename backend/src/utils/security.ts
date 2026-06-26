import bcrypt from 'bcryptjs';
import crypto from 'crypto';

/**
 * Hash password using bcrypt
 */
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

/**
 * Verify password against hash
 */
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};

/**
 * Generate SHA-256 hash for certificate integrity
 */
export const generateCertificateHash = (data: object): string => {
  const dataString = JSON.stringify(data);
  return crypto.createHash('sha256').update(dataString).digest('hex');
};

/**
 * Generate HMAC signature for certificate authentication
 */
export const generateCertificateSignature = (data: object, secret: string): string => {
  const dataString = JSON.stringify(data);
  return crypto.createHmac('sha256', secret).update(dataString).digest('hex');
};

/**
 * Verify certificate signature
 */
export const verifyCertificateSignature = (
  data: object,
  signature: string,
  secret: string
): boolean => {
  const expectedSignature = generateCertificateSignature(data, secret);
  return signature === expectedSignature;
};

/**
 * Generate random OTP code
 */
export const generateOTP = (length: number = 6): string => {
  const min = Math.pow(10, length - 1);
  const max = Math.pow(10, length) - 1;
  return Math.floor(min + Math.random() * (max - min + 1)).toString();
};

/**
 * Sanitize user input to prevent XSS
 */
export const sanitizeInput = (input: string): string => {
  return input
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim();
};

/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const validatePasswordStrength = (password: string): {
  isValid: boolean;
  errors: string[];
} => {
  const errors: string[] = [];

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password should contain at least one uppercase letter');
  }
  if (!/[0-9]/.test(password)) {
    errors.push('Password should contain at least one number');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Generate unique certificate number
 */
export const generateCertificateNumber = (): string => {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `CRT-${timestamp}-${random}`;
};
