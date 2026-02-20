import { Router } from 'express';
import { z } from 'zod';
import { authService } from '../services/auth.service.js';
import { authMiddleware, type AuthRequest } from '../middleware/auth.js';
import { userRepository } from '../repositories/user.repository.js';

const router = Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  role: z.enum(['student', 'creator']).optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

router.post('/register', async (req, res) => {
  try {
    const body = registerSchema.parse(req.body);
    const result = await authService.register(body);
    return res.status(201).json(result);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    if (e instanceof Error && e.message === 'Email already registered') return res.status(409).json({ error: e.message });
    throw e;
  }
});

router.post('/login', async (req, res) => {
  try {
    const body = loginSchema.parse(req.body);
    const result = await authService.login(body.email, body.password);
    return res.json(result);
  } catch (e) {
    if (e instanceof z.ZodError) return res.status(400).json({ error: 'Validation failed', details: e.flatten() });
    if (e instanceof Error && (e.message === 'Invalid email or password')) return res.status(401).json({ error: e.message });
    throw e;
  }
});

router.get('/me', authMiddleware, async (req: AuthRequest, res) => {
  const user = await userRepository.findById(req.user!.userId);
  if (!user) return res.status(404).json({ error: 'User not found' });
  return res.json(authService.toPublicUser(user));
});

export default router;
