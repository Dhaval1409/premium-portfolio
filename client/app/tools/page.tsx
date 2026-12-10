import React from 'react';
import type { Metadata } from 'next';
import CinemaInteractiveHub from '@/src/components/tools/CinemaInteractiveHub';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Cinema Tools — Box Office Verdict Calculator, OTT Watch Picker & Live Countdowns',
  description:
    'Free interactive cinema tools: calculate Indian box office Gross-to-Nett & Hit/Blockbuster verdicts, convert OTT & K-drama release times (IST/EST/KST), pick what to watch tonight, and vote in live Dunesday & Game Awards 2026 polls.',
  keywords: [
    'Indian box office verdict calculator',
    'gross to nett calculator Bollywood',
    'what to watch tonight Netflix Prime JioHotstar',
    'Tantara Netflix release countdown IST',
    'The Game Awards 2026 live countdown India',
    'Avengers Doomsday countdown India',
  ],
  alternates: {
    canonical: `${SITE_URL}/tools`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/tools`,
    siteName: 'Cinema Desk',
    title: 'Cinema Desk Interactive Tools — Box Office Calculator, Countdowns & Watch Picker',
    description:
      'Calculate box office Hit/Blockbuster verdicts, track live OTT & Game Awards countdowns in IST/EST, and pick tonight’s movie or K-drama in 3 clicks.',
  },
};

export default function ToolsPage() {
  const webAppJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: 'Cinema Desk Interactive Tools & Watch Picker',
    url: `${SITE_URL}/tools`,
    applicationCategory: 'EntertainmentApplication',
    operatingSystem: 'All',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
  };

  return (
    <div className="space-y-10 pb-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppJsonLd) }}
      />

      <header className="space-y-3 border-b border-zinc-200 dark:border-zinc-800 pb-8 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
          Cinema Desk Interactive Desk
        </p>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white [text-wrap:balance]">
          Box Office Calculator, Live Countdowns &amp; Tonight’s Watch Picker
        </h1>
        <p className="text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Interactive tools built for moviegoers, K-drama trackers, and box office watchers—no
          login required. Crunch theatrical verdicts, convert exact IST/EST drop times, or vote in
          live December 2026 fan polls.
        </p>
      </header>

      <CinemaInteractiveHub />
    </div>
  );
}
