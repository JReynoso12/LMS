import { v4 as uuidv4 } from 'uuid';
import { courseRepository } from '../repositories/course.repository.js';
import { lessonRepository } from '../repositories/lesson.repository.js';

function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

export const lessonService = {
  async create(courseId: string, creatorId: string, params: {
    title: string; type: string; contentUrl?: string; body?: string; durationMinutes?: number; sectionId?: string;
  }) {
    const course = await courseRepository.findById(courseId);
    if (!course) throw new Error('Course not found');
    if (course.creator_id !== creatorId) throw new Error('Forbidden');
    const slug = slugify(params.title);
    const existing = await lessonRepository.findByCourseAndSlug(courseId, slug);
    if (existing) throw new Error('Lesson with this title already exists in this course');
    const lessons = await lessonRepository.findByCourse(courseId);
    const sortOrder = lessons.length;
    const id = uuidv4();
    const lesson = await lessonRepository.create({
      id,
      course_id: courseId,
      section_id: params.sectionId ?? null,
      title: params.title,
      slug,
      type: params.type,
      content_url: params.contentUrl ?? null,
      body: params.body ?? null,
      duration_minutes: params.durationMinutes ?? 0,
      sort_order: sortOrder,
    });
    return this.toPublic(lesson);
  },

  async update(lessonId: string, creatorId: string, params: Partial<{
    title: string; type: string; contentUrl: string; body: string; durationMinutes: number; sectionId: string; sortOrder: number;
  }>) {
    const lesson = await lessonRepository.findById(lessonId);
    if (!lesson) throw new Error('Lesson not found');
    const course = await courseRepository.findById(lesson.course_id);
    if (!course || course.creator_id !== creatorId) throw new Error('Forbidden');
    const updated = await lessonRepository.update(lessonId, {
      title: params.title,
      type: params.type,
      content_url: params.contentUrl,
      body: params.body,
      duration_minutes: params.durationMinutes,
      section_id: params.sectionId,
      sort_order: params.sortOrder,
    });
    return updated ? this.toPublic(updated) : null;
  },

  async getById(lessonId: string) {
    const lesson = await lessonRepository.findById(lessonId);
    return lesson ? this.toPublic(lesson) : null;
  },

  async listByCourse(courseId: string) {
    const lessons = await lessonRepository.findByCourse(courseId);
    return lessons.map(this.toPublic);
  },

  toPublic(row: { id: string; course_id: string; section_id: string | null; title: string; slug: string; type: string; content_url: string | null; body: string | null; duration_minutes: number; sort_order: number; created_at: string; updated_at: string }) {
    return {
      id: row.id,
      courseId: row.course_id,
      sectionId: row.section_id,
      title: row.title,
      slug: row.slug,
      type: row.type,
      contentUrl: row.content_url,
      body: row.body,
      durationMinutes: row.duration_minutes,
      sortOrder: row.sort_order,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  },
};
