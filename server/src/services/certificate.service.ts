import { certificateRepository } from '../repositories/certificate.repository.js';
import { userRepository } from '../repositories/user.repository.js';
import { courseRepository } from '../repositories/course.repository.js';

export const certificateService = {
  async getById(certificateId: string) {
    const cert = await certificateRepository.findById(certificateId);
    if (!cert) return null;
    const user = await userRepository.findById(cert.user_id);
    const course = await courseRepository.findById(cert.course_id);
    return {
      id: cert.id,
      userName: user?.name ?? 'Unknown',
      courseTitle: course?.title ?? 'Unknown',
      issuedAt: cert.issued_at,
      metadata: cert.metadata ? JSON.parse(cert.metadata as string) : {},
      valid: true,
    };
  },

  async listByUser(userId: string) {
    const certs = await certificateRepository.findByUser(userId);
    const withDetails = await Promise.all(
      certs.map(async (c) => {
        const course = await courseRepository.findById(c.course_id);
        return {
          id: c.id,
          courseId: c.course_id,
          courseTitle: course?.title ?? null,
          issuedAt: c.issued_at,
          metadata: c.metadata ? JSON.parse(c.metadata as string) : {},
        };
      })
    );
    return withDetails;
  },
};
