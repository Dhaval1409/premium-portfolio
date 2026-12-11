'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';
import { useTheme } from '@/src/components/layout/ThemeProvider';

export default function SiteHeader() {
  const pathname = usePathname();
  const {
    user,
    isAdmin,
    authReady,
    checkingAdmin,
    authError,
    signInWithGoogle,
    signOutAdmin,
    clearAuthError,
  } = useFirebaseAuth();
  const { theme, toggleTheme } = useTheme();
  const [signingIn, setSigningIn] = useState(false);

  const navLinkClass = (href: string) => {
    const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
    return `whitespace-nowrap shrink-0 transition-colors ${
      active
        ? 'text-[#DC2626] font-semibold'
        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
    }`;
  };

  const handleSignIn = async () => {
    setSigningIn(true);
    clearAuthError();
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  const firstName =
    user?.displayName?.trim().split(/\s+/)[0] ||
    user?.email?.split('@')[0] ||
    'Reader';

  return (
    <header className="sticky top-0 z-50 backdrop-blur-md bg-white/90 dark:bg-[#0A0A0A]/90 border-b border-zinc-200 dark:border-white/10 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 font-serif text-xl font-bold tracking-tight text-zinc-950 dark:text-white whitespace-nowrap shrink-0"
        >
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-zinc-950 dark:bg-[#0A0A0A] border-2 border-[#DC2626] text-white text-xs font-serif font-bold tracking-tighter">
            CD
          </span>
          <span>Cinema Desk</span>
        </Link>

        <nav className="flex items-center gap-4 sm:gap-6 text-sm font-medium overflow-x-auto">
          <Link href="/" className={navLinkClass('/')}>
            Home
          </Link>
          <Link href="/blogs" className={navLinkClass('/blogs')}>
            Blog
          </Link>
          <Link href="/tech" className={navLinkClass('/tech')}>
            Tech &amp; AI
          </Link>
          <Link href="/tools" className={navLinkClass('/tools')}>
            Tools
          </Link>
          <Link href="/projects" className={navLinkClass('/projects')}>
            Projects
          </Link>
          <Link href="/about" className={navLinkClass('/about')}>
            About
          </Link>
          <Link href="/contact" className={navLinkClass('/contact')}>
            Contact
          </Link>
          {authReady && !checkingAdmin && isAdmin && (
            <Link href="/admin" className={navLinkClass('/admin')}>
              Dashboard
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          {/* Black & White Theme Toggle */}
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to White Theme' : 'Switch to Black Theme'}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-zinc-300 dark:border-white/15 bg-zinc-50 dark:bg-[#141416] text-zinc-800 dark:text-zinc-200 hover:border-zinc-950 dark:hover:border-white text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {theme === 'dark' ? (
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="4" />
                <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
              </svg>
            ) : (
              <svg
                className="w-3.5 h-3.5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
            <span className="hidden sm:inline">
              {theme === 'dark' ? 'Light' : 'Dark'}
            </span>
          </button>

          {/* Role-Aware Auth Controls (Never advertises Admin Login to public visitors) */}
          {authReady && !checkingAdmin && isAdmin ? (
            <>
              <Link
                href="/blogs/create"
                className="px-3.5 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.14em] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                + Create Post
              </Link>
              <button
                type="button"
                onClick={signOutAdmin}
                className="px-3 py-2 border border-zinc-300 dark:border-white/15 hover:border-red-500 text-xs text-zinc-700 dark:text-zinc-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Out
              </button>
            </>
          ) : authReady && user ? (
            <div className="flex items-center gap-2 shrink-0">
              <span className="hidden md:inline text-xs text-zinc-600 dark:text-zinc-300 max-w-[110px] truncate">
                {firstName}
              </span>
              <button
                type="button"
                onClick={signOutAdmin}
                className="px-3 py-2 border border-zinc-300 dark:border-white/15 hover:border-zinc-950 dark:hover:border-white text-xs font-medium text-zinc-800 dark:text-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleSignIn}
              disabled={signingIn}
              className="px-3.5 py-2 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-50 text-xs uppercase tracking-[0.14em] font-semibold transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
            >
              {signingIn ? 'Signing In…' : 'Sign In'}
            </button>
          )}
        </div>
      </div>

      {authError && (
        <div className="border-t border-red-500/30 bg-red-50 dark:bg-red-950/90 text-red-800 dark:text-red-100">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4 text-xs">
            <span className="leading-relaxed">{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="shrink-0 px-2 py-1 border border-red-400/50 hover:border-red-500 text-[11px] uppercase tracking-wider font-semibold cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
