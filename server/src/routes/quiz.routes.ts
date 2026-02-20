import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js';
import { quizService } from '../services/quiz.service.js';
import { enrollmentService } from '../services/enrollment.service.js';

const router = Router();

const createQuizSchema = z.object({
  lessonId: z.string().uuid().optional(),
  courseId: z.string().uuid().optional(),
  title: z.string().min(1),
  passingScore: z.number().min(0).max(100).optional(),
  requiredToComplete: z.boolean().optional(),
});

const addQuestionSchema = z.object({
  type: z.enum(['multiple_choice', 'true_false']),
  questionText: z.string().min(1),
  options: z.array(z.object({ id: z.string(), text: z.string(), isCorrect: z.boolean() })),
  sortOrder: z.number().int().min(0).optional(),
});

const submitAttemptSchema = z.record(z.union([z.string(), z.array(z.string())]));

// Creator: create quiz (lesson or course level)
router.post('/', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  try {
    const body = createQuizSchema.parse(req.body);
    const quiz = await quizService.create(req.user!.userId, body);
    return res.status(201).json(quiz);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    if (e instanceof Error && e.message === 'Forbidden') return res.status(403).json({ error: e.message });
    throw e;
  }
});

// Creator: add question
router.post('/:quizId/questions', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  try {
    const body = addQuestionSchema.parse(req.body);
    const question = await quizService.addQuestion(req.user!.userId, String(req.params.quizId), body);
    return res.status(201).json(question);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    if (e instanceof Error && (e.message === 'Quiz not found' || e.message === 'Forbidden')) return res.status(e.message === 'Forbidden' ? 403 : 404).json({ error: e.message });
    throw e;
  }
});

// Get quiz (with correct answers only for creator; for student only options without isCorrect)
router.get('/:quizId', authMiddleware, async (req: AuthRequest, res) => {
  const quizId = String(req.params.quizId);
  const quiz = await quizService.getQuiz(quizId, true);
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
  const hasAccess = quiz.courseId ? await enrollmentService.hasAccess(req.user!.userId, quiz.courseId) : false;
  if (!hasAccess && quiz.courseId) return res.status(403).json({ error: 'Enroll in course to take this quiz' });
  return res.json(quiz);
});

// Submit attempt (student)
router.post('/:quizId/attempt', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const body = submitAttemptSchema.parse(req.body);
    const quizId = String(req.params.quizId);
    const quiz = await quizService.getQuiz(quizId, true);
    if (!quiz) return res.status(404).json({ error: 'Quiz not found' });
    const hasAccess = quiz.courseId ? await enrollmentService.hasAccess(req.user!.userId, quiz.courseId) : false;
    if (!hasAccess && quiz.courseId) return res.status(403).json({ error: 'Enroll in course first' });
    const result = await quizService.submitAttempt(req.user!.userId, quizId, body);
    return res.json(result);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    throw e;
  }
});

// My attempts for a quiz
router.get('/:quizId/attempts', authMiddleware, async (req: AuthRequest, res) => {
  const attempts = await quizService.getAttempts(req.user!.userId, String(req.params.quizId));
  return res.json({ attempts });
});

export default router;
