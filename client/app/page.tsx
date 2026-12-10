import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import FeaturedProjectsSection from '@/src/components/portfolio/FeaturedProjectsSection';
import { listBlogs } from '@/src/lib/store';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

export const revalidate = 0;

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  alternates: {
    canonical: `${SITE_URL}/`,
  },
};

export default function HomePage() {
  const allBlogs = listBlogs();
  const latestBlogs = allBlogs.slice(0, 9);
  const archiveBlogs = allBlogs.slice(9);

  return (
    <div className="space-y-20">
      {/* Hero Section */}
      <section className="relative min-h-[420px] md:min-h-[600px] overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white shadow-sm">
        {/* Desktop Background */}
        <img
          src="/bg/bg-2.png"
          alt="Full-Stack Engineering Portfolio and Cinema Desk Hero"
          className="absolute inset-0 w-full h-full object-cover hidden md:block"
        />

        {/* Mobile Background */}
        <img
          src="/bg/bg-4.jpg"
          alt="Full-Stack Engineering Portfolio and Cinema Desk Hero"
          className="absolute inset-0 w-full h-full object-cover block md:hidden"
        />

        {/* Content */}
        <div className="relative z-10 flex items-center h-full">
          <div className="px-6 md:px-12 lg:px-20 py-12 max-w-xl">
            <h1 className="font-serif text-3xl sm:text-4xl md:text-6xl font-medium leading-[0.98] tracking-tight text-zinc-950">
              Crafting high-performance
              <br />
              web experiences.
            </h1>

            <p className="mt-4 text-sm sm:text-base md:text-lg leading-relaxed text-zinc-700 max-w-xs sm:max-w-md">
              Full-Stack Engineer building clean React and Next.js architectures—paired with our
              independent Cinema Desk for original movie reviews, OTT guides, and box office analysis.
            </p>

            <div className="flex flex-wrap gap-3 mt-6 items-start">
              <Link
                href="/blogs"
                className="px-4 py-2.5 bg-[#DC2626] text-white hover:bg-red-700 transition-colors rounded-lg text-sm font-semibold w-fit shadow-md"
              >
                Explore Cinema Desk
              </Link>

              <Link
                href="/projects"
                className="px-4 py-2.5 bg-zinc-950 text-white hover:bg-zinc-800 transition-colors rounded-lg text-sm font-semibold w-fit shadow-md"
              >
                View My Work
              </Link>

              <Link
                href="/contact"
                className="px-4 py-2.5 border border-zinc-300 bg-white/90 text-zinc-900 hover:bg-zinc-100 transition-colors rounded-lg text-sm font-semibold w-fit backdrop-blur-sm"
              >
                Get In Touch
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Tools & Polls Callout */}
      <section className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#121214] p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
            Interactive Cinema Hub · Free Tools
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-zinc-950 dark:text-white">
            Box Office Verdict Calculator, Live Release Countdowns &amp; Watch Picker
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Crunch Gross-to-Nett Hit verdicts, check exact IST/EST timers for The Game Awards 2026,
            Tantara, and Avengers: Doomsday, pick tonight’s movie in 3 clicks, or vote in Dunesday polls.
          </p>
        </div>
        <Link
          href="/tools"
          className="px-5 py-3 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 hover:opacity-90 transition-opacity text-xs uppercase tracking-[0.16em] font-semibold whitespace-nowrap shrink-0 w-fit"
        >
          Open Interactive Tools →
        </Link>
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