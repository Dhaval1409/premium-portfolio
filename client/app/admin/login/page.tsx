'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';

export default function SignInPage() {
  const router = useRouter();
  const {
    user,
    authReady,
    checkingAdmin,
    isAdmin,
    authError,
    signInWithGoogle,
    signOutAdmin,
    clearAuthError,
  } = useFirebaseAuth();

  const [signingIn, setSigningIn] = useState(false);

  useEffect(() => {
    if (authReady && !checkingAdmin && isAdmin) {
      router.replace('/admin');
    }
  }, [authReady, checkingAdmin, isAdmin, router]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    clearAuthError();
    try {
      await signInWithGoogle();
    } finally {
      setSigningIn(false);
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-8 sm:p-10 space-y-7">
        <div className="space-y-2 border-b border-zinc-200 dark:border-white/10 pb-5">
          <div className="text-xs uppercase tracking-[0.22em] text-[#DC2626] font-semibold">
            Community Account
          </div>
          <h1 className="font-serif text-3xl font-bold text-zinc-950 dark:text-white tracking-tight">
            Sign in with Google
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Sign in to share your thoughts, verdicts, and join live reader discussions on any article.
          </p>
        </div>

        {authError && (
          <div className="border border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-200 leading-relaxed">
            {authError}
          </div>
        )}

        {!authReady || checkingAdmin ? (
          <div className="py-8 text-center text-xs uppercase tracking-[0.18em] text-zinc-500">
            Checking session…
          </div>
        ) : user && !isAdmin ? (
          <div className="space-y-5">
            <div className="border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-[#0A0A0A] p-4 space-y-1.5">
              <div className="text-xs uppercase tracking-[0.16em] text-emerald-600 dark:text-emerald-400 font-semibold">
                Signed In as Reader
              </div>
              <p className="text-sm text-zinc-800 dark:text-zinc-200">
                Welcome, <span className="font-semibold">{user.displayName || user.email}</span>. You can join live discussions on any movie or drama review.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                href="/blogs"
                className="flex-1 py-3 px-4 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold text-center transition-colors"
              >
                Explore Articles &amp; Chat
              </Link>
              <button
                type="button"
                onClick={signOutAdmin}
                className="py-3 px-4 border border-zinc-300 dark:border-white/15 hover:border-zinc-950 dark:hover:border-white text-zinc-700 dark:text-zinc-300 text-xs uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={signingIn}
            className="w-full py-3.5 px-5 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-50 text-sm font-semibold flex items-center justify-center gap-3 transition-opacity cursor-pointer"
          >
            <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#4285F4"
                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64Z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.28v3.1A12 12 0 0 0 12 24Z"
              />
              <path
                fill="#FBBC05"
                d="M5.28 14.29A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.57.38-2.29V6.61H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.39l4-3.1Z"
              />
              <path
                fill="#EA4335"
                d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.61l4 3.1C6.23 6.87 8.88 4.76 12 4.76Z"
              />
            </svg>
            <span>{signingIn ? 'Opening Google Sign-In…' : 'Continue with Google'}</span>
          </button>
        )}

        <div className="pt-4 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between text-xs text-zinc-500">
          <Link href="/blogs" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
            ← Back to Magazine
          </Link>
          <Link href="/" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}