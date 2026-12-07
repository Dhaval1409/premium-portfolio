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

export default function FeaturedProjectsSection() {
  const { isAdmin, authReady, checkingAdmin } = useFirebaseAuth();
  const initialFeatured = PORTFOLIO_PROJECTS.filter((p) => p.featured).slice(0, 4);
  const [projects, setProjects] = useState<Project[]>(initialFeatured);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    fetchPublishedProjectsFromFirestore()
      .then((list) => {
        if (!active) return;
        const merged = mergeWithPortfolioProjects(list);
        const featured = merged.filter((p) => p.featured);
        setProjects((featured.length > 0 ? featured : merged).slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="space-y-8">
      <div className="flex justify-between items-end border-b border-zinc-200 dark:border-white/10 pb-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
            GitHub &amp; Full-Stack Builds
          </p>
          <h2 className="font-serif text-3xl font-bold text-zinc-950 dark:text-zinc-50">
            Featured Projects
          </h2>
        </div>
        <Link
          href="/projects"
          className="text-xs uppercase tracking-[0.16em] font-semibold text-[#DC2626] hover:text-red-500 transition-colors whitespace-nowrap"
        >
          All Projects ({PORTFOLIO_PROJECTS.length}) →
        </Link>
      </div>

      {loading ? (
        <div className="py-8 text-xs uppercase tracking-[0.18em] text-zinc-500">
          Loading showcase…
        </div>
      ) : projects.length === 0 ? (
        <div className="border border-dashed border-zinc-300 dark:border-white/15 bg-zinc-50/60 dark:bg-[#141416]/50 p-10 text-center space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            No projects published yet. Projects and GitHub builds added from the dashboard will appear here.
          </p>
          {authReady && !checkingAdmin && isAdmin && (
            <Link
              href="/admin?tab=projects"
              className="inline-block px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.14em] font-semibold"
            >
              + Add Project
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {projects.map((project) => (
            <Link
              key={project._id}
              href={`/projects/${project.slug}`}
              className="group flex flex-col border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141416] hover:border-[#DC2626]/60 transition-colors overflow-hidden"
            >
              {project.thumbnail && (
                <div className="w-full aspect-[16/9] overflow-hidden bg-zinc-100 dark:bg-zinc-900 border-b border-zinc-200 dark:border-white/10">
                  <CinematicImage
                    src={project.thumbnail}
                    alt={project.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                </div>
              )}

              <div className="p-6 flex flex-col flex-1 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="uppercase tracking-[0.14em] text-[#DC2626] font-semibold">
                    {project.category || 'Project'}
                  </span>
                  {project.tags.slice(0, 3).map((tech) => (
                    <React.Fragment key={tech}>
                      <span aria-hidden="true">·</span>
                      <span>{tech}</span>
                    </React.Fragment>
                  ))}
                </div>

                <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-zinc-50 group-hover:text-[#DC2626] transition-colors">
                  {project.title}
                </h3>

                <p className="text-zinc-600 dark:text-zinc-400 text-sm line-clamp-2 leading-relaxed flex-1">
                  {project.description}
                </p>

                <div className="text-xs uppercase tracking-[0.14em] font-semibold text-zinc-900 dark:text-zinc-200 group-hover:text-[#DC2626] pt-2 transition-colors">
                  {project.githubUrl ? 'View Case Study & GitHub →' : 'Play Live & View Details →'}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
