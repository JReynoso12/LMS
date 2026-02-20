import db from '../db/index.js';

export const skillRepository = {
  async create(data: { id: string; name: string; slug: string; description?: string }) {
    await db('skills').insert({
      id: data.id,
      name: data.name,
      slug: data.slug,
      description: data.description ?? null,
    });
  },

  async findBySlug(slug: string) {
    return db('skills').where({ slug }).first();
  },

  async list() {
    return db('skills').orderBy('name');
  },

  async addToCourse(courseId: string, skillId: string) {
    await db('course_skills').insert({ course_id: courseId, skill_id: skillId });
  },

  async removeFromCourse(courseId: string, skillId: string) {
    await db('course_skills').where({ course_id: courseId, skill_id: skillId }).delete();
  },

  async getCourseSkills(courseId: string) {
    return db('course_skills').where({ course_id: courseId }).join('skills', 'skills.id', 'course_skills.skill_id').select('skills.*');
  },

  async grantBadge(data: { id: string; user_id: string; skill_id: string; course_id: string; certificate_id?: string }) {
    await db('user_skill_badges').insert({
      id: data.id,
      user_id: data.user_id,
      skill_id: data.skill_id,
      course_id: data.course_id,
      certificate_id: data.certificate_id ?? null,
      earned_at: new Date().toISOString(),
    });
  },

  async getUserBadges(userId: string) {
    return db('user_skill_badges').where({ user_id: userId }).join('skills', 'skills.id', 'user_skill_badges.skill_id').select('user_skill_badges.*', 'skills.name as skill_name', 'skills.slug as skill_slug');
  },
};
