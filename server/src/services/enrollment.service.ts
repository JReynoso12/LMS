import { v4 as uuidv4 } from 'uuid';
import { courseRepository } from '../repositories/course.repository.js';
import { enrollmentRepository } from '../repositories/enrollment.repository.js';
import { lessonCompletionRepository } from '../repositories/lesson_completion.repository.js';
import { lessonRepository } from '../repositories/lesson.repository.js';
import { certificateRepository } from '../repositories/certificate.repository.js';
import { skillRepository } from '../repositories/skill.repository.js';

export const enrollmentService = {
  async enroll(userId: string, courseId: string) {
    const existing = await enrollmentRepository.findByUserAndCourse(userId, courseId);
    if (existing) return this.toPublic(existing);

    const course = await courseRepository.findById(courseId);
    if (!course) throw new Error('Course not found');
    if (course.status !== 'published') throw new Error('Course is not available for enrollment');
    if (course.pricing_type !== 'free') throw new Error('Paid courses require checkout');

    const id = uuidv4();
    const enrollment = await enrollmentRepository.create({ id, user_id: userId, course_id: courseId });
    return this.toPublic(enrollment);
  },

  async hasAccess(userId: string, courseId: string): Promise<boolean> {
    const enrollment = await enrollmentRepository.findByUserAndCourse(userId, courseId);
    if (!enrollment) return false;
    if (enrollment.status !== 'active') return false;
    if (enrollment.expires_at && new Date(enrollment.expires_at) < new Date()) return false;
    return true;
  },

  async getEnrollment(userId: string, courseId: string) {
    const enrollment = await enrollmentRepository.findByUserAndCourse(userId, courseId);
    if (!enrollment) return null;
    return this.toPublic(enrollment);
  },

  async listMyEnrollments(userId: string) {
    const enrollments = await enrollmentRepository.findByUser(userId);
    const withCourses = await Promise.all(
      enrollments.map(async (e) => {
        const course = await courseRepository.findById(e.course_id);
        const completions = await lessonCompletionRepository.findByEnrollment(e.id);
        const lessons = await lessonRepository.findByCourse(e.course_id);
        const progress = lessons.length ? Math.round((completions.length / lessons.length) * 100) : 0;
        return {
          ...this.toPublic(e),
          course: course ? { id: course.id, title: course.title, thumbnailUrl: course.thumbnail_url } : null,
          progress,
          totalLessons: lessons.length,
          completedLessons: completions.length,
        };
      })
    );
    return withCourses;
  },

  async completeLesson(userId: string, courseId: string, lessonId: string) {
    const enrollment = await enrollmentRepository.findByUserAndCourse(userId, courseId);
    if (!enrollment) throw new Error('Not enrolled');
    const lesson = await lessonRepository.findById(lessonId);
    if (!lesson || lesson.course_id !== courseId) throw new Error('Lesson not found');
    const existing = await lessonCompletionRepository.findEnrollmentLesson(enrollment.id, lessonId);
    if (existing) return { completed: true };

    const id = uuidv4();
    await lessonCompletionRepository.create({ id, enrollment_id: enrollment.id, lesson_id: lessonId });

    const completions = await lessonCompletionRepository.findByEnrollment(enrollment.id);
    const lessons = await lessonRepository.findByCourse(courseId);
    const allDone = lessons.length > 0 && completions.length >= lessons.length;
    if (allDone) {
      await enrollmentRepository.update(enrollment.id, { completed_at: new Date().toISOString() });
      let cert = await certificateRepository.findByUserAndCourse(userId, courseId);
      if (!cert) {
        const certId = uuidv4();
        await certificateRepository.create({
          id: certId,
          user_id: userId,
          course_id: courseId,
          metadata: {},
        });
        cert = await certificateRepository.findById(certId) ?? undefined;
      }
      if (cert) {
        const courseSkills = await skillRepository.getCourseSkills(courseId);
        for (const skill of courseSkills) {
          await skillRepository.grantBadge({
            id: uuidv4(),
            user_id: userId,
            skill_id: skill.id,
            course_id: courseId,
            certificate_id: cert.id,
          });
        }
      }
    }
    return { completed: true, courseCompleted: allDone };
  },

  toPublic(row: { id: string; user_id: string; course_id: string; status: string; completed_at: string | null; expires_at: string | null; created_at: string }) {
    return {
      id: row.id,
      userId: row.user_id,
      courseId: row.course_id,
      status: row.status,
      completedAt: row.completed_at,
      expiresAt: row.expires_at,
      createdAt: row.created_at,
    };
  },
};
