'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuthStore } from '@/stores/auth';
import { apiPost } from '@/api/client';

const schema = z.object({ email: z.string().email(), password: z.string().min(1) });

export default function Login() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const [error, setError] = useState('');
  const { register, handleSubmit } = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
  });

  const onSubmit = async (data: z.infer<typeof schema>) => {
    setError('');
    try {
      const res = await apiPost<{
        user: { id: string; email: string; name: string; role: string };
        token: string;
      }>('/auth/login', data);
      setAuth(res.user, res.token);
      router.push('/dashboard');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Login failed');
    }
  };

  return (
    <div className="mx-auto max-w-sm">
      <div className="card border-white/10 bg-white/5">
        <h1 className="text-2xl font-bold text-white">Log in</h1>
        <p className="mt-1 text-sm text-white/70">Enter your credentials to continue.</p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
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
              placeholder="Password"
              className="input-field"
              autoComplete="current-password"
            />
          </div>
          {error && (
            <p className="text-sm text-red-400" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="btn-primary w-full">
            Log in
          </button>
        </form>
        <p className="mt-4 text-center text-sm text-white/70">
          <Link href="/register" className="font-medium text-violet-300 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
