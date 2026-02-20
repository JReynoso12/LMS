'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiGet, apiPatch, apiPost } from '@/api/client';
import Protected from '@/components/Protected';

type Course = { id: string; title: string; status: string };

export default function CreatorDashboard() {
  const queryClient = useQueryClient();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [createError, setCreateError] = useState('');

  const { data: courses } = useQuery({
    queryKey: ['creator-courses'],
    queryFn: () => apiGet<{ courses: Course[] }>('/courses/creator/mine'),
  });
  const { data: analytics } = useQuery({
    queryKey: ['creator-analytics'],
    queryFn: () =>
      apiGet<{
        summary: {
          totalEnrollments: number;
          totalCompletions: number;
          completionRate: number;
          totalRevenueCents: number;
        };
      }>('/analytics/creator'),
  });
  const { data: earnings } = useQuery({
    queryKey: ['creator-earnings'],
    queryFn: () => apiGet<{ summary: { totalPayout: number } }>('/payments/earnings'),
  });

  const list = courses?.courses ?? [];
  const summary = analytics?.summary;
  const payout = earnings?.summary?.totalPayout ?? 0;

  const publishCourse = useMutation({
    mutationFn: (courseId: string) =>
      apiPatch<Course>('/courses/' + courseId, { status: 'published' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['creator-courses'] });
    },
  });

  const createCourse = useMutation({
    mutationFn: (body: { title: string; description?: string }) =>
      apiPost<Course>('/courses', body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['creator-courses'] });
      setNewTitle('');
      setNewDescription('');
      setCreateError('');
      setShowCreateForm(false);
    },
    onError: (e: Error) => {
      setCreateError(e.message || 'Failed to create course');
    },
  });

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    const title = newTitle.trim();
    if (!title) {
      setCreateError('Title is required');
      return;
    }
    createCourse.mutate({ title, description: newDescription.trim() || undefined });
  };

  const isDraft = (status: string) => (status ?? '').toLowerCase() === 'draft';

  return (
    <Protected role="creator">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-white">Creator Dashboard</h1>
        <p className="mt-1 text-white/70">Overview of your courses and performance.</p>

        <div className="mt-8 grid gap-4 sm:grid-cols-3">
          <div className="card border-white/10 bg-white/5">
            <p className="text-sm font-medium text-white/60">Enrollments</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {summary?.totalEnrollments ?? 0}
            </p>
          </div>
          <div className="card border-white/10 bg-white/5">
            <p className="text-sm font-medium text-white/60">Completion rate</p>
            <p className="mt-1 text-2xl font-bold text-white">
              {summary?.completionRate ?? 0}%
            </p>
          </div>
          <div className="card border-white/10 bg-white/5">
            <p className="text-sm font-medium text-white/60">Earnings</p>
            <p className="mt-1 text-2xl font-bold text-white">
              ${(payout / 100).toFixed(2)}
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-lg font-semibold text-white">My courses</h2>
          <button
            type="button"
            onClick={() => setShowCreateForm((v) => !v)}
            className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition hover:from-violet-500 hover:to-indigo-500"
          >
            {showCreateForm ? 'Cancel' : 'Create course'}
          </button>
        </div>

        {showCreateForm && (
          <form
            onSubmit={handleCreateSubmit}
            className="card mt-3 border-violet-500/30 bg-white/5 p-4"
          >
            <h3 className="text-sm font-semibold text-white">New course</h3>
            <div className="mt-3 space-y-3">
              <div>
                <label htmlFor="course-title" className="mb-1 block text-sm text-white/80">
                  Title (required)
                </label>
                <input
                  id="course-title"
                  type="text"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="e.g. Introduction to Python"
                  className="input-field"
                  autoFocus
                />
              </div>
              <div>
                <label htmlFor="course-desc" className="mb-1 block text-sm text-white/80">
                  Description (optional)
                </label>
                <textarea
                  id="course-desc"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Brief description of the course"
                  rows={2}
                  className="input-field resize-none"
                />
              </div>
              {createError && (
                <p className="text-sm text-red-400" role="alert">
                  {createError}
                </p>
              )}
              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={createCourse.isPending}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50"
                >
                  {createCourse.isPending ? 'Creating…' : 'Create course'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-sm font-medium text-white/90 hover:bg-white/10"
                >
                  Cancel
                </button>
              </div>
            </div>
          </form>
        )}

        {list.length === 0 && !showCreateForm ? (
          <div className="card mt-3 border-white/10 bg-white/5">
            <p className="text-white/70">No courses yet. Click &quot;Create course&quot; to add your first course.</p>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {list.map((c) => (
              <li
                key={c.id}
                className="card flex flex-wrap items-center justify-between gap-3 border-white/10 bg-white/5 py-4 sm:flex-nowrap"
              >
                <span className="font-medium text-white">{c.title}</span>
                <div className="flex flex-wrap items-center gap-3">
                  <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-medium capitalize text-white/90">
                    {c.status}
                  </span>
                  {isDraft(c.status) && (
                    <button
                      type="button"
                      onClick={() => publishCourse.mutate(c.id)}
                      disabled={publishCourse.isPending}
                      className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50"
                    >
                      {publishCourse.isPending ? 'Publishing…' : 'Publish course'}
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Protected>
  );
}
