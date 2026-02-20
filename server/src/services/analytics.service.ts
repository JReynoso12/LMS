import db from '../db/index.js';
import { courseRepository } from '../repositories/course.repository.js';

export const analyticsService = {
  async getCreatorAnalytics(creatorId: string, courseId?: string) {
    let courseIds = await db('courses').where({ creator_id: creatorId }).pluck('id');
    if (courseId) {
      const course = await courseRepository.findById(courseId);
      if (!course || course.creator_id !== creatorId) return null;
      courseIds = [courseId];
    }
    const enrollments = await db('enrollments').whereIn('course_id', courseIds);
    const completed = enrollments.filter((e) => e.completed_at);
    const payments = await db('payments').whereIn('course_id', courseIds).where({ status: 'completed' });
    const totalRevenue = payments.reduce((s, p) => s + p.creator_payout, 0);
    const completionRate = enrollments.length ? Math.round((completed.length / enrollments.length) * 100) : 0;
    const byCourse = await Promise.all(
      courseIds.map(async (cid) => {
        const course = await courseRepository.findById(cid);
        const enrolls = await db('enrollments').where({ course_id: cid });
        const completedCount = enrolls.filter((e) => e.completed_at).length;
        const revenue = (await db('payments').where({ course_id: cid, status: 'completed' }).sum('creator_payout as total').first())?.total ?? 0;
        return {
          courseId: cid,
          title: course?.title ?? '',
          enrollments: enrolls.length,
          completions: completedCount,
          completionRate: enrolls.length ? Math.round((completedCount / enrolls.length) * 100) : 0,
          revenueCents: revenue,
        };
      })
    );
    return {
      summary: {
        totalEnrollments: enrollments.length,
        totalCompletions: completed.length,
        completionRate,
        totalRevenueCents: totalRevenue,
      },
      byCourse,
    };
  },
};
