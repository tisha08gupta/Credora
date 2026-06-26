import { Request, Response } from 'express';
import prisma from '../config/database.js';
import {
  generateCertificateNumber,
  generateCertificateHash,
  generateCertificateSignature,
  sanitizeInput,
} from '../utils/security.js';
import { successResponse, errorResponse, asyncHandler } from '../utils/response.js';
import { config } from '../config/index.js';
import QRCode from 'qrcode';

/**
 * Create Certificate
 */
export const createCertificate = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return errorResponse(res, 'Not authenticated', 401);
  }

  const { studentId, courseName, grade, completionDate, certificateImage } = req.body;

  // Get student and validate
  const student = await prisma.student.findUnique({
    where: { id: studentId },
    include: { institute: true },
  });

  if (!student) {
    return errorResponse(res, 'Student not found', 404);
  }

  // Verify institute owns this student
  if (req.user.role === 'INSTITUTE' && student.instituteId !== req.user.instituteId) {
    return errorResponse(res, 'Cannot create certificate for students from other institutes', 403);
  }

  // Generate unique certificate number
  const certificateNumber = generateCertificateNumber();

  // Sanitize inputs
  const sanitizedStudentName = sanitizeInput(student.name);
  const sanitizedCourseName = sanitizeInput(courseName);

  // Generate QR code
  const qrCodeData = JSON.stringify({
    certificateNumber,
    studentName: sanitizedStudentName,
    courseName: sanitizedCourseName,
    instituteId: student.instituteId,
    verifyUrl: `${config.frontendUrl}/verify/${certificateNumber}`,
  });

  const qrCode = await QRCode.toDataURL(qrCodeData, {
    width: 300,
    margin: 2,
  });

  // Prepare certificate data for hashing
  const certData = {
    certificateNumber,
    studentName: sanitizedStudentName,
    studentEmail: student.email,
    courseName: sanitizedCourseName,
    completionDate,
    issueDate: new Date().toISOString(),
    issuedBy: student.institute.name,
    instituteId: student.instituteId,
  };

  // Generate hash and signature
  const certificateHash = generateCertificateHash(certData);
  const certificateSignature = generateCertificateSignature(certData, config.jwtSecret);

  // Create certificate
  const certificate = await prisma.certificate.create({
    data: {
      certificateNumber,
      studentId: student.id,
      studentName: sanitizedStudentName,
      studentEmail: student.email,
      courseName: sanitizedCourseName,
      grade,
      completionDate: new Date(completionDate),
      qrCode,
      issuedBy: student.institute.name,
      certificateImage,
      instituteId: student.instituteId,
      instituteName: student.institute.name,
      certificateHash,
      certificateSignature,
    },
  });

  // Log security event
  await prisma.securityLog.create({
    data: {
      action: 'CERTIFICATE_GENERATED',
      user: req.user.email,
      userRole: req.user.role,
      details: {
        certificateId: certificate.id,
        studentEmail: student.email,
        courseName: sanitizedCourseName,
      },
      success: true,
      ipAddress: req.ip,
    },
  });

  return successResponse(res, certificate, 'Certificate created successfully', 201);
});

/**
 * Get all certificates (with filtering)
 */
export const getCertificates = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return errorResponse(res, 'Not authenticated', 401);
  }

  const { studentId, instituteId, search } = req.query;

  const where: any = {};

  // Filter by role
  if (req.user.role === 'INSTITUTE') {
    where.instituteId = req.user.instituteId;
  } else if (req.user.role === 'STUDENT') {
    where.studentId = req.user.studentId;
  }

  // Additional filters
  if (studentId) {
    where.studentId = studentId;
  }
  if (instituteId && req.user.role === 'ADMIN') {
    where.instituteId = instituteId;
  }
  if (search) {
    where.OR = [
      { certificateNumber: { contains: search as string, mode: 'insensitive' } },
      { studentName: { contains: search as string, mode: 'insensitive' } },
      { courseName: { contains: search as string, mode: 'insensitive' } },
    ];
  }

  const certificates = await prisma.certificate.findMany({
    where,
    include: {
      student: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      institute: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return successResponse(res, certificates, 'Certificates retrieved successfully');
});

/**
 * Get certificate by ID
 */
export const getCertificateById = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;

  const certificate = await prisma.certificate.findUnique({
    where: { id },
    include: {
      student: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
      institute: {
        select: {
          id: true,
          name: true,
          logo: true,
        },
      },
    },
  });

  if (!certificate) {
    return errorResponse(res, 'Certificate not found', 404);
  }

  // Check permissions
  if (req.user) {
    if (
      req.user.role === 'INSTITUTE' &&
      certificate.instituteId !== req.user.instituteId
    ) {
      return errorResponse(res, 'Access denied', 403);
    }
    if (req.user.role === 'STUDENT' && certificate.studentId !== req.user.studentId) {
      return errorResponse(res, 'Access denied', 403);
    }
  }

  return successResponse(res, certificate, 'Certificate retrieved successfully');
});

/**
 * Verify certificate by certificate number (public endpoint)
 */
export const verifyCertificate = asyncHandler(async (req: Request, res: Response) => {
  const { certificateNumber } = req.params;

  const certificate = await prisma.certificate.findUnique({
    where: { certificateNumber },
    include: {
      student: {
        select: {
          name: true,
          email: true,
        },
      },
      institute: {
        select: {
          name: true,
          logo: true,
        },
      },
    },
  });

  if (!certificate) {
    return errorResponse(res, 'Certificate not found', 404);
  }

  // Verify certificate integrity
  const certData = {
    certificateNumber: certificate.certificateNumber,
    studentName: certificate.studentName,
    studentEmail: certificate.studentEmail,
    courseName: certificate.courseName,
    completionDate: certificate.completionDate.toISOString(),
    issueDate: certificate.issueDate.toISOString(),
    issuedBy: certificate.issuedBy,
    instituteId: certificate.instituteId,
  };

  const expectedHash = generateCertificateHash(certData);
  const isValid = expectedHash === certificate.certificateHash;

  return successResponse(
    res,
    {
      certificate,
      verification: {
        isValid,
        verified: isValid,
        message: isValid
          ? 'Certificate is authentic and has not been tampered with'
          : 'Warning: Certificate data may have been modified',
      },
    },
    'Certificate verified'
  );
});

/**
 * Delete certificate
 */
export const deleteCertificate = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return errorResponse(res, 'Not authenticated', 401);
  }

  const { id } = req.params;

  const certificate = await prisma.certificate.findUnique({
    where: { id },
  });

  if (!certificate) {
    return errorResponse(res, 'Certificate not found', 404);
  }

  // Check permissions
  if (req.user.role === 'INSTITUTE' && certificate.instituteId !== req.user.instituteId) {
    return errorResponse(res, 'Access denied', 403);
  }

  if (req.user.role === 'STUDENT') {
    return errorResponse(res, 'Students cannot delete certificates', 403);
  }

  await prisma.certificate.delete({
    where: { id },
  });

  return successResponse(res, null, 'Certificate deleted successfully');
});

/**
 * Get certificate statistics
 */
export const getCertificateStats = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return errorResponse(res, 'Not authenticated', 401);
  }

  const where: any = {};

  if (req.user.role === 'INSTITUTE') {
    where.instituteId = req.user.instituteId;
  }

  const [total, issuedToday, issuedThisMonth] = await Promise.all([
    prisma.certificate.count({ where }),
    prisma.certificate.count({
      where: {
        ...where,
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.certificate.count({
      where: {
        ...where,
        createdAt: {
          gte: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
        },
      },
    }),
  ]);

  return successResponse(
    res,
    {
      total,
      issuedToday,
      issuedThisMonth,
    },
    'Statistics retrieved successfully'
  );
});

export default {
  createCertificate,
  getCertificates,
  getCertificateById,
  verifyCertificate,
  deleteCertificate,
  getCertificateStats,
};
