import db from '../db/index.js';

export type PaymentRow = {
  id: string;
  user_id: string;
  course_id: string;
  creator_id: string;
  amount: number;
  currency: string;
  platform_fee: number;
  creator_payout: number;
  status: string;
  stripe_payment_intent_id: string | null;
  enrollment_id: string | null;
  payout_id: string | null;
  created_at: string;
  updated_at: string;
};

export const paymentRepository = {
  async create(data: {
    id: string;
    user_id: string;
    course_id: string;
    creator_id: string;
    amount: number;
    currency?: string;
    platform_fee?: number;
    creator_payout?: number;
    status?: string;
    stripe_payment_intent_id?: string | null;
    enrollment_id?: string | null;
  }) {
    const [row] = await db('payments')
      .insert({
        id: data.id,
        user_id: data.user_id,
        course_id: data.course_id,
        creator_id: data.creator_id,
        amount: data.amount,
        currency: data.currency ?? 'usd',
        platform_fee: data.platform_fee ?? 0,
        creator_payout: data.creator_payout ?? 0,
        status: data.status ?? 'pending',
        stripe_payment_intent_id: data.stripe_payment_intent_id ?? null,
        enrollment_id: data.enrollment_id ?? null,
      })
      .returning('*');
    return row as PaymentRow;
  },

  async findById(id: string): Promise<PaymentRow | undefined> {
    return db('payments').where({ id }).first();
  },

  async findByStripePaymentIntent(stripePaymentIntentId: string): Promise<PaymentRow | undefined> {
    return db('payments').where({ stripe_payment_intent_id: stripePaymentIntentId }).first();
  },

  async update(id: string, data: Partial<{ status: string; payout_id: string; enrollment_id: string }>) {
    const [row] = await db('payments').where({ id }).update(data).returning('*');
    return row as PaymentRow | undefined;
  },

  async findByCreator(creatorId: string, from?: string, to?: string) {
    let q = db('payments').where({ creator_id: creatorId }).orderBy('created_at', 'desc');
    if (from) q = q.where('created_at', '>=', from);
    if (to) q = q.where('created_at', '<=', to);
    return q;
  },
};
