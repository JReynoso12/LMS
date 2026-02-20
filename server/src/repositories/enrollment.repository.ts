import db from '../db/index.js';

export type EnrollmentRow = {
  id: string;
  user_id: string;
  course_id: string;
  status: string;
  completed_at: string | null;
  expires_at: string | null;
  created_at: string;
  updated_at: string;
};

export const enrollmentRepository = {
  async create(data: { id: string; user_id: string; course_id: string; status?: string; expires_at?: string | null }) {
    const [row] = await db('enrollments')
      .insert({
        id: data.id,
        user_id: data.user_id,
        course_id: data.course_id,
        status: data.status ?? 'active',
        expires_at: data.expires_at ?? null,
      })
      .returning('*');
    return row as EnrollmentRow;
  },

  async findById(id: string): Promise<EnrollmentRow | undefined> {
    return db('enrollments').where({ id }).first();
  },

  async findByUserAndCourse(userId: string, courseId: string): Promise<EnrollmentRow | undefined> {
    return db('enrollments').where({ user_id: userId, course_id: courseId }).first();
  },

  async findByUser(userId: string): Promise<EnrollmentRow[]> {
    return db('enrollments').where({ user_id: userId }).orderBy('created_at', 'desc');
  },

  async update(id: string, data: { status?: string; completed_at?: string | null; expires_at?: string | null }) {
    const [row] = await db('enrollments').where({ id }).update(data).returning('*');
    return row as EnrollmentRow | undefined;
  },
};
