import db from '../db/index.js';

export type SectionRow = {
  id: string;
  course_id: string;
  title: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export const sectionRepository = {
  async create(data: { id: string; course_id: string; title: string; sort_order?: number }): Promise<SectionRow> {
    const [row] = await db('sections')
      .insert({
        id: data.id,
        course_id: data.course_id,
        title: data.title,
        sort_order: data.sort_order ?? 0,
      })
      .returning('*');
    return row as SectionRow;
  },

  async findByCourse(courseId: string): Promise<SectionRow[]> {
    return db('sections').where({ course_id: courseId }).orderBy('sort_order');
  },

  async update(id: string, data: { title?: string; sort_order?: number }): Promise<SectionRow | undefined> {
    const [row] = await db('sections').where({ id }).update(data).returning('*');
    return row as SectionRow | undefined;
  },

  async delete(id: string): Promise<number> {
    return db('sections').where({ id }).delete();
  },
};
