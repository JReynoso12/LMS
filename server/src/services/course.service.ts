import { v4 as uuidv4 } from 'uuid';
import { courseRepository } from '../repositories/course.repository.js';
import { lessonRepository } from '../repositories/lesson.repository.js';
import { sectionRepository } from '../repositories/section.repository.js';

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export const courseService = {
  async create(creatorId: string, params: { title: string; description?: string; pricingType?: string; price?: number; currency?: string }) {
    const slug = slugify(params.title);
    const existing = await courseRepository.findByCreatorAndSlug(creatorId, slug);
    if (existing) throw new Error('Course with this title already exists');
    const id = uuidv4();
    const course = await courseRepository.create({
      id,
      creator_id: creatorId,
      title: params.title,
      slug,
      description: params.description ?? null,
      pricing_type: params.pricingType ?? 'free',
      price: params.price ?? 0,
      currency: params.currency ?? 'USD',
      status: 'draft',
    });
    return this.toPublic(course);
  },

  async update(courseId: string, creatorId: string, params: Partial<{
    title: string; description: string; thumbnailUrl: string; pricingType: string; price: number; currency: string;
    subscriptionInterval: string; status: string;
  }>) {
    const course = await courseRepository.findById(courseId);
    if (!course) throw new Error('Course not found');
    if (course.creator_id !== creatorId) throw new Error('Forbidden');
    const updates: Record<string, unknown> = {};
    if (params.title != null) updates.title = params.title;
    if (params.description != null) updates.description = params.description;
    if (params.thumbnailUrl != null) updates.thumbnail_url = params.thumbnailUrl;
    if (params.pricingType != null) updates.pricing_type = params.pricingType;
    if (params.price != null) updates.price = params.price;
    if (params.currency != null) updates.currency = params.currency;
    if (params.subscriptionInterval != null) updates.subscription_interval = params.subscriptionInterval;
    if (params.status != null) {
      updates.status = params.status;
      if (params.status === 'published') updates.published_at = new Date().toISOString();
    }
    const updated = await courseRepository.update(courseId, updates);
    return updated ? this.toPublic(updated) : null;
  },

  async getById(courseId: string, options?: { includeLessons?: boolean }) {
    const course = await courseRepository.findById(courseId);
    if (!course) return null;
    const out: Record<string, unknown> = this.toPublic(course);
    if (options?.includeLessons) {
      const lessons = await lessonRepository.findByCourse(courseId);
      (out as Record<string, unknown>).lessons = lessons.map((l) => ({
        id: l.id,
        title: l.title,
        slug: l.slug,
        type: l.type,
        durationMinutes: l.duration_minutes,
        sortOrder: l.sort_order,
        sectionId: l.section_id,
      }));
    }
    return out;
  },

  async listByCreator(creatorId: string) {
    const courses = await courseRepository.findByCreator(creatorId);
    return courses.map(this.toPublic);
  },

  async listPublished(limit: number, offset: number) {
    const courses = await courseRepository.listPublished(limit, offset);
    return courses.map(this.toPublic);
  },

  toPublic(row: { id: string; creator_id: string; title: string; slug: string; description: string | null; thumbnail_url: string | null; pricing_type: string; price: string | number; currency: string; subscription_interval: string | null; status: string; published_at: string | null; created_at: string; updated_at: string }) {
    return {
      id: row.id,
      creatorId: row.creator_id,
      title: row.title,
      slug: row.slug,
      description: row.description,
      thumbnailUrl: row.thumbnail_url,
      pricingType: row.pricing_type,
      price: Number(row.price),
      currency: row.currency,
      subscriptionInterval: row.subscription_interval,
      status: row.status,
      publishedAt: row.published_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },
};
