'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/stores/auth';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/#about', label: 'About' },
    { href: '/#courses', label: 'Course' },
    { href: '/#blog', label: 'Blog' },
    { href: '/#contact', label: 'Contact' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#1e1b4b] via-[#312e81] to-[#1e1b4b]">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#1e1b4b]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-indigo-600 text-lg font-bold text-white">
              E
            </span>
            <span className="text-xl font-bold tracking-tight text-white">EDUCATE</span>
          </Link>
          <nav className="hidden items-center gap-8 md:flex">
            {navLinks.map(({ href, label }) => {
              const current = pathname ?? '';
              const isActive = current === href || (href !== '/' && current.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`text-sm font-medium transition ${
                    isActive ? 'text-violet-300' : 'text-white/90 hover:text-white'
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
          <div className="flex items-center gap-3">
            {user ? (
              <>
                <Link
                  href="/dashboard"
                  className="rounded-xl bg-violet-500/20 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500/30"
                >
                  My Learning
                </Link>
                {(user.role === 'creator' || user.role === 'admin') && (
                  <Link
                    href="/creator"
                    className="text-sm font-medium text-white/90 hover:text-white"
                  >
                    Creator
                  </Link>
                )}
                <span className="text-sm text-white/70">{user.name}</span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:from-violet-500 hover:to-indigo-500"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-xl bg-violet-500/20 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-500/30"
                >
                  Login
                </Link>
                <Link
                  href="/register"
                  className="rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg transition hover:from-violet-500 hover:to-indigo-500"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}
