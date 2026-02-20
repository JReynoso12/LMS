'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth';
import { apiPost } from '@/api/client';

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  name: z.string().min(1),
  role: z.enum(['student', 'creator']).optional(),
});

export default function Register() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState('');
  const { register, handleSubmit } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: { role: 'student' },
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setError('');
    try {
      const res = await apiPost<{
        user: { id: string; email: string; name: string; role: string };
        token: string;
      }>('/auth/register', data);
      setAuth(res.user, res.token);
      router.push('/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Registration failed');
    }
  };

  return (
    <div className="mx-auto max-w-sm">
      <div className="card border-white/10 bg-white/5">
        <h1 className="text-2xl font-bold text-white">Sign up</h1>
        <p className="mt-1 text-sm text-white/70">Create your account to start learning.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="name" className="sr-only">
              Name
            </label>
            <input
              id="name"
              {...register('name')}
              placeholder="Name"
              className="input-field"
              autoComplete="name"
            />
          </div>
          <div>
            <label htmlFor="email" className="sr-only">
              Email
            </label>
            <input
              id="email"
              {...register('email')}
              type="email"
              placeholder="Email"
              className="input-field"
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="password" className="sr-only">
              Password
            </label>
            <input
              id="password"
              {...register('password')}
              type="password"
              placeholder="Password (min 8 characters)"
              className="input-field"
              autoComplete="new-password"
            />
          </div>
          <div>
            <label htmlFor="role" className="sr-only">
              Role
            </label>
            <select id="role" {...register('role')} className="input-field [&_option]:bg-[#1e1b4b] [&_option]:text-white">
              <option value="student">Student</option>
              <option value="creator">Creator</option>
            </select>
          </div>
          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary w-full">
            Sign up
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-white/70">
          <Link href="/login" className="font-medium text-violet-300 hover:underline">
            Already have an account? Log in
          </Link>
        </p>
      </div>
    </div>
  );
}
