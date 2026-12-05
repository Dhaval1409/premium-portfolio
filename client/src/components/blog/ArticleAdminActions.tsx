'use client';

import React from 'react';
import Link from 'next/link';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';

export default function ArticleAdminActions({
  slug,
  onQuickEdit,
}: {
  slug: string;
  onQuickEdit?: () => void;
}) {
  const { authReady, checkingAdmin, isAdmin } = useFirebaseAuth();

  if (!authReady || checkingAdmin || !isAdmin) {
    return null;
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {onQuickEdit && (
        <button
          type="button"
          onClick={onQuickEdit}
          className="px-3 py-1.5 bg-[#DC2626] hover:bg-red-700 text-white text-[11px] uppercase tracking-[0.14em] font-semibold transition-colors cursor-pointer"
        >
          Quick Edit
        </button>
      )}
      <Link
        href={`/blogs/create?edit=${encodeURIComponent(slug)}`}
        className="px-2.5 py-1.5 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-zinc-800 dark:text-zinc-200 hover:text-zinc-950 dark:hover:text-white text-[11px] uppercase tracking-[0.12em] font-medium transition-colors"
      >
        Full Editor
      </Link>
      <Link
        href="/blogs/create"
        className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white font-medium transition-colors"
      >
        + New Post
      </Link>
    </div>
  );
}
