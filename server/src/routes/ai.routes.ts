import { Router } from 'express';
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js';
import { aiQuizService } from '../services/ai-quiz.service.js';
import { captionService } from '../services/caption.service.js';

const router = Router();

router.post('/lessons/:lessonId/generate-quiz', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  try {
    const numQuestions = Number(req.query.numQuestions) || 5;
    const lessonId = String(req.params.lessonId);
    const result = await aiQuizService.generateQuizFromLesson(req.user!.userId, lessonId, numQuestions);
    return res.json(result);
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === 'Lesson not found' || e.message === 'Forbidden') return res.status(e.message === 'Forbidden' ? 403 : 404).json({ error: e.message });
      if (e.message === 'Only video lessons support AI quiz generation') return res.status(400).json({ error: e.message });
    }
    throw e;
  }
});

router.post('/lessons/:lessonId/captions', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  try {
    const { language, url, content } = req.body as { language: string; url?: string; content?: string };
    if (!language) return res.status(400).json({ error: 'language required' });
    const lessonId = String(req.params.lessonId);
    const result = await captionService.addCaption(req.user!.userId, lessonId, language, { url, content });
    return res.status(201).json(result);
  } catch (e) {
    if (e instanceof Error && (e.message === 'Lesson not found' || e.message === 'Forbidden')) return res.status(e.message === 'Forbidden' ? 403 : 404).json({ error: e.message });
    throw e;
  }
});

router.get('/lessons/:lessonId/captions', async (req, res) => {
  const list = await captionService.getCaptions(String(req.params.lessonId));
  return res.json({ captions: list });
});

router.get('/lessons/:lessonId/captions/:language', async (req, res) => {
  const content = await captionService.getCaptionContent(String(req.params.lessonId), String(req.params.language));
  if (!content) return res.status(404).json({ error: 'Caption not found' });
  return res.json(content);
});

export default router;
