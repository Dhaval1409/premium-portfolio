import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'About Us',
  description:
    'Learn about the independent editorial team, review methodology, full-stack engineering background, and strict zero-piracy standards behind Cinema Desk.',
  alternates: {
    canonical: `${SITE_URL}/about`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/about`,
    title: 'About Us | Cinema Desk',
    description:
      'Meet the editorial and full-stack engineering desk behind Cinema Desk movie reviews, OTT guides, and projects.',
  },
};

export default function AboutPage() {
  return (
    <article className="max-w-4xl mx-auto space-y-12 text-zinc-800 dark:text-zinc-200">
      {/* Header */}
      <header className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
          About The Publication
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-tight">
          Independent Cinema Criticism, OTT Guides &amp; Full-Stack Craft
        </h1>
        <p className="text-lg leading-relaxed text-zinc-600 dark:text-zinc-400">
          Premium Portfolio &amp; Cinema Desk brings together clean web engineering and thoughtful,
          original entertainment journalism—built for readers who value honest analysis over clickbait.
        </p>
      </header>

      {/* Who We Are */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
          Who Writes &amp; Runs This Site
        </h2>
        <p className="leading-relaxed">
          This platform is founded and maintained by a Gujarat-based Full-Stack Software Engineer and
          lifelong film enthusiast specializing in modern React, Next.js, and cloud-backed web
          architectures. What began as an engineering portfolio quickly grew into an independent
          digital magazine dedicated to covering Indian cinema, Hollywood blockbusters, pan-India
          theatrical releases, streaming premieres, and Asian dramas with clarity and depth.
        </p>
        <p className="leading-relaxed">
          Every article published on Cinema Desk is researched, drafted, and edited in-house with a
          focus on storytelling craft, directorial vision, musical scoring, technical presentation,
          and audience reception. We believe readers deserve structured, spoiler-respectful reviews
          and transparent trade analysis rather than recycled press releases or sensationalized rumours.
        </p>
      </section>

      {/* What We Cover */}
      <section className="space-y-6">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
          What You Will Find Here
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2">
            <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
              Movie &amp; OTT Reviews
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              In-depth theatrical and streaming reviews spanning Hindi, Tamil, Malayalam, Telugu,
              Marathi, and international releases—complete with strengths, shortcomings, and a clear
              final verdict.
            </p>
          </div>
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2">
            <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
              Trailer Breakdowns &amp; News
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Frame-by-frame analyses of official teasers, theatrical format guides (IMAX vs Dolby),
              and verified release-calendar announcements backed by official studio channels.
            </p>
          </div>
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2">
            <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
              K-Drama &amp; C-Drama Guides
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Episode-by-episode trackers, character dynamics, soundtrack highlights, and legal
              streaming platform availability for global drama fans.
            </p>
          </div>
          <div className="p-6 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2">
            <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
              Box Office &amp; Fact-Checked Rumours
            </h3>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
              Transparent explainers on how theatrical collections work, paired with a dedicated
              Rumour Desk that clearly labels unconfirmed industry chatter vs official updates.
            </p>
          </div>
        </div>
      </section>

      {/* Editorial Standards & Policy Compliance */}
      <section className="space-y-4">
        <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
          Our Editorial &amp; Content Standards
        </h2>
        <ul className="space-y-3 list-disc pl-5 text-sm sm:text-base leading-relaxed">
          <li>
            <strong className="text-zinc-950 dark:text-white">100% Original Analysis:</strong> Every
            review, guide, and box office commentary is independently authored. We do not scrape,
            copy-paste, or republish articles from third-party outlets.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Zero Piracy Policy:</strong> We
            strictly support filmmakers, distributors, and licensed streaming services. We never
            publish, host, or link to pirated movies, torrent sites, or unauthorized downloads.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Official Trailers &amp; Fair Use:</strong>{' '}
            Video embeds on this site come strictly from official YouTube channels of studios and
            distributors. Stills and editorial references are used solely for criticism, commentary,
            and journalism.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Honest Scoring Methodology:</strong>{' '}
            Our 5-point rating scale evaluates screenplay structure, performances, direction,
            cinematography, sound/music, and overall emotional or entertainment payoff—never
            influenced by paid promotions.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Transparent Corrections:</strong> If
            cast credits, runtime details, or box office figures change after publication, we update
            the article promptly to keep information accurate for readers.
          </li>
        </ul>
      </section>

      {/* CTA */}
      <section className="p-6 sm:p-8 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] flex flex-col sm:flex-row sm:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
            Have a Review Request, Feedback, or Collaboration Idea?
          </h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Reach out to our editorial desk directly via our Contact page or explore our latest
            cinema coverage.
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
            href="/blogs"
            className="px-5 py-2.5 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-[0.16em] font-semibold transition-colors"
          >
            Read Cinema Desk
          </Link>
        </div>
      </section>
    </article>
  );
}
