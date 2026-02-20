import db from '../db/index.js';

export type LessonCompletionRow = {
  id: string;
  enrollment_id: string;
  lesson_id: string;
  completed_at: string;
};

export const lessonCompletionRepository = {
  async create(data: { id: string; enrollment_id: string; lesson_id: string }) {
    const [row] = await db('lesson_completions')
      .insert({
        id: data.id,
        enrollment_id: data.enrollment_id,
        lesson_id: data.lesson_id,
        completed_at: new Date().toISOString(),
      })
      .returning('*');
    return row as LessonCompletionRow;
  },

  async findByEnrollment(enrollmentId: string): Promise<LessonCompletionRow[]> {
    return db('lesson_completions').where({ enrollment_id: enrollmentId });
  },

  async findEnrollmentLesson(enrollmentId: string, lessonId: string): Promise<LessonCompletionRow | undefined> {
    return db('lesson_completions').where({ enrollment_id: enrollmentId, lesson_id: lessonId }).first();
  },
};
