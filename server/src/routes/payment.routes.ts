import { Router } from 'express';
import { authMiddleware, requireRole, type AuthRequest } from '../middleware/auth.js';
import { paymentService } from '../services/payment.service.js';

const router = Router();

router.post('/checkout', authMiddleware, async (req: AuthRequest, res) => {
  try {
    const { courseId, successUrl, cancelUrl } = req.body as { courseId: string; successUrl: string; cancelUrl: string };
    if (!courseId || !successUrl || !cancelUrl) return res.status(400).json({ error: 'courseId, successUrl, cancelUrl required' });
    const result = await paymentService.createCheckout(req.user!.userId, courseId, successUrl, cancelUrl);
    return res.json(result);
  } catch (e) {
    if (e instanceof Error) {
      if (e.message === 'Course not found') return res.status(404).json({ error: e.message });
      if (e.message === 'Payments not configured' || e.message === 'Course is not paid') return res.status(400).json({ error: e.message });
    }
    throw e;
  }
});

router.get('/earnings', authMiddleware, requireRole('creator', 'admin'), async (req: AuthRequest, res) => {
  const from = req.query.from as string | undefined;
  const to = req.query.to as string | undefined;
  const earnings = await paymentService.getEarnings(req.user!.userId, from, to);
  return res.json(earnings);
});

// Stripe webhook (mounted with express.raw in app.ts for /api/payments/webhook)

export default router;
