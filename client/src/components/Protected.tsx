'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';

type Props = { children: React.ReactNode; role?: 'creator' | 'admin' };

export default function Protected({ children, role }: Props) {
  const { user, token } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    if (!token || !user) {
      router.replace('/login');
      return;
    }
    if (role && user.role !== role && user.role !== 'admin') {
      router.replace('/');
    }
  }, [user, token, role, router]);

  if (!token || !user) return null;
  if (role && user.role !== role && user.role !== 'admin') return null;
  return <>{children}</>;
}
