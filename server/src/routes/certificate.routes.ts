import { Router } from 'express';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { certificateService } from '../services/certificate.service.js';

const router = Router();

// Public: verify certificate by ID (no auth)
router.get('/verify/:certificateId', async (req, res) => {
  const cert = await certificateService.getById(req.params.certificateId);
  if (!cert) return res.status(404).json({ error: 'Certificate not found', valid: false });
  return res.json(cert);
});

// My certificates (authenticated)
router.get('/', authMiddleware, async (req: AuthRequest, res) => {
  const list = await certificateService.listByUser(req.user!.userId);
  return res.json({ certificates: list });
});

export default router;
