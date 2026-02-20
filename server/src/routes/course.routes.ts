import { Router } from 'express';
import { z } from 'zod';
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js';
import { courseService } from '../services/course.service.js';
import { lessonService } from '../services/lesson.service.js';
import { enrollmentService } from '../services/enrollment.service.js';

const router = Router();

const createCourseSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  pricingType: z.enum(['free', 'one_time', 'subscription']).optional(),
  price: z.number().min(0).optional(),
  currency: z.string().length(3).optional(),
});

const updateCourseSchema = createCourseSchema.extend({
  thumbnailUrl: z.string().url().optional(),
  subscriptionInterval: z.enum(['monthly', 'yearly']).optional(),
  status: z.enum(['draft', 'published', 'archived']).optional(),
});

const createLessonSchema = z.object({
  title: z.string().min(1),
  type: z.enum(['video', 'pdf', 'text', 'embed']),
  contentUrl: z.string().optional(),
  body: z.string().optional(),
  durationMinutes: z.number().min(0).optional(),
  sectionId: z.string().uuid().optional(),
});

const updateLessonSchema = z.object({
  title: z.string().min(1).optional(),
  type: z.enum(['video', 'pdf', 'text', 'embed']).optional(),
  contentUrl: z.string().optional(),
  body: z.string().optional(),
  durationMinutes: z.number().min(0).optional(),
  sectionId: z.string().uuid().optional().nullable(),
  sortOrder: z.number().int().min(0).optional(),
});

// Creator: my courses (must be before /:courseId)
router.get('/creator/mine', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  const list = await courseService.listByCreator(req.user!.userId);
  return res.json({ courses: list });
});

// Public: list published courses
router.get('/', async (req, res) => {
  const limit = Math.min(Number(req.query.limit) || 50, 100);
  const offset = Number(req.query.offset) || 0;
  const list = await courseService.listPublished(limit, offset);
  return res.json({ courses: list });
});

// Public: get single course (for marketplace)
router.get('/:courseId', async (req, res) => {
  const course = await courseService.getById(String(req.params.courseId), { includeLessons: true });
  if (!course) return res.status(404).json({ error: 'Course not found' });
  return res.json(course);
});

// Creator: create course
router.post('/', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  try {
    const body = createCourseSchema.parse(req.body);
    const course = await courseService.create(req.user!.userId, body);
    return res.status(201).json(course);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    if (e instanceof Error && e.message === 'Course with this title already exists') return res.status(409).json({ error: e.message });
    throw e;
  }
});

// Enroll in course (free only; paid uses checkout)
router.post('/:courseId/enroll', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const enrollment = await enrollmentService.enroll(req.user!.userId, String(req.params.courseId));
    return res.status(201).json(enrollment);
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === 'Course not found') return res.status(404).json({ error: e.message });
      if (e.message === 'Course is not available for enrollment' || e.message === 'Paid courses require checkout') return res.status(400).json({ error: e.message });
    }
    throw e;
  }
});

// Creator: update course
router.patch('/:courseId', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  try {
    const body = updateCourseSchema.partial().parse(req.body);
    const course = await courseService.update(String(req.params.courseId), req.user!.userId, body);
    if (!course) return res.status(404).json({ error: 'Course not found' });
    return res.json(course);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    if (e instanceof Error && (e.message === 'Course not found' || e.message === 'Forbidden')) return res.status(e.message === 'Forbidden' ? 403 : 404).json({ error: e.message });
    throw e;
  }
});

// --- Lessons ---
router.post('/:courseId/lessons', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  try {
    const body = createLessonSchema.parse(req.body);
    const lesson = await lessonService.create(String(req.params.courseId), req.user!.userId, body);
    return res.status(201).json(lesson);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    if (e instanceof Error) return res.status(e.message === 'Forbidden' ? 403 : 404).json({ error: e.message });
    throw e;
  }
});

router.patch('/:courseId/lessons/:lessonId', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  try {
    const body = updateLessonSchema.partial().parse(req.body);
    const updateBody = { ...body, sectionId: body.sectionId ?? undefined };
    const lesson = await lessonService.update(String(req.params.lessonId), req.user!.userId, updateBody);
    if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
    return res.json(lesson);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    if (e instanceof Error) return res.status(e.message === 'Forbidden' ? 403 : 404).json({ error: e.message });
    throw e;
  }
});

router.get('/:courseId/lessons', async (req, res) => {
  const list = await lessonService.listByCourse(String(req.params.courseId));
  return res.json({ lessons: list });
});

router.get('/:courseId/lessons/:lessonId', async (req, res) => {
  const lessonId = String(req.params.lessonId);
  const courseId = String(req.params.courseId);
  const lesson = await lessonService.getById(lessonId);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });
  if (lesson.courseId !== courseId) return res.status(404).json({ error: 'Lesson not found' });
  return res.json(lesson);
});

export default router;
