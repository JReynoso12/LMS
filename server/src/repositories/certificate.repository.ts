import db from '../db/index.js';

export type CertificateRow = {
  id: string;
  user_id: string;
  course_id: string;
  issued_at: string;
  metadata: string | null;
  created_at: string;
  updated_at: string;
};

export const certificateRepository = {
  async create(data: { id: string; user_id: string; course_id: string; metadata?: Record<string, unknown> }) {
    const [row] = await db('certificates')
      .insert({
        id: data.id,
        user_id: data.user_id,
        course_id: data.course_id,
        issued_at: new Date().toISOString(),
        metadata: data.metadata ? JSON.stringify(data.metadata) : null,
      })
      .returning('*');
    return row as CertificateRow;
  },

  async findById(id: string): Promise<CertificateRow | undefined> {
    return db('certificates').where({ id }).first();
  },

  async findByUser(userId: string): Promise<CertificateRow[]> {
    return db('certificates').where({ user_id: userId }).orderBy('issued_at', 'desc');
  },

  async findByUserAndCourse(userId: string, courseId: string): Promise<CertificateRow | undefined> {
    return db('certificates').where({ user_id: userId, course_id: courseId }).first();
  },
};
