'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';

type ChartMode = 'gross' | 'tickets' | 'language';
type CountdownRegion = 'india' | 'global';

interface BarRow {
  label: string;
  sublabel: string;
  valueText: string;
  percent: number;
  highlight?: boolean;
}

const CHART_DATA: Record<ChartMode, { heading: string; footnote: string; rows: BarRow[] }> = {
  gross: {
    heading: 'All-Time India Advance Booking Gross (₹ Crore · Incl. Blocked Seats)',
    footnote: 'Dec 12, 2026 trade tracking places Avengers: Doomsday #1 all-time in India pre-sales.',
    rows: [
      {
        label: 'Avengers: Doomsday (2026)',
        sublabel: 'New All-Time #1 · Dec 12 Live (5 Days Out)',
        valueText: '₹169 Cr',
        percent: 100,
        highlight: true,
      },
      {
        label: 'Dhurandhar: The Revenge (2026)',
        sublabel: 'Previous All-Time India Pre-Sales Record',
        valueText: '₹165 Cr',
        percent: 97.6,
      },
      {
        label: 'Avengers: Endgame (2019)',
        sublabel: 'Former Hollywood India Benchmark',
        valueText: '₹112 Cr',
        percent: 66.3,
      },
      {
        label: 'Jawan (2023)',
        sublabel: 'Bollywood Opening Advance Benchmark',
        valueText: '₹104 Cr',
        percent: 61.5,
      },
    ],
  },
  tickets: {
    heading: 'India Advance Tickets Sold (Millions)',
    footnote: 'Across 41,000–43,000+ scheduled shows nationwide in English, Hindi, Tamil & Telugu.',
    rows: [
      {
        label: 'Avengers: Doomsday (2026)',
        sublabel: '43,000+ Shows · IMAX 3D, 4DX, Dolby & 2D',
        valueText: '3.5M+',
        percent: 100,
        highlight: true,
      },
      {
        label: 'Dhurandhar: The Revenge (2026)',
        sublabel: 'All-India Pre-Release Ticket Benchmark',
        valueText: '3.2M',
        percent: 91.4,
      },
      {
        label: 'Avengers: Endgame (2019)',
        sublabel: 'Peak MCU Phase 3 Advance Run',
        valueText: '2.5M',
        percent: 71.4,
      },
      {
        label: 'Jawan (2023)',
        sublabel: 'National Chain & Mass Circuit Run',
        valueText: '2.4M',
        percent: 68.6,
      },
    ],
  },
  language: {
    heading: 'India Advance Booking Revenue Share by Language (Dec 12)',
    footnote: 'Premium English IMAX/4DX formats lead gross revenue; dubbed circuits accelerate into release week.',
    rows: [
      {
        label: 'English (IMAX 3D / 4DX / Dolby / 2D)',
        sublabel: 'Metro Sell-Outs · Mumbai, Delhi-NCR, Bengaluru, Hyderabad',
        valueText: '71%',
        percent: 71,
        highlight: true,
      },
      {
        label: 'Hindi (Dubbed)',
        sublabel: 'Rapid Tier-1 & Tier-2 Multiplex Expansion',
        valueText: '22%',
        percent: 22,
      },
      {
        label: 'Tamil & Telugu (Dubbed)',
        sublabel: 'Chennai, Hyderabad & South Fan Shows',
        valueText: '7%',
        percent: 7,
      },
    ],
  },
};

const POLL_OPTIONS = [
  { id: '180-200', label: '₹180–200 Cr (Huge Hollywood Record)', baseVotes: 312 },
  { id: '200-250', label: '₹200–250 Cr (All-Time Opening Weekend)', baseVotes: 684 },
  { id: '250-plus', label: '₹250 Cr+ (Historic Uncharted Territory)', baseVotes: 519 },
];

const MILESTONES = [
  { date: 'Dec 6', metric: '₹75 Cr', note: 'Early IMAX & metro pre-sales explode' },
  { date: 'Dec 10', metric: '₹160 Cr', note: '3.1M+ tickets · CBFC U/A 13+ zero cuts' },
  { date: 'Dec 12', metric: '₹169 Cr', note: 'All-Time #1 India Record · 3.5M+ tickets', current: true },
  { date: 'Dec 14', metric: 'Premiere', note: 'LA World Premiere & first reactions' },
  { date: 'Dec 17', metric: 'Day 1', note: 'India theatrical run & live Nett tally' },
];

// India release: Thursday Dec 17, 2026 00:00 IST = Dec 16, 2026 18:30:00 UTC
const INDIA_TARGET_MS = Date.UTC(2026, 11, 16, 18, 30, 0);
// US/Global release: Friday Dec 18, 2026 00:00 EST = Dec 18, 2026 05:00:00 UTC
const GLOBAL_TARGET_MS = Date.UTC(2026, 11, 18, 5, 0, 0);

const POLL_STORAGE_KEY = 'cinema_desk_doomsday_weekend_poll_v1';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  launched: boolean;
}

function computeTimeLeft(targetMs: number, nowMs: number): TimeLeft {
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, launched: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return { days, hours, minutes, seconds, launched: false };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export default function DoomsdayLiveTracker({ compact = false }: { compact?: boolean }) {
  const [chartMode, setChartMode] = useState<ChartMode>('gross');
  const [region, setRegion] = useState<CountdownRegion>('india');
  const [nowMs, setNowMs] = useState<number | null>(null);
  const [selectedVote, setSelectedVote] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const initTimer = window.setTimeout(() => {
      setNowMs(Date.now());
      try {
        const saved = window.localStorage.getItem(POLL_STORAGE_KEY);
        if (saved && POLL_OPTIONS.some((o) => o.id === saved)) {
          setSelectedVote(saved);
        }
      } catch {
        // Ignore storage access errors in restricted iframes
      }
    }, 0);

    const interval = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);

    return () => {
      window.clearTimeout(initTimer);
      window.clearInterval(interval);
    };
  }, []);

  const targetMs = region === 'india' ? INDIA_TARGET_MS : GLOBAL_TARGET_MS;
  const countdown = nowMs !== null ? computeTimeLeft(targetMs, nowMs) : null;

  const activeChart = CHART_DATA[chartMode];

  const handleVote = (optionId: string) => {
    setSelectedVote(optionId);
    try {
      window.localStorage.setItem(POLL_STORAGE_KEY, optionId);
    } catch {
      // Ignore storage errors
    }
  };

  const totalVotes =
    POLL_OPTIONS.reduce((sum, opt) => sum + opt.baseVotes, 0) + (selectedVote ? 1 : 0);

  const handleCopyShareCard = async () => {
    const picked = POLL_OPTIONS.find((o) => o.id === selectedVote);
    const lines = [
      'Avengers: Doomsday Live Box Office Flash (Dec 12, 2026) — Cinema Desk',
      '• India Pre-Sales: ₹167–169 Cr Gross (NEW All-Time #1 Record, beats Dhurandhar 2)',
      '• Tickets Booked: 3.3M–3.5M+ across 43,000+ shows (EN 71% · HI 22% · TA/TE 7%)',
      '• Global Pre-Sales Pace: $350M–$400M+ ahead of Dec 17 (India) / Dec 18 (Global)',
      picked ? `• My India 4-Day Opening Prediction: ${picked.label}` : '',
      'Live Countdown & Tracker: https://premium-portfolio-d9z7.vercel.app/doomsday-tracker',
    ].filter(Boolean);

    const text = lines.join('\n');
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 3000);
      }
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      aria-label="Avengers: Doomsday Live Box Office Command Center"
      className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111113] transition-colors"
    >
      {/* Top Masthead Bar */}
      <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-zinc-50/70 dark:bg-[#151518]">
        <div className="space-y-1">
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DC2626] dark:text-red-400">
            Cinema Desk Live Box Office Ledger · Updated Dec 12, 2026
          </p>
          <h2 className="font-serif text-xl sm:text-2xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
            Avengers: Doomsday — Record Pre-Sales Command Center
          </h2>
        </div>

        {/* Region Countdown Switch */}
        <div className="inline-flex border border-zinc-200 dark:border-zinc-700 bg-white dark:bg-[#0D0D0F] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setRegion('india')}
            className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
              region === 'india'
                ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            India · Dec 17
          </button>
          <button
            type="button"
            onClick={() => setRegion('global')}
            className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
              region === 'global'
                ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            US &amp; Global · Dec 18
          </button>
        </div>
      </div>

      {/* Live Countdown Row */}
      <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="space-y-0.5">
          <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
            {region === 'india'
              ? 'Countdown to First Public Shows in India (Thursday, Dec 17 · 00:00 IST)'
              : 'Countdown to US & Worldwide Theatrical Launch (Friday, Dec 18 · 00:00 EST)'}
          </p>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Official theatrical worldwide receipts start counting at premiere; all figures below are verified advance pre-sales.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-3 sm:gap-5 shrink-0 tabular-nums">
          {countdown?.launched ? (
            <div className="col-span-4 text-sm font-semibold uppercase tracking-widest text-[#DC2626] dark:text-red-400">
              Now Playing in Theatres
            </div>
          ) : (
            <>
              <div className="text-left md:text-right">
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-white leading-none">
                  {countdown ? pad2(countdown.days) : '--'}
                </div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mt-1">Days</div>
              </div>
              <div className="text-left md:text-right">
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-white leading-none">
                  {countdown ? pad2(countdown.hours) : '--'}
                </div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mt-1">Hrs</div>
              </div>
              <div className="text-left md:text-right">
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-white leading-none">
                  {countdown ? pad2(countdown.minutes) : '--'}
                </div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mt-1">Min</div>
              </div>
              <div className="text-left md:text-right">
                <div className="font-serif text-2xl sm:text-3xl font-semibold text-[#DC2626] dark:text-red-400 leading-none">
                  {countdown ? pad2(countdown.seconds) : '--'}
                </div>
                <div className="text-[10px] uppercase tracking-[0.18em] text-zinc-500 mt-1">Sec</div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 4 Headline Verified Figures */}
      <dl className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 divide-x divide-zinc-200 dark:divide-zinc-800 border-b border-zinc-200 dark:border-zinc-800">
        <div className="p-5 space-y-1">
          <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
            India Pre-Sales (Dec 12)
          </dt>
          <dd className="font-serif text-2xl sm:text-3xl font-semibold text-[#DC2626] dark:text-red-400 tabular-nums">
            ₹169 Cr
          </dd>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            All-Time #1 India Record
          </p>
        </div>

        <div className="p-5 space-y-1">
          <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
            Tickets Booked
          </dt>
          <dd className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-white tabular-nums">
            3.5M+
          </dd>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 tabular-nums">
            Across 43,000+ India Shows
          </p>
        </div>

        <div className="p-5 space-y-1">
          <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
            India Weekend Pace
          </dt>
          <dd className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-white tabular-nums">
            ₹200 Cr+
          </dd>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            4-Day Frame · Dec 17–20
          </p>
        </div>

        <div className="p-5 space-y-1">
          <dt className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
            Global Pre-Sales
          </dt>
          <dd className="font-serif text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-white tabular-nums">
            $350M–$400M+
          </dd>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Tracking Ahead of Dec 18
          </p>
        </div>
      </dl>

      {/* Interactive Record Race Comparison */}
      <div className="p-6 border-b border-zinc-200 dark:border-zinc-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              {activeChart.heading}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
              {activeChart.footnote}
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Box office comparison views"
            className="inline-flex border border-zinc-200 dark:border-zinc-700 bg-zinc-50 dark:bg-[#0D0D0F] self-start"
          >
            {(
              [
                { id: 'gross', label: '₹ Gross Race' },
                { id: 'tickets', label: 'Tickets Sold' },
                { id: 'language', label: 'Language Split' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={chartMode === tab.id}
                onClick={() => setChartMode(tab.id)}
                className={`px-3 py-1.5 text-[11px] uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                  chartMode === tab.id
                    ? 'bg-[#DC2626] text-white'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {activeChart.rows.map((row) => (
            <div key={row.label} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-4 text-xs">
                <div className="min-w-0">
                  <span
                    className={`font-semibold ${
                      row.highlight
                        ? 'text-zinc-950 dark:text-white'
                        : 'text-zinc-800 dark:text-zinc-200'
                    }`}
                  >
                    {row.label}
                  </span>
                  <span className="text-zinc-500 dark:text-zinc-400 ml-2 hidden sm:inline">
                    {row.sublabel}
                  </span>
                </div>
                <span
                  className={`font-semibold tabular-nums shrink-0 ${
                    row.highlight
                      ? 'text-[#DC2626] dark:text-red-400'
                      : 'text-zinc-900 dark:text-zinc-200'
                  }`}
                >
                  {row.valueText}
                </span>
              </div>
              <div className="w-full h-2.5 bg-zinc-100 dark:bg-zinc-800 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${
                    row.highlight
                      ? 'bg-[#DC2626]'
                      : 'bg-zinc-400 dark:bg-zinc-600'
                  }`}
                  style={{ width: `${row.percent}%` }}
                />
              </div>
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400 sm:hidden">
                {row.sublabel}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Chronological Milestone Strip */}
      <div className="px-6 py-5 border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50/50 dark:bg-[#141416]">
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400 mb-3">
          Daily Box Office Milestone Timeline
        </p>
        <ol className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          {MILESTONES.map((step) => (
            <li
              key={step.date}
              className={`pt-2.5 border-t-2 ${
                step.current
                  ? 'border-[#DC2626]'
                  : 'border-zinc-200 dark:border-zinc-800'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span
                  className={`text-[11px] uppercase tracking-wider font-semibold tabular-nums ${
                    step.current
                      ? 'text-[#DC2626] dark:text-red-400'
                      : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  {step.date}
                </span>
                <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-100 tabular-nums">
                  {step.metric}
                </span>
              </div>
              <p className="text-[11px] text-zinc-600 dark:text-zinc-400 mt-1 leading-snug">
                {step.note}
              </p>
            </li>
          ))}
        </ol>
      </div>

      {/* Interactive Prediction Poll + 1-Click Shareable Flash Card */}
      <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-100">
              Reader Box Office Poll: India 4-Day Opening Weekend?
            </h3>
            <span className="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums shrink-0">
              {totalVotes.toLocaleString('en-US')} votes
            </span>
          </div>

          <div className="space-y-2">
            {POLL_OPTIONS.map((opt) => {
              const count = opt.baseVotes + (selectedVote === opt.id ? 1 : 0);
              const pct = Math.round((count / totalVotes) * 100);
              const isPicked = selectedVote === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleVote(opt.id)}
                  className={`w-full text-left border px-3.5 py-2.5 transition-colors cursor-pointer ${
                    isPicked
                      ? 'border-[#DC2626] bg-red-50/60 dark:bg-red-950/20'
                      : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600 bg-white dark:bg-[#0E0E10]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      {opt.label}
                    </span>
                    <span className="font-semibold tabular-nums text-zinc-700 dark:text-zinc-300 shrink-0">
                      {selectedVote ? `${pct}%` : 'Vote'}
                    </span>
                  </div>
                  {selectedVote && (
                    <div className="w-full h-1.5 bg-zinc-100 dark:bg-zinc-800 mt-2 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isPicked ? 'bg-[#DC2626]' : 'bg-zinc-400 dark:bg-zinc-600'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Shareable WhatsApp / X Verdict Box & Cross Links */}
        <div className="lg:col-span-5 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#151518] p-4 space-y-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DC2626] dark:text-red-400">
            Share Today’s Record Flash
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
            Copy a verified Dec 12 box office summary (with your poll pick and live tracker link) ready to paste into WhatsApp, X, Reddit, or Discord movie groups.
          </p>
          <button
            type="button"
            onClick={handleCopyShareCard}
            className="w-full px-4 py-2.5 bg-zinc-950 hover:bg-zinc-800 dark:bg-zinc-100 dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-xs uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer"
          >
            {copied ? 'Copied Dec 12 Flash Card' : 'Copy Shareable Update'}
          </button>

          <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex flex-wrap gap-x-4 gap-y-2 text-xs">
            {compact ? (
              <Link
                href="/doomsday-tracker"
                className="font-semibold text-[#DC2626] dark:text-red-400 hover:underline"
              >
                Open Fullscreen Live Hub →
              </Link>
            ) : (
              <Link
                href="/blogs/avengers-doomsday-worldwide-collection-till-now-ticket-sales-tracker"
                className="font-semibold text-[#DC2626] dark:text-red-400 hover:underline"
              >
                Read Full Dec 12 Analysis →
              </Link>
            )}
            <Link
              href="/tools"
              className="text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:underline"
            >
              Gross-to-Nett Calculator →
            </Link>
            <Link
              href="/blogs/avengers-doomsday-cast-runtime-dunesday-dune-3-clash-guide"
              className="text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:underline"
            >
              Cast &amp; Dunesday Clash →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
