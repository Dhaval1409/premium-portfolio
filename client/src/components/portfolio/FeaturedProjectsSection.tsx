'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Project } from '@/src/types';
import { fetchPublishedProjectsFromFirestore } from '@/src/lib/firestoreData';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';

export default function FeaturedProjectsSection() {
  const { isAdmin, authReady, checkingAdmin } = useFirebaseAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchPublishedProjectsFromFirestore()
      .then((list) => {
        if (!active) return;
        const featured = list.filter((p) => p.featured);
        setProjects((featured.length > 0 ? featured : list).slice(0, 4));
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
        <h2 className="font-serif text-3xl font-bold text-zinc-950 dark:text-zinc-50">
          Featured Projects
        </h2>
        <Link
          href="/projects"
          className="text-xs uppercase tracking-[0.16em] font-semibold text-[#DC2626] hover:text-red-500 transition-colors"
        >
          All Projects →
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
              className="group block p-6 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141416] hover:border-[#DC2626]/60 transition-colors space-y-3"
            >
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

              <p className="text-zinc-600 dark:text-zinc-400 text-sm line-clamp-2 leading-relaxed">
                {project.description}
              </p>

              <div className="text-xs uppercase tracking-[0.14em] font-semibold text-zinc-900 dark:text-zinc-200 group-hover:text-[#DC2626] pt-2 transition-colors">
                View Project →
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
