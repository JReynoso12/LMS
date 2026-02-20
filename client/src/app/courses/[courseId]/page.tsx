'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/stores/auth';
import { apiGet, apiPost } from '@/api/client';

type Course = {
  id: string;
  title: string;
  description?: string;
  pricingType: string;
  price: number;
  status: string;
  lessons?: { id: string; title: string; slug: string }[];
};

export default function CourseDetail() {
  const params = useParams<{ courseId: string }>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, token } = useAuthStore();
  const id = params?.courseId ? (typeof params.courseId === 'string' ? params.courseId : params.courseId[0]) : '';

  const { data: course, isLoading } = useQuery({
    queryKey: ['course', id],
    queryFn: () => apiGet<Course>('/courses/' + id),
    enabled: !!id,
  });

  const { data: enrollment } = useQuery({
    queryKey: ['enrollment', id],
    queryFn: async () => {
      try {
        return await apiGet<{ id: string }>('/me/courses/' + id + '/enrollment');
      } catch {
        return null;
      }
    },
    enabled: !!id && !!token,
  });

  const enroll = useMutation({
    mutationFn: () => apiPost('/courses/' + id + '/enroll', {}),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['enrollment', id] });
      router.push('/dashboard');
    },
  });

  if (isLoading || !course) {
    return (
      <div className="flex items-center justify-center py-16">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
      </div>
    );
  }

  const canEnroll = user && !enrollment && course.pricingType === 'free';

  return (
    <div className="max-w-3xl">
      <h1 className="text-3xl font-bold tracking-tight text-white">{course.title}</h1>
      <p className="mt-2 text-white/80">{course.description}</p>
      <p className="mt-3 text-lg font-semibold text-white">
        {course.pricingType === 'free' ? 'Free' : '$' + course.price}
      </p>

      {course.lessons && course.lessons.length > 0 && (
        <div className="mt-6">
          <h2 className="text-lg font-semibold text-white">Lessons</h2>
          <ul className="mt-2 space-y-2">
            {course.lessons.map((l) => (
              <li key={l.id} className="flex items-center gap-2 text-white/80">
                <span className="h-2 w-2 rounded-full bg-violet-500" />
                {l.title}
              </li>
            ))}
          </ul>
        </div>
      )}

      {enrollment && (
        <div className="mt-6 rounded-2xl border border-violet-500/30 bg-violet-500/10 p-4">
          <p className="font-medium text-violet-200">
            You are enrolled.{' '}
            <button
              type="button"
              onClick={() => router.push('/dashboard')}
              className="underline hover:no-underline"
            >
              Go to learning
            </button>
          </p>
        </div>
      )}

      {canEnroll && (
        <button
          type="button"
          onClick={() => enroll.mutate()}
          className="btn-primary mt-6"
          disabled={enroll.isPending}
        >
          {enroll.isPending ? 'Enrolling…' : 'Enroll for free'}
        </button>
      )}

      {course.pricingType !== 'free' && !enrollment && user && (
        <p className="mt-6 text-sm text-white/60">
          Paid course: use API POST /payments/checkout for checkout.
        </p>
      )}
    </div>
  );
}
