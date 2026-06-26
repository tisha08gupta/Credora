import { Router } from 'express';
import {
  getInstitutes,
  getInstituteById,
  approveInstitute,
  rejectInstitute,
} from '../controllers/institute.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/', authenticate, authorize('ADMIN'), getInstitutes);
router.get('/:id', authenticate, getInstituteById);
router.post('/:id/approve', authenticate, authorize('ADMIN'), approveInstitute);
router.post('/:id/reject', authenticate, authorize('ADMIN'), rejectInstitute);

export default router;
