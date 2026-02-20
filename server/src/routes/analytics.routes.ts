import { Router } from 'express';
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js';
import { analyticsService } from '../services/analytics.service.js';

const router = Router();

router.get('/creator', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  const courseId = req.query.courseId as string | undefined;
  const data = await analyticsService.getCreatorAnalytics(req.user!.userId, courseId);
  if (!data) return res.status(404).json({ error: 'Course not found' });
  return res.json(data);
});

export default router;
