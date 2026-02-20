import { Router } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js';
import { skillRepository } from '../repositories/skill.repository.js';
import { courseRepository } from '../repositories/course.repository.js';

const router = Router();

router.get('/', async (_req, res) => {
  const skills = await skillRepository.list();
  return res.json({ skills });
});

router.post('/', authMiddleware, requireRole('admin'), async (req: AuthRequest, res) => {
  const { name, slug, description } = req.body as { name: string; slug: string; description?: string };
  if (!name || !slug) return res.status(400).json({ error: 'name and slug required' });
  const existing = await skillRepository.findBySlug(slug);
  if (existing) return res.status(409).json({ error: 'Skill slug exists' });
  const id = uuidv4();
  await skillRepository.create({ id, name, slug, description });
  return res.status(201).json({ id, name, slug, description });
});

router.get('/me/badges', authMiddleware, async (req: AuthRequest, res) => {
  const badges = await skillRepository.getUserBadges(req.user!.userId);
  return res.json({ badges: badges.map((b) => ({ id: b.id, skillName: b.skill_name, skillSlug: b.skill_slug, courseId: b.course_id, earnedAt: b.earned_at })) });
});

router.post('/courses/:courseId/skills', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  const courseId = String(req.params.courseId);
  const course = await courseRepository.findById(courseId);
  if (!course || course.creator_id !== req.user!.userId) return res.status(403).json({ error: 'Forbidden' });
  const { skillId } = req.body as { skillId: string };
  if (!skillId) return res.status(400).json({ error: 'skillId required' });
  await skillRepository.addToCourse(courseId, skillId);
  return res.status(204).send();
});

router.delete('/courses/:courseId/skills/:skillId', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  const courseId = String(req.params.courseId);
  const skillId = String(req.params.skillId);
  const course = await courseRepository.findById(courseId);
  if (!course || course.creator_id !== req.user!.userId) return res.status(403).json({ error: 'Forbidden' });
  await skillRepository.removeFromCourse(courseId, skillId);
  return res.status(204).send();
});

router.get('/courses/:courseId/skills', async (req, res) => {
  const skills = await skillRepository.getCourseSkills(String(req.params.courseId));
  return res.json({ skills });
});

export default router;
