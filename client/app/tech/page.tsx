import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import AIModelRadar from '@/src/components/tech/AIModelRadar';
import { listBlogs } from '@/src/lib/store';
import { AI_MODEL_CATALOG } from '@/src/lib/aiModelsData';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

export const revalidate = 0;

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Tech & AI Model Desk (2026): Release Dates, Benchmarks & Reviews — Cinema Desk',
  description:
    'Independent AI model tracker and reviews: Google Gemini 4 Neon, Carbon & Hydrogen, Anthropic Claude Sonnet 5.5 & Opus 5.5, OpenAI GPT-6.2 Astra & Sol, DeepSeek-V4, Meta Llama 4, and xAI Grok 4.7 compared by release date, pricing, and real coding quality.',
  keywords: [
    'AI Model Releases 2026',
    'Claude Sonnet 5.5 Review',
    'Gemini 4 Neon Review',
    'GPT-6.2 Astra Review',
    'DeepSeek V4 Benchmark',
    'Best AI Model for Coding December 2026',
  ],
  alternates: {
    canonical: `${SITE_URL}/tech`,
  },
  openGraph: {
    title: 'Tech & AI Model Desk (2026) — Release Dates, Benchmarks & Reviews',
    description:
      'Compare Gemini 4 Neon, Claude Sonnet 5.5, GPT-6.2 Astra, DeepSeek-V4, Meta Llama 4, and Grok 4.7 side by side with verified API pricing and real developer verdicts.',
    url: `${SITE_URL}/tech`,
    type: 'website',
  },
};

export default function TechAndAIHubPage() {
  const techBlogs = listBlogs().filter((b) => b.category === 'tech');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Tech & AI Model Desk — Release Radar & Independent Reviews',
    url: `${SITE_URL}/tech`,
    description:
      'Live 2026 AI model release tracker, pricing matrix, and hands-on reviews across Google, Anthropic, OpenAI, DeepSeek, Meta, and xAI.',
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: AI_MODEL_CATALOG.map((model, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: `${model.lab} ${model.name} (${model.releaseDate})`,
        url: `${SITE_URL}/blogs/${model.reviewSlug}`,
      })),
    },
  };

  return (
    <div className="max-w-6xl mx-auto space-y-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Editorial Masthead */}
      <header className="border-b border-zinc-200 dark:border-zinc-800 pb-8 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
          Tech &amp; AI Desk · Model Release Radar · Updated Dec 11, 2026
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-zinc-950 dark:text-white leading-[1.05]">
          AI Models, Releases &amp; Real Benchmarks.
        </h1>
        <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-3xl leading-relaxed">
          Every major AI launch tracked in one clean desk—who shipped which model, exact release
          dates, real per-million token costs, and honest hands-on verdicts across{' '}
          <strong className="text-zinc-900 dark:text-zinc-100">Google Gemini 4</strong>,{' '}
          <strong className="text-zinc-900 dark:text-zinc-100">Anthropic Claude 5.5</strong>,{' '}
          <strong className="text-zinc-900 dark:text-zinc-100">OpenAI GPT-6.2</strong>,{' '}
          <strong className="text-zinc-900 dark:text-zinc-100">DeepSeek-V4</strong>,{' '}
          <strong className="text-zinc-900 dark:text-zinc-100">Meta Llama 4</strong>, and{' '}
          <strong className="text-zinc-900 dark:text-zinc-100">xAI Grok 4.7</strong>.
        </p>
      </header>

      {/* Interactive Radar + Quick Picker */}
      <AIModelRadar />

      {/* Tech & AI In-Depth Reviews Grid */}
      <section className="space-y-8 pt-6 border-t border-zinc-200 dark:border-zinc-800">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
              In-Depth Model Reviews &amp; Comparisons
            </p>
            <h2 className="font-serif text-3xl font-bold text-zinc-950 dark:text-white">
              Latest Tech &amp; AI Desk Articles ({techBlogs.length})
            </h2>
          </div>
          <Link
            href="/blogs?category=tech"
            className="text-xs uppercase tracking-[0.16em] font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#DC2626] transition-colors whitespace-nowrap"
          >
            Filter Inside Main Blog →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {techBlogs.map((blog) => (
            <Link
              key={blog._id}
              href={`/blogs/${blog.slug}`}
              className="group flex flex-col border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors overflow-hidden"
            >
              <div className="aspect-[16/9] w-full overflow-hidden bg-zinc-950">
                <img
                  src={blog.coverImage}
                  alt={blog.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex flex-col flex-grow justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-zinc-500 dark:text-zinc-400">
                    <span className="text-[#DC2626] font-semibold">
                      {blog.subCategory || 'Tech & AI'}
                    </span>
                    {blog.rating && (
                      <>
                        <span>·</span>
                        <span className="text-zinc-900 dark:text-zinc-100 font-semibold tabular-nums">
                          {blog.rating}
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-xl font-bold leading-snug text-zinc-950 dark:text-white group-hover:text-[#DC2626] transition-colors line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {blog.summary}
                  </p>
                </div>
                <div className="pt-2 flex items-center justify-between text-xs text-zinc-500">
                  <span className="tabular-nums">{blog.readTime}</span>
                  <span className="font-semibold uppercase tracking-[0.14em] text-zinc-900 dark:text-zinc-200 group-hover:text-[#DC2626]">
                    Read Review →
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
