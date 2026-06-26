import { Router } from 'express';
import {
  createStudent,
  getStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} from '../controllers/student.controller.js';
import { authenticate, authorize } from '../middleware/auth.middleware.js';
import { validate, schemas } from '../middleware/validation.middleware.js';

const router = Router();

router.post('/', authenticate, authorize('INSTITUTE'), validate(schemas.createStudent), createStudent);
router.get('/', authenticate, getStudents);
router.get('/:id', authenticate, getStudentById);
router.put('/:id', authenticate, authorize('INSTITUTE'), updateStudent);
router.delete('/:id', authenticate, authorize('INSTITUTE', 'ADMIN'), deleteStudent);

export default router;
