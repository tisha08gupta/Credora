import bcrypt from 'bcryptjs';
import CryptoJS from 'crypto-js';

/**
 * Security Utilities for Credora
 * Provides password hashing, certificate integrity, and session management
 */

// ====================
// PASSWORD SECURITY
// ====================

/**
 * Hash a password using bcrypt
 * @param password Plain text password
 * @returns Hashed password
 */
export const hashPassword = async (password: string): Promise<string> => {
  const saltRounds = 10;
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  return hashedPassword;
};

/**
 * Verify a password against a hash
 * @param password Plain text password
 * @param hash Hashed password
 * @returns True if password matches
 */
export const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  try {
    const isMatch = await bcrypt.compare(password, hash);
    return isMatch;
  } catch (error) {
    console.error('Password verification error:', error);
    return false;
  }
};

// ====================
// CERTIFICATE INTEGRITY
// ====================

/**
 * Generate a cryptographic hash for certificate data
 * This creates a tamper-evident signature
 */
export const generateCertificateHash = (certificateData: {
  certificateNumber: string;
  studentName: string;
  studentEmail?: string;
  courseName: string;
  completionDate: string;
  issueDate: string;
  issuedBy: string;
  instituteId?: string;
}): string => {
  // Create a deterministic string from certificate data
  const dataString = JSON.stringify({
    certificateNumber: certificateData.certificateNumber,
    studentName: certificateData.studentName,
    studentEmail: certificateData.studentEmail || '',
    courseName: certificateData.courseName,
    completionDate: certificateData.completionDate,
    issueDate: certificateData.issueDate,
    issuedBy: certificateData.issuedBy,
    instituteId: certificateData.instituteId || '',
  });

  // Generate SHA-256 hash
  const hash = CryptoJS.SHA256(dataString).toString();
  return hash;
};

/**
 * Verify certificate integrity by comparing hashes
 */
export const verifyCertificateIntegrity = (
  certificateData: any,
  storedHash: string
): boolean => {
  const calculatedHash = generateCertificateHash(certificateData);
  return calculatedHash === storedHash;
};

/**
 * Generate a digital signature for a certificate
 * This uses HMAC for additional security
 */
export const generateCertificateSignature = (
  certificateData: any,
  secretKey: string = 'CREDORA_SECRET_KEY_2024'
): string => {
  const dataString = JSON.stringify(certificateData);
  const signature = CryptoJS.HmacSHA256(dataString, secretKey).toString();
  return signature;
};

// ====================
// SESSION SECURITY
// ====================

export interface SecureSession {
  username: string;
  userRole: string;
  instituteId?: string;
  instituteName?: string;
  sessionToken: string;
  createdAt: number;
  expiresAt: number;
}

/**
 * Create a secure session with expiration
 * @param username User's email/username
 * @param userRole User's role (Admin, Institute, Student)
 * @param instituteId Institute ID (for institutes)
 * @param instituteName Institute name (for institutes)
 * @param expiryHours Session expiry in hours (default: 24)
 */
export const createSecureSession = (
  username: string,
  userRole: string,
  instituteId?: string,
  instituteName?: string,
  expiryHours: number = 24
): SecureSession => {
  const now = Date.now();
  const expiresAt = now + expiryHours * 60 * 60 * 1000;

  // Generate session token (simple version - in production use JWT)
  const sessionToken = CryptoJS.SHA256(
    `${username}-${userRole}-${now}-${Math.random()}`
  ).toString();

  const session: SecureSession = {
    username,
    userRole,
    instituteId,
    instituteName,
    sessionToken,
    createdAt: now,
    expiresAt,
  };

  // Store in localStorage
  localStorage.setItem('secureSession', JSON.stringify(session));
  
  // Also store individual items for backward compatibility
  localStorage.setItem('username', username);
  localStorage.setItem('userRole', userRole);
  localStorage.setItem('isAuthenticated', 'true');
  if (instituteId) localStorage.setItem('instituteId', instituteId);
  if (instituteName) localStorage.setItem('instituteName', instituteName);

  return session;
};

/**
 * Verify if current session is valid
 */
export const isSessionValid = (): boolean => {
  try {
    const sessionData = localStorage.getItem('secureSession');
    if (!sessionData) return false;

    const session: SecureSession = JSON.parse(sessionData);
    const now = Date.now();

    // Check if session has expired
    if (now > session.expiresAt) {
      clearSession();
      return false;
    }

    return true;
  } catch (error) {
    console.error('Session validation error:', error);
    return false;
  }
};

/**
 * Get current session data
 */
export const getCurrentSession = (): SecureSession | null => {
  try {
    const sessionData = localStorage.getItem('secureSession');
    if (!sessionData) return null;

    const session: SecureSession = JSON.parse(sessionData);
    
    // Check expiration
    if (Date.now() > session.expiresAt) {
      clearSession();
      return null;
    }

    return session;
  } catch (error) {
    console.error('Get session error:', error);
    return null;
  }
};

/**
 * Clear session (logout)
 */
export const clearSession = (): void => {
  localStorage.removeItem('secureSession');
  localStorage.removeItem('isAuthenticated');
  localStorage.removeItem('username');
  localStorage.removeItem('userRole');
  localStorage.removeItem('instituteId');
  localStorage.removeItem('instituteName');
  localStorage.removeItem('studentEmail');
  localStorage.removeItem('studentName');
  localStorage.removeItem('studentRole');
};

/**
 * Refresh session (extend expiration)
 */
export const refreshSession = (expiryHours: number = 24): boolean => {
  const session = getCurrentSession();
  if (!session) return false;

  const newExpiresAt = Date.now() + expiryHours * 60 * 60 * 1000;
  session.expiresAt = newExpiresAt;
  
  localStorage.setItem('secureSession', JSON.stringify(session));
  return true;
};

/**
 * Get remaining session time in minutes
 */
export const getSessionTimeRemaining = (): number => {
  const session = getCurrentSession();
  if (!session) return 0;

  const remaining = session.expiresAt - Date.now();
  return Math.floor(remaining / 60000); // Convert to minutes
};

// ====================
// INPUT SANITIZATION
// ====================

/**
 * Sanitize user input to prevent XSS attacks
 */
export const sanitizeInput = (input: string): string => {
  if (!input) return '';
  
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Validate email format with strict regex
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  return emailRegex.test(email);
};

/**
 * Validate password strength
 */
export const validatePasswordStrength = (password: string): {
  isValid: boolean;
  errors: string[];
  strength: 'weak' | 'medium' | 'strong';
} => {
  const errors: string[] = [];
  let strength: 'weak' | 'medium' | 'strong' = 'weak';

  if (password.length < 8) {
    errors.push('Password must be at least 8 characters long');
  }

  const hasUpperCase = /[A-Z]/.test(password);
  const hasLowerCase = /[a-z]/.test(password);
  const hasNumbers = /\d/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  if (!hasLowerCase) {
    errors.push('Password must contain at least one lowercase letter');
  }

  if (!hasUpperCase && !hasNumbers && !hasSpecialChar) {
    errors.push('Password should contain uppercase letters, numbers, or special characters');
  }

  // Calculate strength
  const strengthPoints = [
    password.length >= 8,
    password.length >= 12,
    hasUpperCase,
    hasLowerCase,
    hasNumbers,
    hasSpecialChar,
  ].filter(Boolean).length;

  if (strengthPoints >= 5) strength = 'strong';
  else if (strengthPoints >= 3) strength = 'medium';
  else strength = 'weak';

  return {
    isValid: errors.length === 0 && password.length >= 8,
    errors,
    strength,
  };
};

// ====================
// RATE LIMITING (Simple)
// ====================

interface RateLimitEntry {
  attempts: number;
  firstAttempt: number;
  lastAttempt: number;
}

const rateLimitStore: Map<string, RateLimitEntry> = new Map();

/**
 * Check if action is rate limited
 * @param key Unique identifier (email, IP, etc.)
 * @param maxAttempts Maximum attempts allowed
 * @param windowMinutes Time window in minutes
 */
export const isRateLimited = (
  key: string,
  maxAttempts: number = 5,
  windowMinutes: number = 15
): { limited: boolean; remainingAttempts: number; resetTime: number } => {
  const now = Date.now();
  const windowMs = windowMinutes * 60 * 1000;

  const entry = rateLimitStore.get(key);

  if (!entry) {
    // First attempt
    rateLimitStore.set(key, {
      attempts: 1,
      firstAttempt: now,
      lastAttempt: now,
    });
    return { limited: false, remainingAttempts: maxAttempts - 1, resetTime: now + windowMs };
  }

  // Check if window has expired
  if (now - entry.firstAttempt > windowMs) {
    // Reset window
    rateLimitStore.set(key, {
      attempts: 1,
      firstAttempt: now,
      lastAttempt: now,
    });
    return { limited: false, remainingAttempts: maxAttempts - 1, resetTime: now + windowMs };
  }

  // Increment attempts
  entry.attempts++;
  entry.lastAttempt = now;
  rateLimitStore.set(key, entry);

  const remainingAttempts = Math.max(0, maxAttempts - entry.attempts);
  const resetTime = entry.firstAttempt + windowMs;

  if (entry.attempts > maxAttempts) {
    return { limited: true, remainingAttempts: 0, resetTime };
  }

  return { limited: false, remainingAttempts, resetTime };
};

/**
 * Reset rate limit for a key
 */
export const resetRateLimit = (key: string): void => {
  rateLimitStore.delete(key);
};

// ====================
// AUDIT LOGGING
// ====================

export interface AuditLog {
  id: string;
  timestamp: number;
  action: string;
  user: string;
  userRole: string;
  details: any;
  ipAddress?: string;
  success: boolean;
}

/**
 * Log security-relevant actions
 */
export const logSecurityEvent = (
  action: string,
  user: string,
  userRole: string,
  details: any,
  success: boolean = true
): void => {
  const log: AuditLog = {
    id: `LOG-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    timestamp: Date.now(),
    action,
    user,
    userRole,
    details,
    success,
  };

  // Store in localStorage (in production, send to backend)
  const logs = JSON.parse(localStorage.getItem('auditLogs') || '[]');
  logs.push(log);
  
  // Keep only last 100 logs
  if (logs.length > 100) {
    logs.shift();
  }
  
  localStorage.setItem('auditLogs', JSON.stringify(logs));
  
  console.log('🔒 Security Event:', log);
};

/**
 * Get audit logs
 */
export const getAuditLogs = (): AuditLog[] => {
  try {
    return JSON.parse(localStorage.getItem('auditLogs') || '[]');
  } catch {
    return [];
  }
};

export default {
  hashPassword,
  verifyPassword,
  generateCertificateHash,
  verifyCertificateIntegrity,
  generateCertificateSignature,
  createSecureSession,
  isSessionValid,
  getCurrentSession,
  clearSession,
  refreshSession,
  getSessionTimeRemaining,
  sanitizeInput,
  isValidEmail,
  validatePasswordStrength,
  isRateLimited,
  resetRateLimit,
  logSecurityEvent,
  getAuditLogs,
};
