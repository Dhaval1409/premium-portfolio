import React from 'react';
import Link from 'next/link';

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#0D0D0F] text-zinc-600 dark:text-zinc-400 mt-16 transition-colors">
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-zinc-200 dark:border-zinc-800/80">
          {/* Brand & Editorial Statement */}
          <div className="md:col-span-5 space-y-3">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 font-serif text-xl font-bold tracking-tight text-zinc-950 dark:text-white"
            >
              <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-zinc-950 dark:bg-[#0A0A0A] border-2 border-[#DC2626] text-white text-xs font-serif font-bold tracking-tighter">
                CD
              </span>
              <span>Cinema Desk</span>
            </Link>
            <p className="text-sm leading-relaxed text-zinc-600 dark:text-zinc-400 max-w-md">
              An independent publication founded by Dhaval delivering original movie reviews, live
              box office trackers, K-Drama episode guides, and 2026 AI model benchmarks.
            </p>
            <p className="text-xs leading-relaxed text-zinc-500 dark:text-zinc-500 max-w-md">
              Editorial Policy: All reviews and AI audits are independently written with zero piracy
              links and timestamped fact-checks.
            </p>
          </div>

          {/* Editorial Navigation */}
          <div className="md:col-span-3 space-y-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-950 dark:text-zinc-100">
              Explore
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/doomsday-tracker"
                  className="font-medium text-[#DC2626] dark:text-red-400 hover:underline transition-colors"
                >
                  Avengers: Doomsday Live Tracker
                </Link>
              </li>
              <li>
                <Link
                  href="/blogs"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  All Articles
                </Link>
              </li>
              <li>
                <Link
                  href="/tech"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Tech &amp; AI Model Radar
                </Link>
              </li>
              <li>
                <Link
                  href="/tools"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Box Office &amp; Cinema Tools
                </Link>
              </li>
              <li>
                <Link
                  href="/blogs?category=drama"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  K-Drama &amp; C-Drama Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/projects"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Engineering Projects
                </Link>
              </li>
            </ul>
          </div>

          {/* Mandatory Publisher & Legal Pages */}
          <div className="md:col-span-4 space-y-3">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-950 dark:text-zinc-100">
              Publication &amp; Trust
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  href="/cinema-desk"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Cinema Desk — Official Brand Hub
                </Link>
              </li>
              <li>
                <Link
                  href="/about"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  About Cinema Desk &amp; Standards
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Contact Editorial Desk
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy-policy"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/disclaimer"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Disclaimer &amp; Terms of Use
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/Dhaval1409"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-zinc-950 dark:hover:text-white transition-colors"
                >
                  Founder GitHub (@Dhaval1409)
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© {year} Cinema Desk. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-5">
            <Link href="/about" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              Contact
            </Link>
            <Link href="/privacy-policy" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              Privacy Policy
            </Link>
            <Link href="/disclaimer" className="hover:text-zinc-900 dark:hover:text-zinc-200 transition-colors">
              Disclaimer &amp; Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
