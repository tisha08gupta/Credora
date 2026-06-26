import { Router } from 'express';
import {
  createCertificate,
  getCertificates,
  getCertificateById,
  verifyCertificate,
  deleteCertificate,
  getCertificateStats,
} from '../controllers/certificate.controller.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.middleware.js';

const router = Router();

// Public routes
router.get('/verify/:certificateNumber', verifyCertificate);

// Protected routes
router.post('/', authenticate, authorize('INSTITUTE'), createCertificate);
router.get('/', authenticate, getCertificates);
router.get('/stats', authenticate, getCertificateStats);
router.get('/:id', optionalAuth, getCertificateById);
router.delete('/:id', authenticate, authorize('INSTITUTE', 'ADMIN'), deleteCertificate);

export default router;
