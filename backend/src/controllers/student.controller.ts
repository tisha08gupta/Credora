import { Request, Response } from 'express';
import prisma from '../config/database.js';
import { hashPassword } from '../utils/security.js';
import { successResponse, errorResponse, asyncHandler } from '../utils/response.js';

export const createStudent = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user || req.user.role !== 'INSTITUTE') {
    return errorResponse(res, 'Only institutes can create students', 403);
  }

  const { name, email, phone, enrollmentDate, password } = req.body;

  const hashedPassword = password ? await hashPassword(password) : await hashPassword('student123');

  const result = await prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: { email, password: hashedPassword, role: 'STUDENT' },
    });

    const student = await tx.student.create({
      data: {
        userId: user.id,
        instituteId: req.user!.instituteId!,
        name,
        email,
        phone,
        enrollmentDate: new Date(enrollmentDate),
      },
    });

    return student;
  });

  return successResponse(res, result, 'Student created successfully', 201);
});

export const getStudents = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    return errorResponse(res, 'Not authenticated', 401);
  }

  const where: any = {};

  if (req.user.role === 'INSTITUTE') {
    where.instituteId = req.user.instituteId;
  }

  const students = await prisma.student.findMany({
    where,
    include: {
      institute: { select: { id: true, name: true } },
      certificates: { select: { id: true, certificateNumber: true, courseName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return successResponse(res, students, 'Students retrieved successfully');
});

export const getStudentById = asyncHandler(async (req: Request, res: Response) => {
  const student = await prisma.student.findUnique({
    where: { id: req.params.id },
    include: {
      institute: true,
      certificates: true,
    },
  });

  if (!student) {
    return errorResponse(res, 'Student not found', 404);
  }

  if (req.user?.role === 'INSTITUTE' && student.instituteId !== req.user.instituteId) {
    return errorResponse(res, 'Access denied', 403);
  }

  return successResponse(res, student, 'Student retrieved successfully');
});

export const updateStudent = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, email, phone, photo } = req.body;

  const student = await prisma.student.update({
    where: { id },
    data: { name, email, phone, photo },
  });

  return successResponse(res, student, 'Student updated successfully');
});

export const deleteStudent = asyncHandler(async (req: Request, res: Response) => {
  await prisma.student.delete({ where: { id: req.params.id } });
  return successResponse(res, null, 'Student deleted successfully');
});

export default { createStudent, getStudents, getStudentById, updateStudent, deleteStudent };
