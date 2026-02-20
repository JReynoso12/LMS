import db from '../db/index.js';
import { v4 as uuidv4 } from 'uuid';
import { lessonRepository } from '../repositories/lesson.repository.js';
import { courseRepository } from '../repositories/course.repository.js';

export type CaptionRow = { id: string; lesson_id: string; language: string; url: string | null; content: string | null };

export const captionService = {
  async addCaption(creatorId: string, lessonId: string, language: string, contentOrUrl: { url?: string; content?: string }) {
    const lesson = await lessonRepository.findById(lessonId);
    if (!lesson) throw new Error('Lesson not found');
    const course = await courseRepository.findById(lesson.course_id);
    if (!course || course.creator_id !== creatorId) throw new Error('Forbidden');
    const id = uuidv4();
    await db('lesson_captions').insert({
      id,
      lesson_id: lessonId,
      language: language.slice(0, 10),
      url: contentOrUrl.url ?? null,
      content: contentOrUrl.content ?? null,
    });
    return { id, lessonId, language, url: contentOrUrl.url, content: contentOrUrl.content ? '[set]' : null };
  },

  async getCaptions(lessonId: string) {
    const rows = await db('lesson_captions').where({ lesson_id: lessonId });
    return rows.map((r: CaptionRow) => ({ id: r.id, language: r.language, url: r.url, hasContent: !!r.content }));
  },

  async getCaptionContent(lessonId: string, language: string) {
    const row = await db('lesson_captions').where({ lesson_id: lessonId, language }).first();
    return row ? { url: row.url, content: row.content } : null;
  },
};
