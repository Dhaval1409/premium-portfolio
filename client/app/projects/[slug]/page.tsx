'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { Project } from '@/src/types';
import { fetchProjectBySlugFromFirestore } from '@/src/lib/firestoreData';
import { findPortfolioProjectBySlug } from '@/src/lib/portfolioProjects';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';
import CinematicImage from '@/src/components/blog/CinematicImage';

export default function ProjectCaseStudyPage() {
  const params = useParams<{ slug: string }>();
  const slug = typeof params?.slug === 'string' ? params.slug : '';
  const { isAdmin, authReady, checkingAdmin } = useFirebaseAuth();
  const fallbackProject = slug ? findPortfolioProjectBySlug(slug) : null;
  const [project, setProject] = useState<Project | null>(fallbackProject);
  const [loading, setLoading] = useState(!fallbackProject);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    fetchProjectBySlugFromFirestore(slug)
      .then((found) => {
        if (!active) return;
        if (found) {
          setProject(found);
        } else {
          setProject(findPortfolioProjectBySlug(slug));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="py-24 text-center text-xs uppercase tracking-[0.2em] text-zinc-500">
        Loading Project…
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-lg mx-auto py-24 text-center space-y-4">
        <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
          404 · Not Found
        </div>
        <h1 className="font-serif text-3xl font-bold text-zinc-950 dark:text-white">
          Project not found
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          This project may have been removed or has not been published yet.
        </p>
        <Link
          href="/projects"
          className="inline-block px-5 py-2.5 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 text-xs uppercase tracking-[0.16em] font-semibold"
        >
          ← Back to Projects
        </Link>
      </div>
    );
  }

  return (
    <article className="max-w-4xl mx-auto space-y-10 py-6">
      <nav className="flex items-center justify-between text-xs border-b border-zinc-200 dark:border-white/10 pb-4">
        <Link
          href="/projects"
          className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
        >
          ← Back to Projects
        </Link>
        {authReady && !checkingAdmin && isAdmin && (
          <Link
            href="/admin?tab=projects"
            className="text-[#DC2626] hover:text-red-500 font-semibold transition-colors"
          >
            Edit in Dashboard
          </Link>
        )}
      </nav>

      <header className="space-y-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <span className="uppercase tracking-[0.18em] text-[#DC2626] font-semibold">
            {project.category || 'Engineering'}
          </span>
          {project.tags?.map((tech) => (
            <React.Fragment key={tech}>
              <span aria-hidden="true">·</span>
              <span>{tech}</span>
            </React.Fragment>
          ))}
        </div>

        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-tight">
          {project.title}
        </h1>

        <p className="text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
          {project.description}
        </p>

        <div className="flex flex-wrap gap-3 pt-2">
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 border border-zinc-300 dark:border-white/20 hover:border-zinc-950 dark:hover:border-white text-xs uppercase tracking-[0.16em] font-semibold text-zinc-900 dark:text-white transition-colors"
            >
              View on GitHub
            </a>
          )}
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
            >
              Open Live Demo →
            </a>
          )}
        </div>
      </header>

      {project.thumbnail && (
        <div className="w-full aspect-[16/9] overflow-hidden border border-zinc-200 dark:border-white/10 bg-zinc-100 dark:bg-zinc-900">
          <CinematicImage
            src={project.thumbnail}
            alt={project.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="pt-6 border-t border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-200 leading-8 text-base sm:text-lg whitespace-pre-line">
        {project.content}
      </div>
    </article>
  );
}