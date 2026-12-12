import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import DoomsdayLiveTracker from '@/src/components/blog/DoomsdayLiveTracker';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

export const revalidate = 0;

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Avengers: Doomsday Live Box Office Tracker (Dec 12): ₹169 Cr India Record & Global Pre-Sales',
  description:
    'Live Avengers: Doomsday box office command center updated December 12, 2026: ₹167–169 Cr all-time India pre-sales record, 3.5M+ tickets across 43,000+ shows, English/Hindi/South language split, IST/EST premiere countdown, and $350M–$400M+ global tracking.',
  keywords: [
    'Avengers Doomsday live box office tracker',
    'Avengers Doomsday collection till now',
    'Avengers Doomsday advance booking India Dec 12',
    'Avengers Doomsday ticket sales count',
    'Avengers Doomsday worldwide collection',
    'Cinema Desk box office tracker',
  ],
  alternates: {
    canonical: `${SITE_URL}/doomsday-tracker`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/doomsday-tracker`,
    siteName: 'Cinema Desk',
    title: 'Avengers: Doomsday Live Box Office Tracker (Dec 12) — ₹169 Cr All-Time India Record',
    description:
      'Interactive Dec 12 box office dashboard: live IST/EST countdown, ₹169 Cr India advance record race vs Dhurandhar 2 & Endgame, language split, and opening weekend poll.',
    images: [
      {
        url: `${SITE_URL}/images/doomsday-collection-banner.jpg`,
        width: 1200,
        height: 630,
        alt: 'Avengers: Doomsday Live Box Office Tracker — Cinema Desk',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Avengers: Doomsday Live Box Office Tracker (Dec 12): ₹169 Cr Record',
    description:
      '3.5M+ India tickets across 43,000+ shows, ₹169 Cr all-time record, live premiere countdown, and global pre-sales radar on Cinema Desk.',
    images: [`${SITE_URL}/images/doomsday-collection-banner.jpg`],
  },
};

const DOOMSDAY_RELATED_READS = [
  {
    href: '/blogs/avengers-doomsday-worldwide-collection-till-now-ticket-sales-tracker',
    eyebrow: 'Full Dec 12 Report',
    title: 'Avengers: Doomsday Collection Till Now (Dec 12 Live): ₹169 Cr All-Time India Record & 3.5M+ Tickets',
    summary:
      'Complete day-by-day trade breakdown, CBFC U/A 13+ clearance impact, fake-$500M poster debunking, and FAQs.',
  },
  {
    href: '/blogs/avengers-doomsday-cast-runtime-dunesday-dune-3-clash-guide',
    eyebrow: 'Complete Pre-Release Guide',
    title: 'Official 150-Minute Runtime, Full Cast & The Historic ‘Dunesday’ IMAX Clash Explained',
    summary:
      'Robert Downey Jr. as Doctor Doom, Fantastic Four & X-Men lineup, and the Dec 18 showdown against Dune: Part Three.',
  },
  {
    href: '/blogs/how-indian-box-office-collections-work-gross-nett-share-explained',
    eyebrow: 'Box Office Explainer',
    title: 'How Indian Box Office Collections Work: Gross vs Nett vs Distributor Share Explained',
    summary:
      'Understand GST deductions, blocked seats, and Hit/Blockbuster ROI formulas before Thursday Day 1 numbers drop.',
  },
];

export default function DoomsdayTrackerPage() {
  const structuredData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'LiveBlogPosting',
        '@id': `${SITE_URL}/doomsday-tracker#liveblog`,
        headline:
          'Avengers: Doomsday Live Box Office Tracker (Dec 12, 2026): ₹169 Cr All-Time India Pre-Sales Record',
        description:
          'Verified live advance booking and worldwide box office tracker for Marvel Studios’ Avengers: Doomsday ahead of its Dec 17 India and Dec 18 global theatrical release.',
        url: `${SITE_URL}/doomsday-tracker`,
        coverageStartTime: '2026-12-06T06:00:00+05:30',
        coverageEndTime: '2027-01-15T23:59:00+05:30',
        datePublished: '2026-12-10T09:15:00.000Z',
        dateModified: '2026-12-12T04:00:00.000Z',
        author: { '@id': `${SITE_URL}/#founder` },
        publisher: { '@id': `${SITE_URL}/#organization` },
        image: `${SITE_URL}/images/doomsday-collection-banner.jpg`,
        liveBlogUpdate: [
          {
            '@type': 'BlogPosting',
            headline: 'Dec 12 Record Flash: ₹167–169 Cr India Gross Surpasses Dhurandhar: The Revenge',
            datePublished: '2026-12-12T04:00:00.000Z',
            articleBody:
              'Avengers: Doomsday crossed ₹167–169 Crore Gross (including blocked seats) and 3.3M–3.5M+ advance tickets across 41,000–43,000+ India shows (English 71%, Hindi 22%, Tamil & Telugu 7%).',
          },
          {
            '@type': 'BlogPosting',
            headline: 'Dec 10 Update: Crosses ₹160 Cr & 3.1M+ Tickets; CBFC Clears U/A 13+ With Zero Cuts',
            datePublished: '2026-12-10T09:15:00.000Z',
            articleBody:
              'India advance bookings crossed ₹150–160 Cr Gross and 3.1M+ tickets a full week before release alongside CBFC U/A 13+ clearance.',
          },
        ],
      },
      {
        '@type': 'FAQPage',
        mainEntity: [
          {
            '@type': 'Question',
            name: 'What is Avengers: Doomsday India advance booking collection on December 12, 2026?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'As of December 12, 2026, Avengers: Doomsday has reached ₹167–169 Crore Gross (including blocked seats) with 3.3M–3.5M+ tickets booked across 41,000–43,000+ shows in India, surpassing Dhurandhar: The Revenge for the all-time India pre-sales record.',
            },
          },
          {
            '@type': 'Question',
            name: 'Has Avengers: Doomsday started its theatrical worldwide collection yet?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'No. Public screenings open Thursday, December 17, 2026 in India and Friday, December 18, 2026 in the United States and worldwide (following the Dec 14 LA World Premiere). All figures through Dec 16 are advance ticket pre-sales.',
            },
          },
        ],
      },
    ],
  };

  return (
    <div className="space-y-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      {/* Editorial Header */}
      <header className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <nav className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
          <Link href="/" className="hover:text-zinc-950 dark:hover:text-white transition-colors">
            Cinema Desk
          </Link>
          <span aria-hidden="true">/</span>
          <span className="text-zinc-900 dark:text-zinc-200 font-medium">
            Avengers: Doomsday Live Tracker
          </span>
        </nav>

        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626] dark:text-red-400">
          Box Office Command Center · Updated Dec 12, 2026
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 leading-[1.08] max-w-4xl text-balance">
          Avengers: Doomsday Live Box Office &amp; India Pre-Sales Tracker
        </h1>
        <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-3xl">
          Track verified December 12 record advance bookings (<strong>₹167–169 Cr Gross</strong> &amp;{' '}
          <strong>3.5M+ tickets</strong>), live IST &amp; EST premiere countdowns, language-wise
          demand, and opening weekend benchmarks before Day 1 theatrical tallies start on Thursday,
          December 17.
        </p>
      </header>

      {/* Main Interactive Hub */}
      <DoomsdayLiveTracker />

      {/* Verification Note + Related Editorial Coverage */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#DC2626] dark:text-red-400">
              Complete Doomsday Coverage
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
              Deep-Dive Reports &amp; Box Office Guides
            </h2>
          </div>
          <Link
            href="/tools"
            className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300 hover:text-[#DC2626] dark:hover:text-red-400 transition-colors"
          >
            Open Box Office Verdict Calculator →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {DOOMSDAY_RELATED_READS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="group border border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#121214] p-6 flex flex-col justify-between gap-4 hover:border-zinc-400 dark:hover:border-zinc-600 transition-colors"
            >
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DC2626] dark:text-red-400">
                  {item.eyebrow}
                </p>
                <h3 className="font-serif text-lg font-semibold text-zinc-950 dark:text-zinc-100 group-hover:text-[#DC2626] dark:group-hover:text-red-400 transition-colors leading-snug">
                  {item.title}
                </h3>
                <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.summary}
                </p>
              </div>
              <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-200">
                Read Report →
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
