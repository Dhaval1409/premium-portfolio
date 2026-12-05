'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { BlogPost } from '@/src/types';
import { fetchBlogBySlugFromFirestore } from '@/src/lib/firestoreData';
import CinematicImage from '@/src/components/blog/CinematicImage';
import ArticleAdminActions from '@/src/components/blog/ArticleAdminActions';
import BlogDiscussionChat from '@/src/components/blog/BlogDiscussionChat';
import {
  EpisodeTracker,
  GalleryLightbox,
} from '@/src/components/blog/ArticleInteractiveModules';

export default function FirestoreArticleReader({ slug }: { slug: string }) {
  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    fetchBlogBySlugFromFirestore(slug)
      .then((found) => {
        if (active) setBlog(found);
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
      <div className="-mx-6 -my-12 px-6 py-24 bg-[#0A0A0A] text-zinc-400 min-h-screen flex items-center justify-center">
        <div className="text-xs uppercase tracking-[0.2em]">Loading Story…</div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="-mx-6 -my-12 px-6 py-24 bg-[#0A0A0A] text-zinc-100 min-h-screen flex items-center justify-center">
        <div className="max-w-md text-center space-y-4">
          <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
            404 · Story Not Found
          </div>
          <h1 className="font-serif text-3xl font-bold text-white">
            This article could not be found
          </h1>
          <p className="text-sm text-zinc-400">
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

  const blocks = blog.content
    .split(/\n\n+/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className="-mx-6 -my-12 px-6 py-12 bg-[#0A0A0A] text-zinc-100 min-h-screen">
      <article className="max-w-4xl mx-auto space-y-12">
        <nav className="flex items-center justify-between text-xs text-zinc-400 border-b border-zinc-800/80 pb-4">
          <Link href="/blogs" className="hover:text-red-400 transition-colors font-medium">
            ← Back to Cinema Desk
          </Link>
          <ArticleAdminActions slug={blog.slug} />
        </nav>

        <header className="space-y-5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
            <span className="text-red-500 font-semibold uppercase tracking-widest">
              {blog.subCategory || blog.category}
            </span>
            <span>·</span>
            <span className="tabular-nums">
              {new Date(blog.publishedAt || new Date()).toLocaleDateString('en-US', {
                month: 'long',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <span>·</span>
            <span className="tabular-nums">{blog.readTime}</span>
            {blog.rating && (
              <>
                <span>·</span>
                <span className="text-white font-semibold tabular-nums">
                  Rating {blog.rating}
                </span>
              </>
            )}
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight">
            {blog.title}
          </h1>

          <p className="text-lg text-zinc-300 leading-relaxed">{blog.summary}</p>
        </header>

        <div className="aspect-[16/9] overflow-hidden border border-zinc-800 bg-zinc-950">
          <CinematicImage
            src={blog.coverImage}
            alt={blog.title}
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-5 text-zinc-200 leading-8 text-base sm:text-lg">
          {blocks.map((block, idx) =>
            block.startsWith('### ') ? (
              <h2
                key={idx}
                className="font-serif text-2xl sm:text-3xl font-bold text-white pt-6 border-t border-zinc-800"
              >
                {block.replace(/^###\s+/, '')}
              </h2>
            ) : (
              <p key={idx}>{block}</p>
            )
          )}
        </div>

        {blog.reviewerComparisons && blog.reviewerComparisons.length > 0 && (
          <section className="space-y-4 pt-8 border-t border-zinc-800">
            <h2 className="font-serif text-2xl font-bold text-white">Reviewer Comparison</h2>
            <div className="overflow-x-auto border border-zinc-800 bg-[#141416]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="p-4">Reviewer</th>
                    <th className="p-4">Attributed Summary</th>
                    <th className="p-4">Verdict</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {blog.reviewerComparisons.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-4 font-semibold text-white">
                        {item.reviewerName}
                        {item.channel && (
                          <div className="text-xs font-normal text-zinc-400">{item.channel}</div>
                        )}
                      </td>
                      <td className="p-4 text-zinc-300">{item.opinion}</td>
                      <td className="p-4 text-red-400 font-semibold">{item.verdict}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {blog.episodes && blog.episodes.length > 0 && (
          <EpisodeTracker episodes={blog.episodes} />
        )}

        {blog.castMembers && blog.castMembers.length > 0 && (
          <section className="space-y-5 pt-8 border-t border-zinc-800">
            <h2 className="font-serif text-2xl font-bold text-white">Cast &amp; Characters</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {blog.castMembers.map((member, idx) => (
                <div key={idx} className="bg-[#141416] border border-zinc-800 overflow-hidden">
                  <div className="aspect-[4/3] bg-zinc-900 overflow-hidden">
                    <CinematicImage
                      src={member.actorImage || '/images/hero-cinema.jpg'}
                      alt={member.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 space-y-1">
                    <div className="font-serif text-lg font-bold text-white">{member.name}</div>
                    {member.characterName && (
                      <div className="text-xs uppercase tracking-wider text-red-400">
                        as {member.characterName}
                      </div>
                    )}
                    {member.description && (
                      <p className="text-xs text-zinc-400 pt-1">{member.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {blog.galleryImages && blog.galleryImages.length > 0 && (
          <GalleryLightbox images={blog.galleryImages} />
        )}

        {blog.whereToWatch && blog.whereToWatch.length > 0 && (
          <section className="space-y-4 pt-8 border-t border-zinc-800">
            <h2 className="font-serif text-2xl font-bold text-white">Where to Watch</h2>
            <div className="overflow-x-auto border border-zinc-800 bg-[#141416]">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-800 text-xs uppercase tracking-wider text-zinc-400">
                  <tr>
                    <th className="p-4">Platform</th>
                    <th className="p-4">Region</th>
                    <th className="p-4">Availability</th>
                    <th className="p-4">Verified</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/80">
                  {blog.whereToWatch.map((item, idx) => (
                    <tr key={idx}>
                      <td className="p-4 font-semibold text-white">{item.platform}</td>
                      <td className="p-4 text-zinc-300">{item.region}</td>
                      <td className="p-4 text-zinc-200">{item.availability}</td>
                      <td className="p-4 text-zinc-400 tabular-nums">{item.lastVerified}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        <BlogDiscussionChat blogSlug={blog.slug} blogTitle={blog.title} />
      </article>
    </div>
  );
}
