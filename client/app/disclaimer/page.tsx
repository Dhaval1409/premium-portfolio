import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Disclaimer & Terms of Use',
  description:
    'Editorial disclaimer, strict anti-piracy policy, copyright/DMCA notice procedure, affiliate disclosure, and terms of use for Cinema Desk.',
  alternates: {
    canonical: `${SITE_URL}/disclaimer`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/disclaimer`,
    title: 'Disclaimer & Terms of Use | Cinema Desk',
    description:
      'Editorial disclaimer, zero-piracy policy, copyright notice procedure, and terms of use for Cinema Desk.',
  },
};

export default function DisclaimerPage() {
  return (
    <article className="max-w-4xl mx-auto space-y-10 text-zinc-800 dark:text-zinc-200">
      <header className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
          Editorial &amp; Legal Notice
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-tight">
          Disclaimer &amp; Terms of Use
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Last Updated: December 5, 2026
        </p>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          All content published on Premium Portfolio &amp; Cinema Desk is provided in good faith for
          general entertainment, editorial review, and educational technology purposes only. Please
          review the disclosures and terms below before relying on information or participating in
          reader discussions.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          1. Movie Reviews &amp; Editorial Opinion Disclaimer
        </h2>
        <p className="leading-relaxed">
          All movie reviews, OTT recommendations, drama episode recaps, and ratings published on
          this site represent the subjective critical opinions of our editorial team. Film criticism
          is inherently personal; our scores and verdicts are meant to inform readers and spark
          healthy cinema conversation—not to serve as definitive statements of fact about any
          artist, studio, or production house.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          2. Strict Zero-Piracy &amp; Official Trailers Only Policy
        </h2>
        <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-2 text-sm leading-relaxed">
          <p className="font-semibold text-zinc-950 dark:text-white">
            We do not promote, host, or link to pirated movies or copyrighted downloads.
          </p>
          <p>
            Premium Portfolio &amp; Cinema Desk strictly opposes digital piracy. All &ldquo;Where to
            Watch&rdquo; sections direct viewers solely to legal theatrical releases and licensed
            streaming platforms (such as Netflix, Amazon Prime Video, JioHotstar, SonyLIV, Apple
            TV+, and official VOD stores). All embedded videos are official trailers or promotional
            teasers hosted on official YouTube channels.
          </p>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          3. Box Office Figures, Release Dates &amp; Rumours Accuracy
        </h2>
        <p className="leading-relaxed">
          Box office collection estimates, production budgets, theatrical runtimes, and OTT release
          dates can change frequently as studios and distributors update schedules. While we strive
          to verify numbers carefully and distinguish confirmed studio announcements from industry
          speculation (via explicit status tags on our Rumour Desk), we make no warranty regarding
          the absolute completeness or real-time accuracy of trade estimates.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          4. Copyright, Fair Use &amp; DMCA Takedown Policy
        </h2>
        <p className="leading-relaxed">
          All original text, editorial copy, design layouts, and custom illustrations published on
          this website are the intellectual property of Premium Portfolio &amp; Cinema Desk unless
          otherwise noted. Film titles, studio names, trademarks, and official promotional trailers
          belong to their respective copyright owners and are referenced strictly for commentary,
          criticism, news reporting, and informational purposes under applicable fair-use principles.
        </p>
        <p className="leading-relaxed">
          If you are a copyright owner or authorized representative and believe any media or text on
          this site infringes your rights, please notify us via our{' '}
          <Link href="/contact" className="text-[#DC2626] underline underline-offset-4">
            Contact Us
          </Link>{' '}
          page with the specific URL and ownership details. Valid takedown or attribution requests
          are reviewed and acted upon promptly within 48 hours.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          5. Advertising &amp; Affiliate Disclosure
        </h2>
        <p className="leading-relaxed">
          To keep our independent reviews and engineering resources free for all readers, this
          website may display third-party advertisements (including Google AdSense) and may
          occasionally include clearly identified affiliate links to legal streaming services, books,
          or cinema accessories. If you purchase or subscribe through an affiliate link, we may earn
          a small commission at no additional cost to you. Advertising and affiliate relationships
          never influence our review scores or editorial verdicts.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          6. External Links Disclaimer
        </h2>
        <p className="leading-relaxed">
          Our articles may link to external websites such as official studio pages, YouTube
          trailers, ticketing portals, or streaming services. While we aim to link only to reputable
          and safe resources, we have no control over the content, privacy practices, or availability
          of third-party websites.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          7. Terms of Use &amp; Reader Community Guidelines
        </h2>
        <p className="leading-relaxed">
          By accessing this website and participating in article discussion threads, you agree to:
        </p>
        <ul className="list-disc pl-5 space-y-2 leading-relaxed">
          <li>
            Keep comments respectful and relevant to cinema, television, gaming, or web engineering.
          </li>
          <li>
            Refrain from posting spam, hate speech, harassment, adult content, phishing links, or
            pirated download/streaming links.
          </li>
          <li>
            Not scrape, copy, or commercially republish our full articles without prior written
            permission.
          </li>
        </ul>
        <p className="leading-relaxed">
          We reserve the right to remove any reader comment that violates these guidelines without
          prior notice. For any legal, editorial, or terms inquiries, please visit our{' '}
          <Link href="/contact" className="text-[#DC2626] underline underline-offset-4">
            Contact Us
          </Link>{' '}
          page or review our{' '}
          <Link href="/privacy-policy" className="text-[#DC2626] underline underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>
      </section>
    </article>
  );
}
