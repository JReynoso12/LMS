import db from '../db/index.js';

export type CourseRow = {
  id: string;
  creator_id: string;
  title: string;
  slug: string;
  description: string | null;
  thumbnail_url: string | null;
  pricing_type: string;
  price: string;
  currency: string;
  subscription_interval: string | null;
  status: string;
  published_at: string | null;
  created_at: string;
  updated_at: string;
};

export type CourseInsert = {
  id: string;
  creator_id: string;
  title: string;
  slug: string;
  description?: string | null;
  thumbnail_url?: string | null;
  pricing_type?: string;
  price?: number;
  currency?: string;
  subscription_interval?: string | null;
  status?: string;
  published_at?: string | null;
};

export const courseRepository = {
  async create(data: CourseInsert): Promise<CourseRow> {
    const [row] = await db('courses')
      .insert({
        id: data.id,
        creator_id: data.creator_id,
        title: data.title,
        slug: data.slug,
        description: data.description ?? null,
        thumbnail_url: data.thumbnail_url ?? null,
        pricing_type: data.pricing_type ?? 'free',
        price: data.price ?? 0,
        currency: data.currency ?? 'USD',
        subscription_interval: data.subscription_interval ?? null,
        status: data.status ?? 'draft',
        published_at: data.published_at ?? null,
      })
      .returning('*');
    return row as CourseRow;
  },

  async findById(id: string): Promise<CourseRow | undefined> {
    return db('courses').where({ id }).first();
  },

  async findByCreator(creatorId: string): Promise<CourseRow[]> {
    return db('courses').where({ creator_id: creatorId }).orderBy('updated_at', 'desc');
  },

  async findByCreatorAndSlug(creatorId: string, slug: string): Promise<CourseRow | undefined> {
    return db('courses').where({ creator_id: creatorId, slug }).first();
  },

  async listPublished(limit = 50, offset = 0): Promise<CourseRow[]> {
    return db('courses').where({ status: 'published' }).orderBy('published_at', 'desc').limit(limit).offset(offset);
  },

  async update(id: string, data: Partial<Omit<CourseInsert, 'id' | 'creator_id'>>): Promise<CourseRow | undefined> {
    const [row] = await db('courses').where({ id }).update(data).returning('*');
    return row as CourseRow | undefined;
  },

  async delete(id: string): Promise<number> {
    return db('courses').where({ id }).delete();
  },
};
