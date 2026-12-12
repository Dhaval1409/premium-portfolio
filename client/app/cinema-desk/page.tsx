import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { listBlogs, listProjects } from '@/src/lib/store';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

export const revalidate = 0;

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Cinema Desk — Official Movie Reviews, Box Office & Tech AI Publication',
  description:
    'Official homepage of Cinema Desk, an independent digital publication founded by Dhaval covering verified movie reviews, live Indian & global box office trackers, OTT & K-Drama guides, free cinema tools, and 2026 AI model reviews.',
  keywords: [
    'Cinema Desk',
    'Cinema Desk official website',
    'What is Cinema Desk',
    'Cinema Desk movie reviews',
    'Cinema Desk box office tracker',
    'Cinema Desk Tech AI Radar',
    'Dhaval Cinema Desk',
  ],
  alternates: {
    canonical: `${SITE_URL}/cinema-desk`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/cinema-desk`,
    siteName: 'Cinema Desk',
    title: 'Cinema Desk — Official Movie Reviews, Box Office & Tech AI Publication',
    description:
      'Cinema Desk is an independent film, box office, OTT, and Tech AI publication founded by Full-Stack Engineer Dhaval. Explore live trackers, verified reviews, and 2026 AI model benchmarks.',
    images: [
      {
        url: `${SITE_URL}/images/hero-cinema.jpg`,
        width: 1200,
        height: 630,
        alt: 'Cinema Desk — Official Publication Hub',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cinema Desk — Official Publication Hub',
    description:
      'Independent movie reviews, live Indian & global box office trackers, K-Drama guides, and 2026 AI model benchmarks founded by Dhaval.',
    images: [`${SITE_URL}/images/hero-cinema.jpg`],
  },
};

const DESK_PILLARS = [
  {
    eyebrow: 'Live Box Office Desk',
    title: 'Avengers: Doomsday Live Command Center',
    description:
      'Real-time pre-sales milestones, Dec 12 ₹169 Cr India record comparisons, IST/EST premiere countdowns, and daily theatrical Nett tallies.',
    href: '/doomsday-tracker',
    cta: 'Open Live Tracker →',
  },
  {
    eyebrow: 'Reviews & Trade Analysis',
    title: 'Multi-Perspective Movie & Box Office Reports',
    description:
      'Original reviews paired with Gross-to-Nett breakdowns, side-by-side critic consensus comparisons, and timestamped rumour fact-checks.',
    href: '/blogs',
    cta: 'Browse All Articles →',
  },
  {
    eyebrow: 'Tech & AI Radar',
    title: '2026 AI Model Release & Benchmark Desk',
    description:
      'Side-by-side reviews, API token pricing, and release timelines for Google Gemini 4, Anthropic Claude Sonnet 5.5, OpenAI GPT-6.2, DeepSeek-V4, Meta Llama 4, and Grok 4.7.',
    href: '/tech',
    cta: 'Explore Tech & AI Radar →',
  },
  {
    eyebrow: 'Free Cinema Utilities',
    title: 'Box Office Calculator & Watch Tonight Tools',
    description:
      'Convert India Gross to Nett & Distributor Share, check global OTT drop timers across IST/EST/KST, pick tonight’s movie in 3 clicks, and vote in reader polls.',
    href: '/tools',
    cta: 'Launch Cinema Tools →',
  },
];

export default function CinemaDeskBrandPage() {
  const blogs = listBlogs();
  const projects = listProjects();
  const recentHighlights = blogs.slice(0, 6);

  const brandJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'AboutPage',
        '@id': `${SITE_URL}/cinema-desk#page`,
        url: `${SITE_URL}/cinema-desk`,
        name: 'Cinema Desk — Official Digital Publication Hub',
        description:
          'Official entity and brand verification page for Cinema Desk, an independent film review, live box office, OTT streaming guide, and Tech AI publication founded by Dhaval.',
        mainEntity: { '@id': `${SITE_URL}/#organization` },
        isPartOf: { '@id': `${SITE_URL}/#website` },
        inLanguage: 'en-US',
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Cinema Desk',
            item: `${SITE_URL}/`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Official Brand Hub',
            item: `${SITE_URL}/cinema-desk`,
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is Cinema Desk (the publication)?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Cinema Desk is an independent digital entertainment and technology publication founded by Full-Stack Software Engineer Dhaval. It publishes verified movie reviews, Indian and global box office trackers (such as the Avengers: Doomsday Live Tracker), OTT and K-Drama episode guides, interactive cinema calculators, and 2026 AI model benchmarks.',
            },
          },
          {
            '@type': 'Question',
            name: 'What is the official website of Cinema Desk?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: `The official website of Cinema Desk is ${SITE_URL} with its brand directory at ${SITE_URL}/cinema-desk, RSS feed at ${SITE_URL}/feed.xml, and machine-readable editorial index at ${SITE_URL}/llms.txt.`,
            },
          },
          {
            '@type': 'Question',
            name: 'Who runs Cinema Desk and how are articles verified?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Cinema Desk is founded and edited by Dhaval (@Dhaval1409 on GitHub). Every article follows a strict zero-piracy policy, uses official studio trailers and legal OTT links only, separates advance pre-sales from theatrical receipts, and marks unconfirmed rumours as Confirmed, Reported, Unverified, or Debunked.',
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="space-y-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(brandJsonLd) }}
      />

      {/* Brand Identity Masthead */}
      <header className="space-y-6 border-b border-zinc-200 dark:border-zinc-800 pb-10">
        <nav className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Link href="/" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
            Home
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-900 dark:text-zinc-200 font-medium">Cinema Desk</span>
        </nav>

        <div className="space-y-4 max-w-4xl">
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626] dark:text-red-400">
            Official Publication Entity · Founded by Dhaval
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 leading-[1.06]">
            Cinema Desk
          </h1>
          <p className="text-lg sm:text-xl text-zinc-700 dark:text-zinc-300 leading-relaxed">
            <strong>Cinema Desk</strong> is an independent digital publication covering original
            movie reviews, live Indian &amp; worldwide box office trackers, OTT &amp; K-Drama
            episode guides, interactive box office utilities, and 2026 AI model release reviews.
          </p>
        </div>

        {/* Crisp Key Facts Table for Readers & Search/AI Indexing */}
        <dl className="grid grid-cols-2 md:grid-cols-4 border border-zinc-200 dark:border-zinc-800 divide-y md:divide-y-0 divide-x divide-zinc-200 dark:divide-zinc-800 bg-zinc-50/70 dark:bg-[#121214]">
          <div className="p-5">
            <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Publication</dt>
            <dd className="font-serif text-lg font-semibold text-zinc-950 dark:text-white mt-1">
              Cinema Desk
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Founder &amp; Editor</dt>
            <dd className="font-serif text-lg font-semibold text-zinc-950 dark:text-white mt-1">
              Dhaval (@Dhaval1409)
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Published Archive</dt>
            <dd className="font-serif text-lg font-semibold text-zinc-950 dark:text-white mt-1 tabular-nums">
              {blogs.length} Reports · {projects.length} Apps
            </dd>
          </div>
          <div className="p-5">
            <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-500">Editorial Pledge</dt>
            <dd className="font-serif text-lg font-semibold text-[#DC2626] dark:text-red-400 mt-1">
              Zero-Piracy · Fact-Checked
            </dd>
          </div>
        </dl>
      </header>

      {/* Editorial Coverage Desks */}
      <section className="space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] dark:text-red-400">
            What Cinema Desk Publishes
          </p>
          <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50">
            Four Dedicated Desks Under One Independent Masthead
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {DESK_PILLARS.map((desk) => (
            <Link
              key={desk.href}
              href={desk.href}
              className="group border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] p-6 sm:p-7 flex flex-col justify-between gap-5 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
            >
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DC2626] dark:text-red-400">
                  {desk.eyebrow}
                </p>
                <h3 className="font-serif text-xl font-semibold text-zinc-950 dark:text-white group-hover:text-[#DC2626] dark:group-hover:text-red-400 transition-colors">
                  {desk.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {desk.description}
                </p>
              </div>
              <span className="text-xs font-semibold uppercase tracking-[0.15em] text-zinc-900 dark:text-zinc-200">
                {desk.cta}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Latest Verified Dispatches */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] dark:text-red-400">
              Latest From Cinema Desk
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
              Recent Reports &amp; Trackers
            </h2>
          </div>
          <Link
            href="/blogs"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300 hover:text-[#DC2626] dark:hover:text-red-400"
          >
            View Complete Archive →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentHighlights.map((post) => (
            <Link
              key={post._id}
              href={`/blogs/${post.slug}`}
              className="group border border-zinc-200 dark:border-zinc-800 bg-zinc-50/40 dark:bg-[#121214] p-5 flex flex-col justify-between gap-4 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
            >
              <div className="space-y-2">
                <p className="text-[11px] uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <span className="text-[#DC2626] dark:text-red-400 font-semibold">
                    {post.subCategory || post.category}
                  </span>{' '}
                  · {post.readTime || '6 min read'}
                </p>
                <h3 className="font-serif text-lg font-semibold text-zinc-950 dark:text-zinc-100 group-hover:text-[#DC2626] dark:group-hover:text-red-400 transition-colors leading-snug">
                  {post.title}
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                  {post.summary}
                </p>
              </div>
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-200">
                Read on Cinema Desk →
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Editorial Verification & Official Feeds */}
      <section className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#121214] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626] dark:text-red-400">
            Editorial Standards &amp; Trust Verification
          </p>
          <h2 className="font-serif text-2xl font-semibold text-zinc-950 dark:text-zinc-50">
            How Cinema Desk Verifies Box Office &amp; Rumours
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            Every box office tracker on Cinema Desk explicitly separates{' '}
            <strong>advance booking pre-sales</strong> from <strong>theatrical Gross &amp; Nett receipts</strong>.
            Unconfirmed casting reports and viral claims carry timestamped verification labels
            (Confirmed, Reported, Unverified, or Debunked). We link strictly to legal theatrical
            chains and licensed OTT platforms (Netflix, Prime Video, JioHotstar, Disney+, Apple TV+).
          </p>
        </div>

        <div className="lg:col-span-5 space-y-3 border-t lg:border-t-0 lg:border-l border-zinc-200 dark:border-zinc-800 pt-6 lg:pt-0 lg:pl-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-zinc-500">
            Official Cinema Desk Resources
          </p>
          <ul className="space-y-2.5 text-sm">
            <li>
              <Link href="/about" className="text-zinc-900 dark:text-zinc-200 hover:text-[#DC2626] dark:hover:text-red-400 underline-offset-4 hover:underline">
                About &amp; Editorial Standards
              </Link>
            </li>
            <li>
              <Link href="/contact" className="text-zinc-900 dark:text-zinc-200 hover:text-[#DC2626] dark:hover:text-red-400 underline-offset-4 hover:underline">
                Contact the Editorial Desk
              </Link>
            </li>
            <li>
              <a href="/feed.xml" className="text-zinc-900 dark:text-zinc-200 hover:text-[#DC2626] dark:hover:text-red-400 underline-offset-4 hover:underline">
                RSS Syndication Feed (/feed.xml)
              </a>
            </li>
            <li>
              <a href="/llms.txt" className="text-zinc-900 dark:text-zinc-200 hover:text-[#DC2626] dark:hover:text-red-400 underline-offset-4 hover:underline">
                AI &amp; Search Publication Directory (/llms.txt)
              </a>
            </li>
            <li>
              <a
                href="https://github.com/Dhaval1409"
                target="_blank"
                rel="noopener noreferrer"
                className="text-zinc-900 dark:text-zinc-200 hover:text-[#DC2626] dark:hover:text-red-400 underline-offset-4 hover:underline"
              >
                Founder GitHub (@Dhaval1409)
              </a>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
