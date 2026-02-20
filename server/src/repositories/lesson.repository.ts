import db from '../db/index.js';

export type LessonRow = {
  id: string;
  course_id: string;
  section_id: string | null;
  title: string;
  slug: string;
  type: string;
  content_url: string | null;
  body: string | null;
  duration_minutes: number;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type LessonInsert = {
  id: string;
  course_id: string;
  section_id?: string | null;
  title: string;
  slug: string;
  type: string;
  content_url?: string | null;
  body?: string | null;
  duration_minutes?: number;
  sort_order?: number;
};

export const lessonRepository = {
  async create(data: LessonInsert): Promise<LessonRow> {
    const [row] = await db('lessons')
      .insert({
        id: data.id,
        course_id: data.course_id,
        section_id: data.section_id ?? null,
        title: data.title,
        slug: data.slug,
        type: data.type,
        content_url: data.content_url ?? null,
        body: data.body ?? null,
        duration_minutes: data.duration_minutes ?? 0,
        sort_order: data.sort_order ?? 0,
      })
      .returning('*');
    return row as LessonRow;
  },

  async findById(id: string): Promise<LessonRow | undefined> {
    return db('lessons').where({ id }).first();
  },

  async findByCourse(courseId: string): Promise<LessonRow[]> {
    return db('lessons').where({ course_id: courseId }).orderBy('sort_order');
  },

  async findByCourseAndSlug(courseId: string, slug: string): Promise<LessonRow | undefined> {
    return db('lessons').where({ course_id: courseId, slug }).first();
  },

  async update(id: string, data: Partial<Omit<LessonInsert, 'id' | 'course_id'>>): Promise<LessonRow | undefined> {
    const [row] = await db('lessons').where({ id }).update(data).returning('*');
    return row as LessonRow | undefined;
  },

  async delete(id: string): Promise<number> {
    return db('lessons').where({ id }).delete();
  },
};
