'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/api/client';
import Protected from '@/components/Protected';

type Enrollment = {
  id: string;
  courseId: string;
  progress: number;
  course: { id: string; title: string } | null;
};

export default function Dashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['my-enrollments'],
    queryFn: () => apiGet<{ enrollments: Enrollment[] }>('/me/enrollments'),
  });
  const { data: certs } = useQuery({
    queryKey: ['my-certificates'],
    queryFn: () =>
      apiGet<{ certificates: { id: string; courseTitle: string; issuedAt: string }[] }>(
        '/certificates'
      ),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  const enrollments = data?.enrollments ?? [];
  const certificates = certs?.certificates ?? [];

  return (
    <Protected>
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">My Learning</h1>
        <p className="mt-1 text-white/70">Your enrolled courses and certificates.</p>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-white">Enrolled courses</h2>
          {enrollments.length === 0 ? (
            <div className="card mt-3 border-white/10 bg-white/5">
              <p className="text-white/70">
                No enrollments yet.{' '}
                <Link href="/" className="font-medium text-violet-300 hover:underline">
                  Browse courses
                </Link>
              </p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {enrollments.map((e) => (
                <li key={e.id}>
                  <Link
                    href={`/courses/${e.courseId}`}
                    className="card flex items-center justify-between py-4 transition hover:border-violet-500/50"
                  >
                    <span className="font-medium text-white hover:text-violet-300">
                      {e.course?.title ?? e.courseId}
                    </span>
                    <span className="rounded-full bg-violet-500/20 px-3 py-1 text-sm font-medium text-violet-200">
                      {e.progress}%
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-white">Certificates</h2>
          {certificates.length === 0 ? (
            <div className="card mt-3 border-white/10 bg-white/5">
              <p className="text-white/70">No certificates yet.</p>
            </div>
          ) : (
            <ul className="mt-3 space-y-2">
              {certificates.map((c) => (
                <li key={c.id}>
                  <Link
                    href={`/verify/${c.id}`}
                    className="card flex items-center justify-between py-4 transition hover:border-violet-500/50"
                  >
                    <span className="font-medium text-white hover:text-violet-300">
                      {c.courseTitle}
                    </span>
                    <span className="text-sm text-white/60">
                      {new Date(c.issuedAt).toLocaleDateString()}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </Protected>
  );
}
