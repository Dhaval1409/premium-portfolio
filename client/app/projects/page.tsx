'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Project } from '@/src/types';
import { fetchPublishedProjectsFromFirestore } from '@/src/lib/firestoreData';
import {
  mergeWithPortfolioProjects,
  PORTFOLIO_PROJECTS,
} from '@/src/lib/portfolioProjects';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';
import CinematicImage from '@/src/components/blog/CinematicImage';

export default function AllProjectsPage() {
  const { isAdmin, authReady, checkingAdmin } = useFirebaseAuth();
  const [projects, setProjects] = useState<Project[]>(PORTFOLIO_PROJECTS);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedProjectsFromFirestore()
      .then((list) => {
        if (active) setProjects(mergeWithPortfolioProjects(list));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="max-w-6xl mx-auto py-8 space-y-12">
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-zinc-200 dark:border-white/10 pb-8">
        <div className="space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
            Engineering &amp; Builds
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Selected Projects
          </h1>
          <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Production web applications, open-source repositories, and full-stack case studies.
          </p>
        </div>

        {authReady && !checkingAdmin && isAdmin && (
          <Link
            href="/admin?tab=projects"
            className="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            + Manage Projects
          </Link>
        )}
      </header>

      {loading ? (
        <div className="py-20 text-center text-xs uppercase tracking-[0.2em] text-zinc-500">
          Loading projects…
        </div>
      ) : projects.length === 0 ? (
        <div className="border border-dashed border-zinc-300 dark:border-white/15 bg-zinc-50/60 dark:bg-[#141416]/60 py-20 px-6 text-center space-y-4">
          <div className="text-xs uppercase tracking-[0.2em] text-zinc-500 font-semibold">
            Projects Showcase
          </div>
          <h2 className="font-serif text-2xl font-bold text-zinc-900 dark:text-white">
            No projects uploaded yet
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-md mx-auto">
            This section is clean and ready for your GitHub repositories, live demos, and engineering case studies.
          </p>
          {authReady && !checkingAdmin && isAdmin && (
            <div className="pt-2">
              <Link
                href="/admin?tab=projects"
                className="inline-block px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold"
              >
                + Add Your First Project
              </Link>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project) => (
            <article
              key={project._id}
              className="group flex flex-col border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141416] overflow-hidden hover:border-[#DC2626]/60 transition-colors"
            >
              {project.thumbnail && (
                <Link
                  href={`/projects/${project.slug}`}
                  className="block w-full aspect-[16/9] overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-white/10"
                >
                  <CinematicImage
                    src={project.thumbnail}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </Link>
              )}

              <div className="p-6 flex flex-col flex-1 space-y-4">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="uppercase tracking-[0.16em] text-[#DC2626] font-semibold">
                    {project.category || 'Engineering'}
                  </span>
                  {project.tags?.slice(0, 3).map((tag) => (
                    <React.Fragment key={tag}>
                      <span aria-hidden="true">·</span>
                      <span>{tag}</span>
                    </React.Fragment>
                  ))}
                </div>

                <div className="flex-1 space-y-2">
                  <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white group-hover:text-[#DC2626] transition-colors">
                    <Link href={`/projects/${project.slug}`}>{project.title}</Link>
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {project.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-zinc-200 dark:border-white/10 flex items-center justify-between gap-4 text-xs">
                  <Link
                    href={`/projects/${project.slug}`}
                    className="uppercase tracking-[0.14em] font-semibold text-zinc-950 dark:text-white hover:text-[#DC2626] transition-colors"
                  >
                    View Details →
                  </Link>

                  <div className="flex items-center gap-4">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="uppercase tracking-[0.12em] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white transition-colors"
                      >
                        GitHub
                      </a>
                    )}
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="uppercase tracking-[0.12em] text-[#DC2626] hover:text-red-500 font-semibold transition-colors"
                      >
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}