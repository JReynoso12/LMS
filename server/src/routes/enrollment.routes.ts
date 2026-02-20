import { Router } from 'express';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { enrollmentService } from '../services/enrollment.service.js';
import { contentAccessService } from '../services/content-access.service.js';

const router = Router();

router.get('/enrollments', authMiddleware, async (req: AuthRequest, res) => {
  const list = await enrollmentService.listMyEnrollments(req.user!.userId);
  return res.json({ enrollments: list });
});

router.get('/courses/:courseId/enrollment', authMiddleware, async (req: AuthRequest, res) => {
  const enrollment = await enrollmentService.getEnrollment(req.user!.userId, String(req.params.courseId));
  if (!enrollment) return res.status(404).json({ error: 'Not enrolled' });
  return res.json(enrollment);
});

router.post('/courses/:courseId/lessons/:lessonId/complete', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const result = await enrollmentService.completeLesson(req.user!.userId, String(req.params.courseId), String(req.params.lessonId));
    return res.json(result);
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === 'Not enrolled' || e.message === 'Lesson not found') return res.status(404).json({ error: e.message });
    }
    throw e;
  }
});

// Secure content URL for video/PDF (returns URL or signed URL)
router.get('/courses/:courseId/lessons/:lessonId/stream', authMiddleware, async (req: AuthRequest, res) => {
  const { url, error } = await contentAccessService.getLessonContentUrl(req.user!.userId, String(req.params.lessonId));
  if (error) return res.status(403).json({ error });
  if (!url) return res.status(404).json({ error: 'Content not found' });
  return res.json({ url });
});

export default router;
