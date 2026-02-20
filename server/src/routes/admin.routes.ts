import { Router } from 'express';
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js';
import db from '../db/index.js';
import { certificateService } from '../services/certificate.service.js';

const router = Router();

router.use(authMiddleware, requireRole('admin'));

router.get('/users', async (_req: AuthRequest, res) => {
  const users = await db('users').select('id', 'email', 'name', 'role', 'created_at').orderBy('created_at', 'desc').limit(500);
  return res.json({ users });
});

router.get('/courses', async (_req: AuthRequest, res) => {
  const courses = await db('courses').select('courses.*', 'users.name as creator_name', 'users.email as creator_email').join('users', 'users.id', 'courses.creator_id').orderBy('courses.updated_at', 'desc').limit(500);
  return res.json({ courses });
});

router.get('/certificates/verify/:certificateId', async (req, res) => {
  const cert = await certificateService.getById(req.params.certificateId);
  if (!cert) return res.status(404).json({ error: 'Certificate not found', valid: false });
  return res.json(cert);
});

router.get('/payments', async (_req: AuthRequest, res) => {
  const payments = await db('payments').select('payments.*', 'courses.title as course_title').join('courses', 'courses.id', 'payments.course_id').orderBy('payments.created_at', 'desc').limit(200);
  return res.json({ payments });
});

export default router;
