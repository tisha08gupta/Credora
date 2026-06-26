import { Request, Response } from 'express';
import prisma from '../config/database.js';
import { successResponse, errorResponse, asyncHandler } from '../utils/response.js';
import { sendApprovalEmail } from '../services/email.service.js';

export const getInstitutes = asyncHandler(async (req: Request, res: Response) => {
  const institutes = await prisma.institute.findMany({
    include: {
      user: { select: { email: true, createdAt: true } },
      _count: { select: { students: true, certificates: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return successResponse(res, institutes, 'Institutes retrieved successfully');
});

export const getInstituteById = asyncHandler(async (req: Request, res: Response) => {
  const institute = await prisma.institute.findUnique({
    where: { id: req.params.id },
    include: {
      students: true,
      certificates: true,
      _count: { select: { students: true, certificates: true } },
    },
  });

  if (!institute) {
    return errorResponse(res, 'Institute not found', 404);
  }

  return successResponse(res, institute, 'Institute retrieved successfully');
});

export const approveInstitute = asyncHandler(async (req: Request, res: Response) => {
  if (req.user?.role !== 'ADMIN') {
    return errorResponse(res, 'Only admins can approve institutes', 403);
  }

  const { id } = req.params;

  const institute = await prisma.institute.update({
    where: { id },
    data: {
      approvalStatus: 'APPROVED',
      approvedBy: req.user.email,
      approvalDate: new Date(),
    },
  });

  // Send approval email
  sendApprovalEmail(institute.email, institute.name, true).catch(console.error);

  return successResponse(res, institute, 'Institute approved successfully');
});

export const rejectInstitute = asyncHandler(async (req: Request, res: Response) => {
  if (req.user?.role !== 'ADMIN') {
    return errorResponse(res, 'Only admins can reject institutes', 403);
  }

  const { id } = req.params;
  const { reason } = req.body;

  const institute = await prisma.institute.update({
    where: { id },
    data: {
      approvalStatus: 'REJECTED',
      rejectionReason: reason,
      approvedBy: req.user.email,
      approvalDate: new Date(),
    },
  });

  // Send rejection email
  sendApprovalEmail(institute.email, institute.name, false, reason).catch(console.error);

  return successResponse(res, institute, 'Institute rejected');
});

export default { getInstitutes, getInstituteById, approveInstitute, rejectInstitute };
