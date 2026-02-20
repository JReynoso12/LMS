import { enrollmentService } from './enrollment.service.js';
import { lessonRepository } from '../repositories/lesson.repository.js';
import { courseRepository } from '../repositories/course.repository.js';

// For MVP we return the content URL if user has access; in production this would generate a signed S3/CloudFront URL.
export const contentAccessService = {
  async getLessonContentUrl(userId: string, lessonId: string): Promise<{ url: string | null; error?: string }> {
    const lesson = await lessonRepository.findById(lessonId);
    if (!lesson) return { url: null, error: 'Lesson not found' };
    const hasAccess = await enrollmentService.hasAccess(userId, lesson.course_id);
    if (!hasAccess) return { url: null, error: 'Access denied. Enroll in the course first.' };
    if (lesson.type === 'embed') return { url: lesson.content_url };
    // For video/PDF: in production, generate signed URL here (S3 getObject, CloudFront signed, or Mux token).
    return { url: lesson.content_url };
  },

  async getCourseForEnrollmentCheck(courseId: string) {
    return courseRepository.findById(courseId);
  },
};
