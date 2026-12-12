'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BlogPost, CastMember, ContentBlock, RumourStatus } from '@/src/types';
import { fetchBlogBySlugFromFirestore } from '@/src/lib/firestoreData';
import CinematicImage from '@/src/components/blog/CinematicImage';
import ArticleAdminActions from '@/src/components/blog/ArticleAdminActions';
import QuickEditBlogModal from '@/src/components/blog/QuickEditBlogModal';
import BlogDiscussionChat from '@/src/components/blog/BlogDiscussionChat';
import DoomsdayLiveTracker from '@/src/components/blog/DoomsdayLiveTracker';
import {
  EpisodeTracker,
  GalleryLightbox,
} from '@/src/components/blog/ArticleInteractiveModules';

function getRumourStatusStyle(status: RumourStatus): string {
  switch (status) {
    case 'Confirmed':
      return 'text-emerald-700 dark:text-emerald-400';
    case 'Reported':
      return 'text-amber-700 dark:text-amber-400';
    case 'Unverified':
      return 'text-zinc-600 dark:text-zinc-400';
    case 'Debunked':
      return 'text-red-600 dark:text-red-400';
  }
}

function extractYouTubeVideoId(url?: string): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const patterns = [
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/watch\?.*v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) return match[1];
  }
  return null;
}

export interface RecommendedArticleLink {
  slug: string;
  title: string;
  label: string;
  readTime: string;
}

export default function SingleArticleClient({
  slug,
  initialBlog,
  recommendedArticles = [],
}: {
  slug: string;
  initialBlog: BlogPost | null;
  recommendedArticles?: RecommendedArticleLink[];
}) {
  const [blog, setBlog] = useState<BlogPost | null>(initialBlog);
  const [loading, setLoading] = useState(!initialBlog);
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    let active = true;
    fetchBlogBySlugFromFirestore(slug)
      .then((firestorePost) => {
        if (!active) return;
        if (firestorePost) {
          setBlog((prev) => ({
            ...(prev || {}),
            ...firestorePost,
            contentBlocks: firestorePost.contentBlocks ?? prev?.contentBlocks,
          }));
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('quickEdit') === '1') {
      const frame = requestAnimationFrame(() => setQuickEditOpen(true));
      return () => cancelAnimationFrame(frame);
    }
  }, []);

  if (loading) {
    return (
      <div className="py-24 text-zinc-500 dark:text-zinc-400 min-h-[70vh] flex items-center justify-center">
        <div className="text-xs uppercase tracking-[0.2em]">Loading Story…</div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="py-24 text-zinc-900 dark:text-zinc-100 min-h-[70vh] flex items-center justify-center">
        <div className="max-w-md text-center space-y-4">
          <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
            404 · Story Not Found
          </div>
          <h1 className="font-serif text-3xl font-bold text-zinc-950 dark:text-white">
            This article could not be found
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            It may have been unpublished, moved, or saved as a draft.
          </p>
          <Link
            href="/blogs"
            className="inline-block px-5 py-2.5 bg-[#DC2626] text-white text-xs uppercase tracking-[0.16em] font-semibold"
          >
            Back to Cinema Desk
          </Link>
        </div>
      </div>
    );
  }

  const combinedCast: CastMember[] = [
    ...(blog.castMembers || []),
    ...(blog.contentBlocks || [])
      .filter((b) => b.type === 'cast_grid')
      .flatMap((b) => b.castMembers || []),
  ];

  const hasBoxOffice =
    blog.boxOffice &&
    (blog.boxOffice.advanceBooking ||
      blog.boxOffice.openingDay ||
      blog.boxOffice.worldwideTotal ||
      blog.boxOffice.audienceScore);

  const handleSaved = (updated: BlogPost) => {
    setBlog(updated);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 4000);
  };

  return (
    <div className="bg-white dark:bg-[#0A0A0A] text-zinc-900 dark:text-zinc-100 min-h-screen transition-colors">
      <article className="max-w-4xl mx-auto space-y-12">
        {/* Top Breadcrumb Bar */}
        <nav className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-600 dark:text-zinc-400 border-b border-zinc-200 dark:border-zinc-800/80 pb-4">
          <Link
            href="/blogs"
            className="hover:text-[#DC2626] dark:hover:text-red-400 transition-colors font-medium"
          >
            ← Back to Cinema Desk
          </Link>
          <ArticleAdminActions
            slug={blog.slug}
            onQuickEdit={() => setQuickEditOpen(true)}
          />
        </nav>

        {savedNotice && (
          <div className="border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-4">
            <span>Changes saved to Firestore and updated live on this article.</span>
            <button
              type="button"
              onClick={() => setSavedNotice(false)}
              className="text-[11px] uppercase tracking-wider text-emerald-700 dark:text-emerald-300 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Editorial Masthead */}
        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="text-[#DC2626] dark:text-red-500 font-semibold uppercase tracking-widest">
              {blog.subCategory || blog.category}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {new Date(blog.publishedAt || new Date()).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">{blog.readTime || '6 min read'}</span>
            {blog.rating && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-zinc-950 dark:text-zinc-100 font-semibold tabular-nums">
                  Rating: {blog.rating}
                </span>
              </>
            )}
            {blog.rumourStatus && (
              <>
                <span aria-hidden="true">·</span>
                <span className={`font-semibold ${getRumourStatusStyle(blog.rumourStatus)}`}>
                  Verification: {blog.rumourStatus}
                </span>
              </>
            )}
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 leading-[1.08] text-balance">
            {blog.title}
          </h1>

          {blog.summary && (
            <p className="text-lg sm:text-xl text-zinc-600 dark:text-zinc-300 font-light leading-relaxed max-w-3xl">
              {blog.summary}
            </p>
          )}

          {/* Film / Drama Quick Metadata Bar */}
          {(blog.releaseDate || blog.director || blog.production) && (
            <dl className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-5 border-t border-zinc-200 dark:border-zinc-800/80 text-xs">
              {blog.releaseDate && (
                <div>
                  <dt className="text-zinc-500 uppercase tracking-wider">Release Window</dt>
                  <dd className="text-zinc-900 dark:text-zinc-200 font-medium mt-1 tabular-nums">
                    {blog.releaseDate}
                  </dd>
                </div>
              )}
              {blog.director && (
                <div>
                  <dt className="text-zinc-500 uppercase tracking-wider">Director / Studio</dt>
                  <dd className="text-zinc-900 dark:text-zinc-200 font-medium mt-1">
                    {blog.director}
                  </dd>
                </div>
              )}
              {blog.production && (
                <div>
                  <dt className="text-zinc-500 uppercase tracking-wider">Production &amp; Release</dt>
                  <dd className="text-zinc-900 dark:text-zinc-200 font-medium mt-1">
                    {blog.production}
                  </dd>
                </div>
              )}
            </dl>
          )}
        </header>

        {/* Hero Cover Still */}
        <div className="w-full aspect-video rounded-xl overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
          <CinematicImage
            src={blog.coverImage}
            alt={blog.title}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Interactive Live Box Office Command Center for Avengers: Doomsday Collection Trackers */}
        {(blog.slug === 'avengers-doomsday-worldwide-collection-till-now-ticket-sales-tracker' ||
          blog.slug === 'avengers-doomsday-collection-till-now-december-10-day-by-day-india-worldwide-report') && (
          <DoomsdayLiveTracker compact />
        )}

        {/* Embedded YouTube Video / Official Trailer */}
        {blog.trailerUrl && (() => {
          const youtubeId = extractYouTubeVideoId(blog.trailerUrl);
          return (
            <section className="rounded-xl bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-zinc-800 p-5 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-500">
                    Watch Video
                  </p>
                  <h2 className="font-serif text-xl sm:text-2xl font-semibold text-zinc-950 dark:text-zinc-50 mt-0.5">
                    Featured Trailer &amp; Clip
                  </h2>
                </div>
                <a
                  href={blog.trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#DC2626] dark:text-red-400 hover:underline transition-colors"
                >
                  Open on YouTube →
                </a>
              </div>

              {youtubeId ? (
                <div className="w-full aspect-video rounded-lg overflow-hidden bg-black border border-zinc-200 dark:border-zinc-800">
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId}`}
                    title={`${blog.title} — Video`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    className="w-full h-full border-0"
                  />
                </div>
              ) : (
                <a
                  href={blog.trailerUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.14em] font-semibold"
                >
                  Watch External Video →
                </a>
              )}
            </section>
          );
        })()}

        {/* Box Office & Advance Booking Snapshot */}
        {hasBoxOffice && blog.boxOffice && (
          <section className="rounded-xl bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-zinc-800 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 dark:border-zinc-800 pb-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-500">
                Box Office, Advance Booking &amp; Reception
              </p>
              {blog.boxOffice.verdict && (
                <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                  Verdict: {blog.boxOffice.verdict}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {blog.boxOffice.advanceBooking && (
                <div className="space-y-1">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider">Advance Booking</p>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 tabular-nums leading-snug">
                    {blog.boxOffice.advanceBooking}
                  </p>
                </div>
              )}
              {blog.boxOffice.openingDay && (
                <div className="space-y-1">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider">Opening Day</p>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 tabular-nums leading-snug">
                    {blog.boxOffice.openingDay}
                  </p>
                </div>
              )}
              {blog.boxOffice.worldwideTotal && (
                <div className="space-y-1">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider">Worldwide Projection</p>
                  <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 tabular-nums leading-snug">
                    {blog.boxOffice.worldwideTotal}
                  </p>
                </div>
              )}
              {blog.boxOffice.audienceScore && (
                <div className="space-y-1">
                  <p className="text-xs text-zinc-500 uppercase tracking-wider">Audience Reaction</p>
                  <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400 tabular-nums leading-snug">
                    {blog.boxOffice.audienceScore}
                  </p>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Main Editorial Prose */}
        <section className="max-w-3xl space-y-6 text-zinc-800 dark:text-zinc-200 leading-[1.8] text-base md:text-[17px]">
          {blog.content.split('\n\n').map((paragraph, idx) => {
            const trimmed = paragraph.trim();
            if (!trimmed) return null;
            if (trimmed.startsWith('### ')) {
              return (
                <h2
                  key={idx}
                  className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 pt-4"
                >
                  {trimmed.replace(/^###\s+/, '')}
                </h2>
              );
            }
            if (trimmed.startsWith('*') && trimmed.endsWith('*')) {
              return (
                <p
                  key={idx}
                  className="text-xs text-zinc-500 dark:text-zinc-400 italic border-t border-zinc-200 dark:border-zinc-800/80 pt-4"
                >
                  {trimmed.slice(1, -1)}
                </p>
              );
            }
            return (
              <p
                key={idx}
                className={
                  idx === 0
                    ? 'first-letter:text-5xl first-letter:font-serif first-letter:font-semibold first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:text-[#DC2626] text-zinc-800 dark:text-zinc-200 whitespace-pre-line'
                    : 'text-zinc-700 dark:text-zinc-300 whitespace-pre-line'
                }
              >
                {trimmed}
              </p>
            );
          })}

          {blog.contentBlocks?.map((block: ContentBlock, index: number) => {
            if (block.type === 'markdown' && block.body) {
              return (
                <div key={index} className="whitespace-pre-wrap text-zinc-700 dark:text-zinc-300">
                  {block.body}
                </div>
              );
            }
            if (block.type === 'highlight_alert' && block.body) {
              return (
                <div
                  key={index}
                  className="p-5 rounded-xl bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-zinc-800 text-sm text-zinc-700 dark:text-zinc-300 space-y-1"
                >
                  <p className="text-xs font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-500">
                    Editorial Note
                  </p>
                  <p className="leading-relaxed">{block.body}</p>
                </div>
              );
            }
            return null;
          })}
        </section>

        {/* Pros & Cons + Audience Reaction + Final Verdict */}
        {((blog.pros && blog.pros.length > 0) ||
          (blog.cons && blog.cons.length > 0) ||
          blog.audienceReaction ||
          blog.finalVerdict) && (
          <section className="space-y-8 pt-10 border-t border-zinc-200 dark:border-zinc-800">
            {((blog.pros && blog.pros.length > 0) || (blog.cons && blog.cons.length > 0)) && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {blog.pros && blog.pros.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-semibold uppercase tracking-widest text-emerald-700 dark:text-emerald-400">
                      What Worked
                    </h2>
                    <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                      {blog.pros.map((item, i) => (
                        <li key={i} className="flex gap-3 leading-relaxed">
                          <span className="text-emerald-600 dark:text-emerald-400 font-mono shrink-0">+</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {blog.cons && blog.cons.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-semibold uppercase tracking-widest text-amber-700 dark:text-amber-400">
                      What Didn&apos;t Work
                    </h2>
                    <ul className="space-y-2.5 text-sm text-zinc-700 dark:text-zinc-300">
                      {blog.cons.map((item, i) => (
                        <li key={i} className="flex gap-3 leading-relaxed">
                          <span className="text-amber-600 dark:text-amber-400 font-mono shrink-0">−</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {blog.audienceReaction && (
              <div className="space-y-2 pt-4 border-t border-zinc-200 dark:border-zinc-800/70">
                <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
                  Audience Reactions &amp; Word of Mouth
                </h2>
                <p className="text-sm md:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-3xl">
                  {blog.audienceReaction}
                </p>
              </div>
            )}

            {blog.finalVerdict && (
              <div className="py-6 border-y border-zinc-200 dark:border-zinc-800 space-y-2">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-500">
                  Final Verdict
                </p>
                <p className="font-serif text-xl sm:text-2xl italic text-zinc-900 dark:text-zinc-100 leading-relaxed">
                  &ldquo;{blog.finalVerdict}&rdquo;
                </p>
              </div>
            )}
          </section>
        )}

        {/* Feature 01: The Reviewer Comparison */}
        {blog.reviewerComparisons && blog.reviewerComparisons.length > 0 && (
          <section className="space-y-5 pt-10 border-t border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-xs font-sans font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-500">
                The Reviewer Comparison
              </p>
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
                Our Review vs. Popular Critics &amp; YouTube Reviewers
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                Original attributed summaries highlighting key perspectives across reviewers.
              </p>
            </div>

            <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-[#141416]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    <th className="py-3.5 px-4 font-medium">Reviewer</th>
                    <th className="py-3.5 px-4 font-medium">Summarized Opinion</th>
                    <th className="py-3.5 px-4 font-medium">Verdict</th>
                    <th className="py-3.5 px-4 font-medium text-right">Source</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/70">
                  {blog.reviewerComparisons.map((row, idx) => (
                    <tr
                      key={idx}
                      className="align-top hover:bg-zinc-100/70 dark:hover:bg-zinc-900/50 transition-colors"
                    >
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="font-semibold text-zinc-950 dark:text-zinc-100">
                          {row.reviewerName}
                        </div>
                        {row.channel && (
                          <div className="text-xs text-zinc-500 mt-0.5">{row.channel}</div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-zinc-700 dark:text-zinc-300 leading-relaxed min-w-[260px]">
                        {row.opinion}
                      </td>
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="text-xs font-semibold text-zinc-950 dark:text-zinc-100">
                          {row.verdict}
                        </div>
                        {row.rating && (
                          <div className="text-xs text-[#DC2626] dark:text-red-400 tabular-nums mt-0.5">
                            {row.rating}
                          </div>
                        )}
                      </td>
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        {row.videoUrl ? (
                          <a
                            href={row.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-[#DC2626] dark:text-red-400 hover:underline"
                          >
                            Watch Credit →
                          </a>
                        ) : (
                          <span className="text-xs text-zinc-500">In-House</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Feature 02: Episode-by-Episode Tracker */}
        {blog.episodes && blog.episodes.length > 0 && (
          <EpisodeTracker episodes={blog.episodes} />
        )}

        {/* Cast Announcement & Character Showcase */}
        {combinedCast.length > 0 && (
          <section className="space-y-6 pt-10 border-t border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-xs font-sans font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-500">
                Cast &amp; Characters
              </p>
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
                Ensemble Spotlight
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {combinedCast.map((member, mIdx) => (
                <div
                  key={`${member.name}-${mIdx}`}
                  className="flex gap-4 p-4 rounded-xl bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-zinc-800 items-start"
                >
                  {member.actorImage ? (
                    <div className="w-20 h-24 rounded-lg overflow-hidden bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 shrink-0">
                      <CinematicImage
                        src={member.actorImage}
                        alt={member.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-14 h-14 rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 flex items-center justify-center font-serif text-lg text-[#DC2626] dark:text-red-400 shrink-0">
                      {member.name.charAt(0)}
                    </div>
                  )}
                  <div className="space-y-1 min-w-0">
                    <h3 className="font-serif text-lg font-semibold text-zinc-950 dark:text-zinc-100 leading-snug">
                      {member.name}
                    </h3>
                    <p className="text-xs text-[#DC2626] dark:text-red-400 font-medium">
                      as {member.characterName}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1">
                      {member.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Multi-Image Gallery */}
        {blog.galleryImages && blog.galleryImages.length > 0 && (
          <GalleryLightbox images={blog.galleryImages} />
        )}

        {/* Feature 03: Rumour Verification System */}
        {blog.rumoursList && blog.rumoursList.length > 0 && (
          <section className="space-y-5 pt-10 border-t border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-xs font-sans font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-500">
                Rumour Verification System
              </p>
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
                Verified Updates vs. Unconfirmed Reports
              </h2>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80 border-y border-zinc-200 dark:border-zinc-800">
              {blog.rumoursList.map((item, idx) => (
                <div
                  key={idx}
                  className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4"
                >
                  <div className="space-y-1 max-w-2xl">
                    <p className="text-sm sm:text-base font-medium text-zinc-950 dark:text-zinc-100">
                      {item.claim}
                    </p>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">{item.sourceNote}</p>
                  </div>
                  <div className="sm:text-right shrink-0 space-y-1">
                    <div
                      className={`text-xs font-semibold uppercase tracking-wider ${getRumourStatusStyle(
                        item.status
                      )}`}
                    >
                      Status: {item.status}
                    </div>
                    <div className="text-xs text-zinc-500 tabular-nums">
                      Checked {item.verifiedAt}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Feature 04: Where to Watch */}
        {blog.whereToWatch && blog.whereToWatch.length > 0 && (
          <section className="space-y-5 pt-10 border-t border-zinc-200 dark:border-zinc-800">
            <div>
              <p className="text-xs font-sans font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-500">
                Where to Watch
              </p>
              <h2 className="font-serif text-2xl md:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
                Theatrical &amp; OTT Streaming Availability
              </h2>
            </div>

            <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-[#141416]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    <th className="py-3 px-4 font-medium">Platform</th>
                    <th className="py-3 px-4 font-medium">Region</th>
                    <th className="py-3 px-4 font-medium">Availability</th>
                    <th className="py-3 px-4 font-medium text-right">Last Verified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/70">
                  {blog.whereToWatch.map((item, idx) => (
                    <tr key={idx}>
                      <td className="py-3.5 px-4 font-medium text-zinc-950 dark:text-zinc-100">
                        {item.platform}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-600 dark:text-zinc-400">
                        {item.region}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-800 dark:text-zinc-200">
                        {item.availability}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-zinc-500 text-right tabular-nums">
                        {item.lastVerified}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* FAQs */}
        {blog.faqs && blog.faqs.length > 0 && (
          <section className="space-y-5 pt-10 border-t border-zinc-200 dark:border-zinc-800">
            <h2 className="font-serif text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
              Frequently Asked Questions
            </h2>
            <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80 border-y border-zinc-200 dark:border-zinc-800">
              {blog.faqs.map((faq, idx) => (
                <div key={idx} className="py-4 space-y-1.5">
                  <h3 className="text-sm sm:text-base font-semibold text-zinc-950 dark:text-zinc-100">
                    {faq.question}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Tags */}
        {blog.tags && blog.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-500 pt-6 border-t border-zinc-200 dark:border-zinc-800/80">
            <span className="text-zinc-700 dark:text-zinc-400 font-medium">Topics:</span>
            {blog.tags.map((tag, i) => (
              <React.Fragment key={tag}>
                <span>{tag}</span>
                {i < blog.tags.length - 1 && <span aria-hidden="true">·</span>}
              </React.Fragment>
            ))}
          </div>
        )}

        {/* Related Articles (Guaranteed SSR Internal Cross-Linking) */}
        {(recommendedArticles.length > 0 || (blog.relatedSlugs && blog.relatedSlugs.length > 0)) && (
          <section className="pt-10 border-t border-zinc-200 dark:border-zinc-800 space-y-6">
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
                Explore Further on Cinema Desk
              </h2>
              <Link
                href="/blogs"
                className="text-xs uppercase tracking-[0.14em] font-semibold text-[#DC2626] hover:underline"
              >
                All Reviews →
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {recommendedArticles.length > 0
                ? recommendedArticles.map((rel) => (
                    <Link
                      key={rel.slug}
                      href={`/blogs/${rel.slug}`}
                      className="group p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] hover:border-[#DC2626]/60 transition-colors space-y-2"
                    >
                      <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                        <span className="text-[#DC2626] dark:text-red-400 font-semibold">
                          {rel.label}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{rel.readTime}</span>
                      </div>
                      <span className="block font-serif text-lg font-semibold text-zinc-950 dark:text-zinc-100 group-hover:text-[#DC2626] dark:group-hover:text-red-400 transition-colors leading-snug">
                        {rel.title}
                      </span>
                    </Link>
                  ))
                : blog.relatedSlugs?.map((relSlug) => (
                    <Link
                      key={relSlug}
                      href={`/blogs/${relSlug}`}
                      className="group p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] hover:border-[#DC2626]/60 transition-colors space-y-2"
                    >
                      <span className="block text-xs text-[#DC2626] dark:text-red-400 font-medium">
                        Next Feature
                      </span>
                      <span className="block font-serif text-lg font-semibold text-zinc-950 dark:text-zinc-100 group-hover:text-[#DC2626] dark:group-hover:text-red-400 transition-colors leading-snug">
                        {relSlug
                          .split('-')
                          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
                          .join(' ')}
                      </span>
                    </Link>
                  ))}
            </div>
          </section>
        )}

        {/* Live Reader Discussion Chat */}
        <BlogDiscussionChat blogSlug={blog.slug} blogTitle={blog.title} />
      </article>

      {quickEditOpen && (
        <QuickEditBlogModal
          blog={blog}
          onClose={() => setQuickEditOpen(false)}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
