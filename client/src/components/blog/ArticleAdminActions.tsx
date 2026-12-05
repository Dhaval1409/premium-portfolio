'use client';

import React from 'react';
import Link from 'next/link';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';

export default function ArticleAdminActions({ slug }: { slug: string }) {
  const { authReady, checkingAdmin, isAdmin } = useFirebaseAuth();

  if (!authReady || checkingAdmin || !isAdmin) {
    return null;
  }

  return (
    <div className="flex items-center gap-4">
      <Link
        href={`/blogs/create?edit=${encodeURIComponent(slug)}`}
        className="text-zinc-300 hover:text-white transition-colors"
      >
        Edit Article
      </Link>
      <Link
        href="/blogs/create"
        className="text-[#DC2626] hover:text-red-400 font-semibold transition-colors"
      >
        + Create Post
      </Link>
    </div>
  );
}
