import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import FeaturedProjectsSection from '@/src/components/portfolio/FeaturedProjectsSection';
import { listBlogs } from '@/src/lib/store';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

export const revalidate = 0;

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Cinema Desk – Movie Reviews, Box Office, OTT & Tech AI Radar',
  description:
    'Cinema Desk is an independent publication for verified movie reviews, Indian & global box office trackers, OTT & K-Drama guides, free cinema tools, and 2026 AI model benchmarks.',
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

export default function HomePage() {
  const allBlogs = listBlogs();
  const latestBlogs = allBlogs.slice(0, 9);
  const archiveBlogs = allBlogs.slice(9);

  const brandFaqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is Cinema Desk?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Cinema Desk is an independent digital publication founded by Full-Stack Engineer Dhaval covering original movie reviews, Indian and global box office trackers, OTT and K-Drama episode guides, interactive box office tools, and 2026 AI model reviews.',
        },
      },
      {
        '@type': 'Question',
        name: 'What tools and topics does Cinema Desk publish?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Cinema Desk publishes multi-perspective film reviews, verified box office Gross-to-Nett reports, a free Box Office Verdict Calculator and Live Release Countdown Hub (/tools), and a Tech & AI Model Release Radar (/tech) comparing Google Gemini 4, Anthropic Claude Sonnet 5.5, OpenAI GPT-6.2, DeepSeek-V4, Meta Llama 4, and xAI Grok 4.7.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is Cinema Desk a legal and independent review site?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes. Cinema Desk follows a strict zero-piracy and transparent fact-checking policy: all articles are written independently, official studio trailers and legal OTT links are used exclusively, and every rumour is labeled Confirmed, Reported, Unverified, or Debunked.',
        },
      },
    ],
  };

  return (
    <div className="space-y-20">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(brandFaqJsonLd) }}
      />

      {/* Hero Section */}
      <section className="relative min-h-[420px] md:min-h-[600px] overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white shadow-sm">
        {/* Desktop Background */}
        <img
          src="/bg/bg-2.png"
          alt="Cinema Desk — Independent Movie Reviews, Box Office & Tech AI Publication"
          className="absolute inset-0 w-full h-full object-cover hidden md:block"
        />

        {/* Mobile Background */}
        <img
          src="/bg/bg-4.jpg"
          alt="Cinema Desk — Independent Movie Reviews, Box Office & Tech AI Publication"
          className="absolute inset-0 w-full h-full object-cover block md:hidden"
        />

        {/* Content */}
        <div className="relative z-10 flex items-center h-full">
          <div className="px-6 md:px-12 lg:px-20 py-12 max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626] mb-3">
              Independent Publication · Founded by Dhaval
            </p>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-6xl font-medium leading-[1.02] tracking-tight text-zinc-950">
              Cinema Desk
              <span className="block text-2xl sm:text-3xl md:text-4xl text-zinc-800 mt-2">
                Movie Reviews, Box Office &amp; Tech AI Radar.
              </span>
            </h1>

            <p className="mt-4 text-sm sm:text-base md:text-lg leading-relaxed text-zinc-700 max-w-lg">
              <strong>Cinema Desk</strong> delivers verified movie reviews, live Indian &amp; global
              box office trackers, OTT &amp; K-Drama episode guides, 2026 AI model benchmarks, and
              full-stack engineering projects.
            </p>

            <div className="flex flex-wrap gap-3 mt-6 items-start">
              <Link
                href="/blogs"
                className="px-4 py-2.5 bg-[#DC2626] text-white hover:bg-red-700 transition-colors rounded-lg text-sm font-semibold w-fit shadow-md"
              >
                Read Cinema Desk
              </Link>

              <Link
                href="/tech"
                className="px-4 py-2.5 bg-zinc-950 text-white hover:bg-zinc-800 transition-colors rounded-lg text-sm font-semibold w-fit shadow-md"
              >
                Tech &amp; AI Radar
              </Link>

              <Link
                href="/projects"
                className="px-4 py-2.5 border border-zinc-300 bg-white/90 text-zinc-900 hover:bg-zinc-100 transition-colors rounded-lg text-sm font-semibold w-fit backdrop-blur-sm"
              >
                Engineering Projects
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Dec 12 Live Box Office Record Spotlight Strip */}
      <section className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#121214] px-6 py-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DC2626] dark:text-red-400">
            Dec 12 Box Office Record · Live Tracker
          </p>
          <p className="font-serif text-lg sm:text-xl font-semibold text-zinc-950 dark:text-white leading-snug">
            Avengers: Doomsday Smashes All-Time India Pre-Sales Record at ₹169 Cr &amp; 3.5M+ Tickets
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
            43,000+ India shows · English 71% / Hindi 22% / South 7% · Live IST &amp; EST countdowns + fan opening-weekend poll.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/doomsday-tracker"
            className="px-4 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white transition-colors text-xs uppercase tracking-[0.16em] font-semibold whitespace-nowrap"
          >
            Open Live Command Center →
          </Link>
          <Link
            href="/cinema-desk"
            className="px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors text-xs uppercase tracking-[0.16em] font-semibold whitespace-nowrap"
          >
            About Cinema Desk
          </Link>
        </div>
      </section>

      {/* Dual Editorial Hubs: Tech & AI Model Radar + Interactive Cinema Tools */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#121214] p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
              New · Tech &amp; AI Model Desk
            </p>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              2026 AI Model Releases, Pricing &amp; Reviews
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Track who shipped what—hands-on reviews and token pricing for Claude Sonnet 5.5,
              Google Gemini 4 Neon &amp; Carbon, OpenAI GPT-6.2 Astra, DeepSeek-V4, Llama 4, and Grok 4.7.
            </p>
          </div>
          <Link
            href="/tech"
            className="px-5 py-3 bg-[#DC2626] hover:bg-red-700 text-white transition-colors text-xs uppercase tracking-[0.16em] font-semibold whitespace-nowrap shrink-0 w-fit"
          >
            Explore Tech &amp; AI Radar →
          </Link>
        </div>

        <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#121214] p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
              Interactive Cinema Hub · Free Tools
            </p>
            <h2 className="font-serif text-2xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Box Office Calculator, Countdowns &amp; Fan Polls
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Crunch Gross-to-Nett Hit verdicts, check live IST/EST release timers for Tantara and
              Avengers: Doomsday, pick tonight’s watch in 3 clicks, or vote in live fan polls.
            </p>
          </div>
          <Link
            href="/tools"
            className="px-5 py-3 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity text-xs uppercase tracking-[0.16em] font-semibold whitespace-nowrap shrink-0 w-fit"
          >
            Open Interactive Tools →
          </Link>
        </div>
      </section>

      {/* Latest Original Articles from Cinema Desk */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
              Cinema Desk · Original Journalism
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950 dark:text-white">
              Latest Movie Reviews, OTT Guides &amp; Analysis
            </h2>
          </div>
          <Link
            href="/blogs"
            className="text-xs uppercase tracking-[0.18em] font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#DC2626] transition-colors whitespace-nowrap"
          >
            View All Articles →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {latestBlogs.map((blog) => (
            <Link
              key={blog._id}
              href={`/blogs/${blog.slug}`}
              className="group flex flex-col border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors overflow-hidden"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900">
                <img
                  src={blog.coverImage}
                  alt={blog.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="p-5 flex flex-col flex-grow justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                    <span className="text-[#DC2626] font-semibold">
                      {blog.subCategory || blog.category}
                    </span>
                    <span>·</span>
                    <span>{blog.readTime || '7 min read'}</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold leading-snug text-zinc-950 dark:text-white group-hover:text-[#DC2626] transition-colors line-clamp-2">
                    {blog.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed">
                    {blog.summary}
                  </p>
                </div>
                <div className="pt-2 text-xs font-semibold uppercase tracking-[0.16em] text-zinc-900 dark:text-zinc-200 group-hover:text-[#DC2626] transition-colors">
                  Read Full Article →
                </div>
              </div>
            </Link>
          ))}
        </div>

        {/* Complete Editorial Archive Index (Direct Crawl Paths for Every Guide & Review) */}
        {archiveBlogs.length > 0 && (
          <div className="border-t border-zinc-200 dark:border-zinc-800 pt-8 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
                More Guides, Reviews &amp; Fact-Checks From the Archive
              </p>
              <Link
                href="/blogs"
                className="text-xs font-semibold uppercase tracking-[0.14em] text-[#DC2626] hover:underline whitespace-nowrap"
              >
                Full Archive ({allBlogs.length}) →
              </Link>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 text-sm">
              {archiveBlogs.map((blog) => (
                <li key={blog._id} className="truncate">
                  <Link
                    href={`/blogs/${blog.slug}`}
                    className="text-zinc-700 dark:text-zinc-300 hover:text-[#DC2626] dark:hover:text-red-400 transition-colors"
                  >
                    <span className="text-[#DC2626] mr-1.5" aria-hidden="true">
                      →
                    </span>
                    {blog.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Featured Engineering Projects */}
      <FeaturedProjectsSection />

      {/* Editorial Transparency Strip */}
      <section className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
            Editorial Commitment
          </p>
          <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
            100% Original Reviews &amp; Official Legal Streaming Guides
          </h2>
          <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            Every review, trailer breakdown, and box office explainer is researched and written
            independently. We embed official studio trailers only and strictly avoid pirated links.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/about"
            className="px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-xs uppercase tracking-[0.16em] font-semibold text-zinc-900 dark:text-zinc-100 transition-colors"
          >
            About Our Desk
          </Link>
          <Link
            href="/privacy-policy"
            className="px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-xs uppercase tracking-[0.16em] font-semibold text-zinc-900 dark:text-zinc-100 transition-colors"
          >
            Privacy &amp; Terms
          </Link>
        </div>
      </section>
    </div>
  );
}