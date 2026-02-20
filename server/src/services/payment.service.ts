import Stripe from 'stripe';
import { v4 as uuidv4 } from 'uuid';
import { env } from '../config/env.js';
import { courseRepository } from '../repositories/course.repository.js';
import { enrollmentRepository } from '../repositories/enrollment.repository.js';
import { paymentRepository } from '../repositories/payment.repository.js';

const COMMISSION_RATE = 0.2; // 20%

function getStripe(): Stripe | null {
  const key = env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key, { apiVersion: '2024-11-20.acacia' as Stripe.LatestApiVersion });
}

export const paymentService = {
  async createCheckout(userId: string, courseId: string, successUrl: string, cancelUrl: string) {
    const stripe = getStripe();
    if (!stripe) throw new Error('Payments not configured');
    const course = await courseRepository.findById(courseId);
    if (!course) throw new Error('Course not found');
    if (course.pricing_type !== 'one_time' || Number(course.price) <= 0) throw new Error('Course is not paid');
    const amountCents = Math.round(Number(course.price) * 100);
    const platformFee = Math.round(amountCents * COMMISSION_RATE);
    const creatorPayout = amountCents - platformFee;
    const paymentId = uuidv4();
    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_intent_data: {
        metadata: { paymentId, courseId, userId, creatorId: course.creator_id },
      },
      line_items: [{ price_data: { currency: course.currency.toLowerCase(), unit_amount: amountCents, product_data: { name: course.title } }, quantity: 1 }],
      success_url: successUrl,
      cancel_url: cancelUrl,
      client_reference_id: userId,
    });
    const paymentIntentId = typeof session.payment_intent === 'string' ? session.payment_intent : (session.payment_intent as { id?: string })?.id ?? null;
    await paymentRepository.create({
      id: paymentId,
      user_id: userId,
      course_id: courseId,
      creator_id: course.creator_id,
      amount: amountCents,
      currency: course.currency.toLowerCase(),
      platform_fee: platformFee,
      creator_payout: creatorPayout,
      status: 'pending',
      stripe_payment_intent_id: paymentIntentId,
    });
    return { sessionId: session.id, url: session.url };
  },

  async handleWebhook(rawBody: string | Buffer, signature: string) {
    const stripe = getStripe();
    if (!stripe || !env.STRIPE_WEBHOOK_SECRET) throw new Error('Stripe not configured');
    const event = stripe.webhooks.constructEvent(rawBody, signature, env.STRIPE_WEBHOOK_SECRET);
    if (event.type === 'payment_intent.succeeded') {
      const pi = event.data.object as Stripe.PaymentIntent;
      const meta = pi.metadata as { paymentId?: string; courseId?: string; userId?: string; creatorId?: string };
      const payment =
        (await paymentRepository.findByStripePaymentIntent(pi.id)) ??
        (meta.paymentId ? await paymentRepository.findById(meta.paymentId) : null);
      if (!payment) {
        if (meta.courseId && meta.userId && meta.creatorId) {
          const newId = meta.paymentId ?? uuidv4();
          await paymentRepository.create({
            id: newId,
            user_id: meta.userId,
            course_id: meta.courseId,
            creator_id: meta.creatorId,
            amount: pi.amount,
            currency: pi.currency ?? 'usd',
            platform_fee: Math.round(pi.amount * COMMISSION_RATE),
            creator_payout: Math.round(pi.amount * (1 - COMMISSION_RATE)),
            status: 'completed',
            stripe_payment_intent_id: pi.id,
          });
          const enrollId = uuidv4();
          await enrollmentRepository.create({
            id: enrollId,
            user_id: meta.userId,
            course_id: meta.courseId,
            status: 'active',
          });
        }
        return;
      }
      if (payment.status === 'completed') return;
      const enrollId = uuidv4();
      await enrollmentRepository.create({
        id: enrollId,
        user_id: payment.user_id,
        course_id: payment.course_id,
        status: 'active',
      });
      await paymentRepository.update(payment.id, { status: 'completed', enrollment_id: enrollId });
    }
  },

  async getEarnings(creatorId: string, from?: string, to?: string) {
    const rows = await paymentRepository.findByCreator(creatorId, from, to);
    const list = await rows;
    const totalRevenue = list.reduce((s, p) => s + p.amount, 0);
    const totalPayout = list.reduce((s, p) => s + p.creator_payout, 0);
    const totalFee = list.reduce((s, p) => s + p.platform_fee, 0);
    return {
      payments: list.map((p) => ({
        id: p.id,
        courseId: p.course_id,
        amount: p.amount,
        currency: p.currency,
        platformFee: p.platform_fee,
        creatorPayout: p.creator_payout,
        status: p.status,
        createdAt: p.created_at,
      })),
      summary: { totalRevenue, totalPayout, totalFee },
    };
  },
};
