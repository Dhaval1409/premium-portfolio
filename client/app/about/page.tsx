import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'About Cinema Desk — Editorial Standards, Founder & Methodology',
  description:
    'About Cinema Desk: founded by Full-Stack Engineer Dhaval to deliver original movie reviews, verified Indian & global box office analysis, K-Drama guides, and 2026 AI model benchmarks under strict zero-piracy standards.',
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/about`,
    title: 'About Cinema Desk — Editorial Standards & Founder',
    description:
      'Meet the founder, fact-checking workflow, and transparent review methodology behind Cinema Desk.',
  },
};

export default function AboutPage() {
  const aboutJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Cinema Desk',
    url: `${SITE_URL}/about`,
    mainEntity: {
      '@type': 'NewsMediaOrganization',
      name: 'Cinema Desk',
      url: `${SITE_URL}/`,
      founder: {
        '@type': 'Person',
        name: 'Dhaval',
        jobTitle: 'Founder, Editor-in-Chief & Full-Stack Software Engineer',
        sameAs: ['https://github.com/Dhaval1409'],
      },
      publishingPrinciples: `${SITE_URL}/about#editorial-standards`,
    },
  };

  return (
    <article className="max-w-4xl mx-auto space-y-12 text-zinc-800 dark:text-zinc-200">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(aboutJsonLd) }}
      />

      {/* Header */}
      <header className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
          About Cinema Desk · Editorial &amp; Trust Policy
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-tight">
          What Is Cinema Desk? Independent Reviews, Box Office &amp; AI Tech Analysis.
        </h1>
        <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          <strong className="text-zinc-950 dark:text-white">Cinema Desk</strong> is an independent
          digital publication founded by Full-Stack Engineer{' '}
          <strong className="text-zinc-950 dark:text-white">Dhaval</strong>—combining honest movie
          criticism, transparent box office tracking, Asian drama guides, and hands-on 2026 AI model
          reviews without clickbait or pirated links.
        </p>
      </header>

      {/* Who We Are — Named Founder & E-E-A-T */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
          Founder &amp; Editorial Ownership
        </h2>
        <p className="leading-relaxed">
          Cinema Desk is founded, engineered, and edited by{' '}
          <strong className="text-zinc-950 dark:text-white">Dhaval</strong>, a Gujarat-based
          Full-Stack Software Engineer specializing in Next.js, TypeScript, and AI systems, with
          open-source work published publicly on{' '}
          <a
            href="https://github.com/Dhaval1409"
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#DC2626] font-semibold hover:underline"
          >
            GitHub (@Dhaval1409)
          </a>
          . Every feature, interactive calculator, and review on Cinema Desk is researched and
          maintained in-house so readers always know who stands behind the verdict.
        </p>
        <p className="leading-relaxed">
          Whether tracking daily advance ticket sales for major theatrical tentpoles, reviewing new
          Netflix and Prime Video K-Dramas, or benchmarking newly released AI models like Claude
          Sonnet 5.5, Google Gemini 4 Neon, and OpenAI GPT-6.2, our goal is simple: give readers
          accurate, source-checked answers in plain English on the very first read.
        </p>
      </section>

      {/* What We Cover */}
      <section className="space-y-6">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
          What Cinema Desk Covers
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2">
            <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
              Movie, Trailer &amp; OTT Reviews
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              In-depth theatrical and streaming reviews spanning Hindi, Tamil, Malayalam, Telugu,
              and Hollywood releases—paired with critic comparisons, strengths, shortcomings, and a
              clear final verdict.
            </p>
          </div>
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2">
            <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
              Box Office Tracking &amp; Free Tools
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Transparent explainers on Gross vs. Nett vs. Distributor Share plus our interactive{' '}
              <Link href="/tools" className="text-[#DC2626] font-medium hover:underline">
                Cinema Desk Tools Hub
              </Link>{' '}
              featuring a Box Office Verdict Calculator, live release countdowns, and fan polls.
            </p>
          </div>
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2">
            <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
              Tech &amp; AI Model Desk
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Dedicated{' '}
              <Link href="/tech" className="text-[#DC2626] font-medium hover:underline">
                AI Model Release Radar
              </Link>{' '}
              comparing release dates, per-million token API pricing, and real developer coding
              verdicts across Google, Anthropic, OpenAI, DeepSeek, Meta, and xAI.
            </p>
          </div>
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2">
            <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
              K-Drama &amp; Rumour Fact-Checks
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Episode-by-episode Asian drama schedules alongside a transparent Rumour Desk that
              tags claims explicitly as Confirmed, Reported, Unverified, or Debunked.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Standards & Policy Compliance */}
      <section id="editorial-standards" className="space-y-4 scroll-mt-24">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
          Fact-Checking, Corrections &amp; Zero-Piracy Policy
        </h2>
        <ul className="space-y-3 list-disc pl-5 text-sm sm:text-base leading-relaxed">
          <li>
            <strong className="text-zinc-950 dark:text-white">100% Original Analysis:</strong> Every
            review, AI benchmark summary, and box office breakdown is researched and written
            independently—never scraped or copied from third-party outlets.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Strict Zero-Piracy Policy:</strong>{' '}
            We link exclusively to licensed theatres and official streaming platforms (Netflix,
            Prime Video, JioHotstar, Disney+). We never host or link to pirated streams or torrents.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Pre-Sales vs. Theatrical Clarity:</strong>{' '}
            Advance ticket pre-sales are always clearly separated from official post-release box
            office totals so readers are never misled by inflated social media posters.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Timestamped Updates &amp; Corrections:</strong>{' '}
            When censor ratings, OTT release dates, box office tallies, or AI model API prices
            change, we update the article promptly with the exact verification date.
          </li>
        </ul>
      </section>

      {/* CTA */}
      <section className="p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
            Corrections, Review Requests or Press Inquiries?
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Reach Dhaval and the Cinema Desk editorial inbox directly via our Contact page.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 shrink-0">
          <Link
            href="/contact"
            className="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
          >
            Contact Us
          </Link>
          <Link
            href="/tech"
            className="px-5 py-2.5 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
          >
            Tech &amp; AI Radar
          </Link>
        </div>
      </section>
    </article>
  );
}
