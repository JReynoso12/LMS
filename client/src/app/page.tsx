'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { apiGet } from '@/api/client';

type Course = {
  id: string;
  title: string;
  description?: string;
  thumbnailUrl?: string;
  pricingType: string;
  price: number;
  status: string;
};

const CATEGORIES = ['Design', 'Development', 'Business', 'Data Science', 'Marketing'];
const PARTNERS = ['HubSpot', 'Loom', 'GitLab', 'LiveChat', 'Monday.com'];

export default function Home() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('Design');

  const { data, isLoading } = useQuery({
    queryKey: ['courses'],
    queryFn: () => apiGet<{ courses: Course[] }>('/courses'),
  });

  const courses = data?.courses ?? [];

  return (
    <div className="space-y-20 pb-16">
      {/* Hero */}
      <section className="relative flex min-h-[480px] flex-col items-center justify-center gap-8 pt-4 lg:flex-row lg:justify-between lg:gap-12">
        <div className="max-w-xl flex-1 text-center lg:text-left">
          <h1 className="text-4xl font-bold leading-tight text-white md:text-5xl">
            Best courses are waiting to enrich your skill.
          </h1>
          <div className="mt-2 flex justify-center gap-1 lg:justify-start">
            {[1, 2, 3].map((i) => (
              <span key={i} className="text-violet-400">+</span>
            ))}
          </div>
          <p className="mt-4 text-lg text-white/80">
            Provides you with the latest online learning system and material that help your knowledge growing.
          </p>
          <div className="mt-8 flex w-full max-w-md flex-col gap-3 sm:flex-row sm:items-stretch">
            <div className="relative flex-1 rounded-2xl border border-white/20 bg-white/5 backdrop-blur-sm">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/50">
                <SearchIcon />
              </span>
              <input
                type="text"
                placeholder="Want to learn?"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full rounded-2xl border-0 bg-transparent py-3 pl-11 pr-4 text-white placeholder-white/50 focus:ring-2 focus:ring-violet-500"
              />
            </div>
            <Link
              href={search ? `/courses?q=${encodeURIComponent(search)}` : '#courses'}
              className="flex items-center justify-center rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 font-medium text-white transition hover:from-violet-500 hover:to-indigo-500"
            >
              Explore
            </Link>
          </div>
        </div>
        <div className="relative hidden flex-shrink-0 lg:block">
          <HeroIllustration />
        </div>
      </section>

      {/* Course Partners */}
      <section className="rounded-2xl border border-white/10 bg-white/5 px-6 py-8">
        <h2 className="mb-6 text-center text-xl font-semibold text-white">Our Course Partners</h2>
        <div className="flex flex-wrap items-center justify-center gap-8 md:gap-12">
          {PARTNERS.map((name) => (
            <span
              key={name}
              className="text-lg font-semibold text-white/70 transition hover:text-white"
            >
              {name}
            </span>
          ))}
        </div>
      </section>

      {/* Popular Courses */}
      <section id="courses" className="scroll-mt-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-3xl font-bold text-white">Popular Courses</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`rounded-xl px-4 py-2 text-sm font-medium transition ${
                  category === cat
                    ? 'bg-violet-600 text-white'
                    : 'bg-white/10 text-white/90 hover:bg-white/20'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center py-16">
            <div className="h-10 w-10 animate-spin rounded-full border-2 border-violet-500 border-t-transparent" />
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {courses.map((c) => (
              <CourseCard key={c.id} course={c} />
            ))}
          </div>
        )}

        {!isLoading && courses.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 py-16 text-center text-white/70">
            No published courses yet. Check back soon!
          </div>
        )}
      </section>
    </div>
  );
}

function CourseCard({ course }: { course: Course }) {
  const lessonCount = 10; // placeholder; API could add this later
  const category = 'Design'; // placeholder or from course meta
  const instructor = 'Instructor';
  const students = '50+';
  const rating = 4;

  return (
    <Link
      href={`/courses/${course.id}`}
      className="group block overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-white/20 hover:shadow-2xl"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-violet-900/50 to-indigo-900/50">
        {course.thumbnailUrl ? (
          <img
            src={course.thumbnailUrl}
            alt=""
            className="h-full w-full object-cover transition group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <span className="text-6xl opacity-30">📚</span>
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-lg bg-white/20 px-2 py-1 text-xs font-medium text-white backdrop-blur-sm">
          {lessonCount}x Lesson
        </span>
        <span className="absolute right-3 top-3 rounded-lg bg-violet-600 px-2 py-1 text-xs font-medium text-white">
          {category}
        </span>
      </div>
      <div className="p-4">
        <h3 className="line-clamp-2 font-semibold text-white group-hover:text-violet-300">
          {course.title}
        </h3>
        <div className="mt-3 flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600 text-sm font-medium text-white">
            {instructor.charAt(0)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white/90">{instructor}</p>
            <p className="text-xs text-white/60">Course Creator</p>
          </div>
          <span className="text-xs text-white/60">{students} Student</span>
        </div>
        <div className="mt-3 flex items-center justify-between">
          <div className="flex gap-0.5">
            {[1, 2, 3, 4, 5].map((i) => (
              <span
                key={i}
                className={i <= rating ? 'text-amber-400' : 'text-white/30'}
              >
                ★
              </span>
            ))}
          </div>
          <span className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-3 py-1.5 text-sm font-medium text-white">
            Enroll Now
          </span>
        </div>
      </div>
    </Link>
  );
}

function SearchIcon() {
  return (
    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
  );
}

function HeroIllustration() {
  return (
    <div className="relative h-72 w-72 xl:h-80 xl:w-80">
      <div className="absolute inset-0 rounded-3xl bg-gradient-to-br from-violet-500/20 to-indigo-600/20 p-1">
        <div className="flex h-full w-full flex-col items-center justify-center rounded-3xl bg-[#1e1b4b]/80 backdrop-blur-sm">
          <div className="relative">
            <span className="text-7xl">🎓</span>
            <div className="absolute -right-4 -top-2 h-12 w-16 rounded-lg border-2 border-amber-400/50 bg-amber-500/20" />
          </div>
          <div className="mt-4 h-20 w-24 rounded-lg border-2 border-white/30 bg-white/10" />
          <div className="absolute -right-2 top-1/2 h-3 w-8 rotate-45 rounded bg-red-500/60" />
        </div>
      </div>
      <div className="absolute -right-4 top-8 h-4 w-4 rounded-full bg-amber-400/80" />
      <div className="absolute bottom-12 -left-2 h-3 w-3 rounded-full bg-violet-400/80" />
      <div className="absolute right-0 top-1/2 h-2 w-6 rounded bg-white/20" />
    </div>
  );
}
