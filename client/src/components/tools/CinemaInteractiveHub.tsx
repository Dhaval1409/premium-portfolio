'use client';

import React, { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';

const POLLS_STORAGE_KEY = 'cinemadesk_fan_polls_v1';
const POLLS_CHANGE_EVENT = 'cinemadesk-fan-polls-change';

function subscribePolls(callback: () => void) {
  if (typeof window === 'undefined') return () => {};
  window.addEventListener('storage', callback);
  window.addEventListener(POLLS_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener(POLLS_CHANGE_EVENT, callback);
  };
}

function getPollsSnapshot(): string {
  try {
    return window.localStorage.getItem(POLLS_STORAGE_KEY) ?? '{}';
  } catch {
    return '{}';
  }
}

function getPollsServerSnapshot(): string {
  return '{}';
}

type ActiveTab = 'calculator' | 'countdown' | 'picker' | 'polls';
type TimeZoneKey = 'IST' | 'EST' | 'PT' | 'GMT' | 'KST';

interface ReleaseCountdownItem {
  id: string;
  title: string;
  platform: string;
  targetIso: string;
  slug: string;
  note: string;
}

const UPCOMING_COUNTDOWNS: ReleaseCountdownItem[] = [
  {
    id: 'tga-2026',
    title: 'The Game Awards 2026 Live Stream',
    platform: 'YouTube · Twitch · Disney+',
    targetIso: '2026-12-11T00:30:00.000Z',
    slug: 'the-game-awards-2026-live-stream-time-ist-gta-6-nominations-trailers-guide',
    note: 'GTA 6 (9 nominations) + Witcher 4 & major world premiere trailers',
  },
  {
    id: 'tantara-p1',
    title: 'Tantara Part 1 (Episodes 1–8)',
    platform: 'Netflix Global',
    targetIso: '2026-12-11T08:00:00.000Z',
    slug: 'tantara-netflix-release-time-ist-est-all-22-episodes-weekly-schedule',
    note: 'Song Hye-kyo & Gong Yoo’s 22-episode period drama debuts',
  },
  {
    id: 'prahaar-netflix',
    title: 'Prahaar: The Untold Story of Ujjwal Nikam',
    platform: 'Netflix India & Global',
    targetIso: '2026-12-11T08:00:00.000Z',
    slug: 'prahaar-ujjwal-nikam-netflix-release-time-rajkummar-rao-wamiqa-gabbi-cast-story',
    note: 'Rajkummar Rao & Wamiqa Gabbi 26/11 courtroom thriller',
  },
  {
    id: 'sacred-jewel-ep3',
    title: 'Sacred Jewel Episode 3 & Gift Episode 3',
    platform: 'Prime Video · Netflix',
    targetIso: '2026-12-12T13:40:00.000Z',
    slug: 'sacred-jewel-netflix-or-prime-video-episode-3-4-release-date-time-schedule',
    note: 'Weekend K-drama double drop (Ahn Bo-hyun & Kim Woo-bin)',
  },
  {
    id: 'doomsday-india',
    title: 'Avengers: Doomsday (India Early Release)',
    platform: 'Theatres / IMAX 3D / 4DX',
    targetIso: '2026-12-17T00:30:00.000Z',
    slug: 'avengers-doomsday-worldwide-collection-till-now-ticket-sales-tracker',
    note: '₹160 Cr+ India pre-sales & 3.1M+ tickets already sold',
  },
  {
    id: 'dune-part-three',
    title: 'Dune: Part Three ("Dunesday")',
    platform: '3-Week IMAX Exclusive & Theatres',
    targetIso: '2026-12-18T05:00:00.000Z',
    slug: 'dune-part-three-box-office-tracking-imax-exclusivity-2026-record',
    note: 'Denis Villeneuve’s sci-fi finale tracking $85M–$101M US debut',
  },
  {
    id: 'king-srk',
    title: 'King (Shah Rukh Khan & Suhana Khan)',
    platform: 'Theatres Worldwide',
    targetIso: '2026-12-24T00:30:00.000Z',
    slug: 'king-2026-shah-rukh-khan-christmas-release-cast-budget-box-office-preview',
    note: 'Christmas Eve clash with Dada & King 100',
  },
];

const TIMEZONE_IANA: Record<TimeZoneKey, { iana: string; label: string }> = {
  IST: { iana: 'Asia/Kolkata', label: 'India (IST)' },
  EST: { iana: 'America/New_York', label: 'US East (EST)' },
  PT: { iana: 'America/Los_Angeles', label: 'US West (PT)' },
  GMT: { iana: 'Europe/London', label: 'UK (GMT)' },
  KST: { iana: 'Asia/Seoul', label: 'Korea (KST)' },
};

interface WatchRecommendation {
  id: string;
  title: string;
  platform: 'Netflix' | 'Prime Video' | 'JioHotstar' | 'Theatres';
  mood: 'thriller' | 'comedy' | 'kdrama' | 'spectacle';
  format: 'movie' | 'series';
  rating: string;
  pitch: string;
  slug: string;
}

const WATCH_CATALOG: WatchRecommendation[] = [
  {
    id: 'rec-panchayat',
    title: 'Panchayat Season 5',
    platform: 'Prime Video',
    mood: 'comedy',
    format: 'series',
    rating: '4.1 / 5',
    pitch: 'Warm Phulera rural humor as Banrakas takes the chair and Sachivji faces his MBA crossroads.',
    slug: 'panchayat-season-5-review-prime-video-ending-explained-phulera-verdict',
  },
  {
    id: 'rec-scene',
    title: 'Scene (2026)',
    platform: 'Netflix',
    mood: 'comedy',
    format: 'movie',
    rating: '4.2 / 5',
    pitch: 'Suriya, Naslen & Nazriya deliver madcap crime-comedy chaos in Jithu Madhavan’s ₹265 Cr smash.',
    slug: 'scene-movie-review-ott-netflix-suriya-naslen-nazriya',
  },
  {
    id: 'rec-omitb',
    title: 'Only Murders in the Building Season 6',
    platform: 'JioHotstar',
    mood: 'comedy',
    format: 'series',
    rating: '4.3 / 5',
    pitch: 'Charles, Oliver & Mabel take their murder podcast to misty London to untangle a Cinda Canning twist.',
    slug: 'only-murders-in-the-building-season-6-jiohotstar-london-mystery-guide',
  },
  {
    id: 'rec-bouma',
    title: 'Bouma (2026)',
    platform: 'Netflix',
    mood: 'thriller',
    format: 'movie',
    rating: '3.9 / 5',
    pitch: 'Atmospheric Kerala monsoon horror-thriller that just landed on Netflix today (Dec 10).',
    slug: 'bouma-netflix-malayalam-horror-thriller-review-cast-ott-release-guide',
  },
  {
    id: 'rec-prahaar',
    title: 'Prahaar: The Untold Story of Ujjwal Nikam',
    platform: 'Netflix',
    mood: 'thriller',
    format: 'movie',
    rating: 'Drops Dec 11',
    pitch: 'Rajkummar Rao & Wamiqa Gabbi headline a gripping 26/11 courtroom thriller dropping tomorrow.',
    slug: 'prahaar-ujjwal-nikam-netflix-release-time-rajkummar-rao-wamiqa-gabbi-cast-story',
  },
  {
    id: 'rec-vrushakarma',
    title: 'Vrushakarma (2026)',
    platform: 'Theatres',
    mood: 'thriller',
    format: 'movie',
    rating: '3.6 / 5',
    pitch: 'Naga Chaitanya & Sukumar’s eerie 5,000-year-old Vizag cave prophecy thriller crossing ₹42 Cr WW.',
    slug: 'vrushakarma-2026-movie-review-naga-chaitanya-box-office-collection-verdict',
  },
  {
    id: 'rec-train',
    title: 'Train (2026)',
    platform: 'Theatres',
    mood: 'thriller',
    format: 'movie',
    rating: '3.8 / 5',
    pitch: 'Mysskin & Vijay Sethupathi trap a grieving CB-CID profiler aboard a hijacked night express.',
    slug: 'train-2026-movie-review-vijay-sethupathi-mysskin-shruti-haasan-box-office',
  },
  {
    id: 'rec-gift',
    title: 'Gift (2026)',
    platform: 'Netflix',
    mood: 'kdrama',
    format: 'series',
    rating: '4.2 / 5',
    pitch: 'Kim Woo-bin gains floating player-stat vision and coaches a last-place high school baseball squad.',
    slug: 'gift-2026-netflix-kdrama-review-kim-woo-bin-episodes-cast-guide',
  },
  {
    id: 'rec-sacred-jewel',
    title: 'Sacred Jewel (God’s Beads)',
    platform: 'Prime Video',
    mood: 'kdrama',
    format: 'series',
    rating: '4.1 / 5',
    pitch: 'Ahn Bo-hyun & Claudia Kim lead a sweeping 1258 Goryeo Dynasty relic quest on Prime Video.',
    slug: 'sacred-jewel-netflix-or-prime-video-episode-3-4-release-date-time-schedule',
  },
  {
    id: 'rec-100-days',
    title: '100 Days of Deception',
    platform: 'Netflix',
    mood: 'kdrama',
    format: 'series',
    rating: '8.7 IMDb',
    pitch: 'All 16 episodes complete: Kim You-jung & Park Jin-young’s addictive 1930s Gyeongseong spy romance.',
    slug: '100-days-of-deception-episode-12-recap-ending-explained-season-2-netflix',
  },
  {
    id: 'rec-maxton',
    title: 'Maxton Hall Season 3',
    platform: 'Prime Video',
    mood: 'kdrama',
    format: 'series',
    rating: 'Now Streaming',
    pitch: 'Ruby protects Lydia’s secret as James races to clear her name in the emotional trilogy finale.',
    slug: 'maxton-hall-season-3-episodes-1-2-recap-save-us-book-ending-explained',
  },
  {
    id: 'rec-doomsday',
    title: 'Avengers: Doomsday (Book Dec 17)',
    platform: 'Theatres',
    mood: 'spectacle',
    format: 'movie',
    rating: '₹160 Cr Pre-Sales',
    pitch: 'Robert Downey Jr.’s Doctor Doom debuts early in India on Dec 17 with U/A 13+ no cuts.',
    slug: 'avengers-doomsday-runtime-censor-ua-13-post-credit-scenes-kerala-feuok-update',
  },
  {
    id: 'rec-eetha',
    title: 'Eetha (2026)',
    platform: 'Theatres',
    mood: 'spectacle',
    format: 'movie',
    rating: '4.0 / 5',
    pitch: 'Shraddha Kapoor’s soaring Lavani musical biopic showing strong weekday box office legs.',
    slug: 'eetha-movie-review-shraddha-kapoor-cast-story-box-office',
  },
  {
    id: 'rec-bad-day',
    title: 'Bad Day (Dec 11)',
    platform: 'Netflix',
    mood: 'comedy',
    format: 'movie',
    rating: 'Drops Dec 11',
    pitch: 'Cameron Diaz returns in a brisk, chaotic Los Angeles action-comedy arriving tomorrow.',
    slug: 'bad-day-netflix-cameron-diaz-release-time-ist-cast-plot-streaming-guide',
  },
  {
    id: 'rec-itlu-arjuna',
    title: 'Itlu Arjuna (Dec 11)',
    platform: 'JioHotstar',
    mood: 'spectacle',
    format: 'movie',
    rating: 'Drops Dec 11',
    pitch: 'High-energy Telugu action-drama landing on JioHotstar for your Friday night watch.',
    slug: 'donga-naa-koduku-dnk-netflix-itlu-arjuna-jiohotstar-dec-11-telugu-ott-guide',
  },
];

interface PollQuestion {
  id: string;
  question: string;
  context: string;
  options: { id: string; label: string; baseVotes: number }[];
}

const FAN_POLLS: PollQuestion[] = [
  {
    id: 'poll-dunesday',
    question: 'Dunesday (Dec 17–18): Which Ticket Are You Booking First?',
    context: 'Hollywood’s biggest clash since Barbenheimer arrives next week.',
    options: [
      { id: 'doomsday', label: 'Avengers: Doomsday (Dec 17 India / Dec 18 US)', baseVotes: 614 },
      { id: 'dune3', label: 'Dune: Part Three in IMAX 70mm / Laser', baseVotes: 382 },
      { id: 'both', label: 'Full Dunesday Double Feature (Both Back-to-Back)', baseVotes: 249 },
      { id: 'king', label: 'Saving My Ticket Budget for SRK’s King (Dec 24)', baseVotes: 215 },
    ],
  },
  {
    id: 'poll-tga-goty',
    question: 'The Game Awards 2026 (Tonight): Who Wins Game of the Year?',
    context: 'Live from Peacock Theater tonight — GTA 6 leads with 9 nominations.',
    options: [
      { id: 'gta6', label: 'Grand Theft Auto VI (GTA 6)', baseVotes: 742 },
      { id: 're-requiem', label: 'Resident Evil Requiem', baseVotes: 218 },
      { id: 'phantom-blade', label: 'Phantom Blade Zero', baseVotes: 194 },
      { id: 'control-007', label: 'Control Resonant / 007 First Light', baseVotes: 136 },
    ],
  },
  {
    id: 'poll-dec-kdrama',
    question: 'Best December 2026 K-Drama on Your Watchlist?',
    context: 'Netflix and Prime Video dropped stacked winter lineups.',
    options: [
      { id: 'tantara', label: 'Tantara (Song Hye-kyo & Gong Yoo — Netflix Dec 11)', baseVotes: 428 },
      { id: 'gift', label: 'Gift (Kim Woo-bin — Netflix)', baseVotes: 312 },
      { id: 'sacred-jewel', label: 'Sacred Jewel (Ahn Bo-hyun — Prime Video)', baseVotes: 264 },
      { id: '100-days', label: '100 Days of Deception (All 16 Episodes on Netflix)', baseVotes: 356 },
    ],
  },
];

const BOX_OFFICE_PRESETS = [
  { label: 'Vrushakarma (3-Day)', budget: 65, indiaGross: 32, overseasGross: 10.2, gst: 18, distShare: 52 },
  { label: 'Eetha (Est. Run)', budget: 85, indiaGross: 115, overseasGross: 25, gst: 18, distShare: 48 },
  { label: 'Doomsday (India Target)', budget: 180, indiaGross: 420, overseasGross: 0, gst: 18, distShare: 50 },
  { label: 'King (Holiday Target)', budget: 300, indiaGross: 620, overseasGross: 380, gst: 18, distShare: 50 },
];

function computeVerdict(roiRatio: number): {
  label: string;
  detail: string;
  tone: string;
} {
  if (roiRatio < 0.55) {
    return {
      label: 'Disaster',
      detail: 'Heavy distributor shortfall relative to landed production & P&A cost.',
      tone: 'text-red-700 dark:text-red-400',
    };
  }
  if (roiRatio < 0.85) {
    return {
      label: 'Flop',
      detail: 'Theatrical share falls short of breaking even before non-theatrical recovery.',
      tone: 'text-amber-700 dark:text-amber-400',
    };
  }
  if (roiRatio < 1.05) {
    return {
      label: 'Average / Commission Earner',
      detail: 'Covers theatrical recovery zone with modest exhibitor margin.',
      tone: 'text-zinc-800 dark:text-zinc-200',
    };
  }
  if (roiRatio < 1.3) {
    return {
      label: 'Semi-Hit / Hit',
      detail: 'Healthy theatrical profit across India circuits and overseas territories.',
      tone: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  if (roiRatio < 1.75) {
    return {
      label: 'Super Hit',
      detail: 'Strong multi-week hold generating major returns for distributors.',
      tone: 'text-emerald-700 dark:text-emerald-400',
    };
  }
  if (roiRatio < 2.4) {
    return {
      label: 'Blockbuster',
      detail: 'Dominant box office turnout with exceptional profitability across formats.',
      tone: 'text-[#DC2626]',
    };
  }
  return {
    label: 'All-Time Blockbuster',
    detail: 'Historic theatrical run surpassing 2.4x total distributor recovery.',
    tone: 'text-[#DC2626]',
  };
}

function formatCountdown(targetIso: string, nowMs: number): string {
  const diff = new Date(targetIso).getTime() - nowMs;
  if (diff <= 0) return 'Live / Streaming Now';
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  if (days > 0) return `${days}d ${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
  return `${pad(hours)}h ${pad(mins)}m ${pad(secs)}s`;
}

function formatLocalTime(targetIso: string, tz: TimeZoneKey): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      timeZone: TIMEZONE_IANA[tz].iana,
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).format(new Date(targetIso));
  } catch {
    return targetIso;
  }
}

export default function CinemaInteractiveHub() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('calculator');

  // Box Office Calculator state
  const [budget, setBudget] = useState<number>(85);
  const [indiaGross, setIndiaGross] = useState<number>(115);
  const [overseasGross, setOverseasGross] = useState<number>(25);
  const [gstRate, setGstRate] = useState<number>(18);
  const [sharePct, setSharePct] = useState<number>(48);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Countdown state
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [selectedTz, setSelectedTz] = useState<TimeZoneKey>('IST');

  // Watch Picker state
  const [pickPlatform, setPickPlatform] = useState<string>('Any');
  const [pickMood, setPickMood] = useState<string>('any');
  const [pickFormat, setPickFormat] = useState<string>('any');
  const [surpriseIndex, setSurpriseIndex] = useState<number | null>(null);

  // Fan Polls state (persisted in localStorage via useSyncExternalStore)
  const rawVotes = useSyncExternalStore(subscribePolls, getPollsSnapshot, getPollsServerSnapshot);
  const votes = useMemo<Record<string, string>>(() => {
    try {
      return JSON.parse(rawVotes) as Record<string, string>;
    } catch {
      return {};
    }
  }, [rawVotes]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const calc = useMemo(() => {
    const safeBudget = Math.max(1, budget || 1);
    const indiaNett = indiaGross / (1 + gstRate / 100);
    const indiaShare = indiaNett * (sharePct / 100);
    const overseasShare = overseasGross * 0.42;
    const totalWorldwideGross = indiaGross + overseasGross;
    const totalDistributorShare = indiaShare + overseasShare;
    const roiRatio = totalDistributorShare / safeBudget;
    const verdict = computeVerdict(roiRatio);
    return {
      indiaNett,
      indiaShare,
      overseasShare,
      totalWorldwideGross,
      totalDistributorShare,
      roiRatio,
      verdict,
    };
  }, [budget, indiaGross, overseasGross, gstRate, sharePct]);

  const pickerResults = useMemo(() => {
    if (surpriseIndex !== null && WATCH_CATALOG[surpriseIndex]) {
      return [WATCH_CATALOG[surpriseIndex]];
    }
    const filtered = WATCH_CATALOG.filter((item) => {
      if (pickPlatform !== 'Any' && item.platform !== pickPlatform) return false;
      if (pickMood !== 'any' && item.mood !== pickMood) return false;
      if (pickFormat !== 'any' && item.format !== pickFormat) return false;
      return true;
    });
    return filtered.length > 0 ? filtered : WATCH_CATALOG.slice(0, 3);
  }, [pickPlatform, pickMood, pickFormat, surpriseIndex]);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 2200);
    } catch {
      setCopiedKey(null);
    }
  };

  const handleVote = (pollId: string, optionId: string) => {
    const updated = { ...votes, [pollId]: optionId };
    try {
      window.localStorage.setItem(POLLS_STORAGE_KEY, JSON.stringify(updated));
      window.dispatchEvent(new Event(POLLS_CHANGE_EVENT));
    } catch {
      // ignore
    }
  };

  const handleSurpriseMe = () => {
    const nextIdx = Math.floor(Math.random() * WATCH_CATALOG.length);
    setSurpriseIndex(nextIdx);
  };

  const tabClass = (tab: ActiveTab) =>
    `px-4 py-2.5 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
      activeTab === tab
        ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
        : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
    }`;

  return (
    <div className="space-y-10">
      {/* Segmented Tool Switcher */}
      <div className="flex items-center gap-1 p-1 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#121214] overflow-x-auto">
        <button type="button" onClick={() => setActiveTab('calculator')} className={tabClass('calculator')}>
          01. Box Office Calculator
        </button>
        <button type="button" onClick={() => setActiveTab('countdown')} className={tabClass('countdown')}>
          02. Live Countdowns &amp; Times
        </button>
        <button type="button" onClick={() => setActiveTab('picker')} className={tabClass('picker')}>
          03. Watch Tonight Picker
        </button>
        <button type="button" onClick={() => setActiveTab('polls')} className={tabClass('polls')}>
          04. Live Fan Polls
        </button>
      </div>

      {/* TAB 1: Indian Box Office Gross -> Nett -> Share -> Verdict Calculator */}
      {activeTab === 'calculator' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <p className="text-xs font-medium tracking-widest uppercase text-[#DC2626]">
                Trade Formula Tool
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
                Indian Box Office Verdict Calculator
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                Convert India Gross and Overseas Gross into India Nett, Distributor Share, and official Hit or Blockbuster verdict.
              </p>
            </div>

            <div className="space-y-2">
              <span className="block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Load a December 2026 preset
              </span>
              <div className="flex flex-wrap gap-2">
                {BOX_OFFICE_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      setBudget(preset.budget);
                      setIndiaGross(preset.indiaGross);
                      setOverseasGross(preset.overseasGross);
                      setGstRate(preset.gst);
                      setSharePct(preset.distShare);
                    }}
                    className="px-3 py-1.5 text-xs font-medium border border-zinc-300 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:border-[#DC2626] hover:text-[#DC2626] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Production + P&amp;A Budget (₹ Crore)
                </span>
                <input
                  type="number"
                  min={1}
                  value={budget}
                  onChange={(e) => setBudget(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0D0D0F] text-zinc-950 dark:text-white font-mono tabular-nums text-sm focus:outline-none focus:border-[#DC2626]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  India Gross Collection (₹ Crore)
                </span>
                <input
                  type="number"
                  min={0}
                  value={indiaGross}
                  onChange={(e) => setIndiaGross(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0D0D0F] text-zinc-950 dark:text-white font-mono tabular-nums text-sm focus:outline-none focus:border-[#DC2626]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Overseas Gross Collection (₹ Crore)
                </span>
                <input
                  type="number"
                  min={0}
                  value={overseasGross}
                  onChange={(e) => setOverseasGross(Number(e.target.value) || 0)}
                  className="w-full px-3.5 py-2.5 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0D0D0F] text-zinc-950 dark:text-white font-mono tabular-nums text-sm focus:outline-none focus:border-[#DC2626]"
                />
              </label>

              <div className="space-y-1.5">
                <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                  Ticket GST Slab &amp; Distributor Share
                </span>
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={gstRate}
                    onChange={(e) => setGstRate(Number(e.target.value))}
                    className="px-3 py-2.5 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0D0D0F] text-zinc-950 dark:text-white text-sm font-mono tabular-nums"
                  >
                    <option value={12}>12% GST</option>
                    <option value={18}>18% GST</option>
                  </select>
                  <select
                    value={sharePct}
                    onChange={(e) => setSharePct(Number(e.target.value))}
                    className="px-3 py-2.5 border border-zinc-300 dark:border-zinc-700 bg-white dark:bg-[#0D0D0F] text-zinc-950 dark:text-white text-sm font-mono tabular-nums"
                  >
                    <option value={45}>45% Share</option>
                    <option value={48}>48% Share</option>
                    <option value={50}>50% Share</option>
                    <option value={52}>52% Share</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#101012] p-6 sm:p-8 space-y-6">
            <div className="space-y-1 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Calculated Trade Verdict
              </p>
              <p className={`font-serif text-3xl font-bold ${calc.verdict.tone}`}>
                {calc.verdict.label}
              </p>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {calc.verdict.detail}
              </p>
            </div>

            <dl className="divide-y divide-zinc-200 dark:divide-zinc-800 text-sm">
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-zinc-600 dark:text-zinc-400">Worldwide Gross</dt>
                <dd className="font-mono tabular-nums font-semibold text-zinc-950 dark:text-white">
                  ₹{calc.totalWorldwideGross.toFixed(2)} Cr
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-zinc-600 dark:text-zinc-400">India Nett (Post-GST)</dt>
                <dd className="font-mono tabular-nums font-semibold text-zinc-950 dark:text-white">
                  ₹{calc.indiaNett.toFixed(2)} Cr
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-zinc-600 dark:text-zinc-400">Total Distributor Share</dt>
                <dd className="font-mono tabular-nums font-semibold text-zinc-950 dark:text-white">
                  ₹{calc.totalDistributorShare.toFixed(2)} Cr
                </dd>
              </div>
              <div className="py-2.5 flex justify-between gap-4">
                <dt className="text-zinc-600 dark:text-zinc-400">Recovery Ratio</dt>
                <dd className="font-mono tabular-nums font-semibold text-zinc-950 dark:text-white">
                  {(calc.roiRatio * 100).toFixed(0)}% of Budget
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() =>
                  handleCopy(
                    'calc',
                    `Box Office Verdict: ${calc.verdict.label} | Budget ₹${budget} Cr | Worldwide Gross ₹${calc.totalWorldwideGross.toFixed(1)} Cr | India Nett ₹${calc.indiaNett.toFixed(1)} Cr | Recovery ${(calc.roiRatio * 100).toFixed(0)}% — Calculated on Cinema Desk`
                  )
                }
                className="px-4 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold tracking-wider uppercase transition-colors cursor-pointer whitespace-nowrap"
              >
                {copiedKey === 'calc' ? 'Copied Verdict' : 'Copy Result to Share'}
              </button>
              <Link
                href="/blogs/how-indian-box-office-collections-work-gross-nett-share-explained"
                className="text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:text-[#DC2626] transition-colors whitespace-nowrap"
              >
                Read Full Formula Guide →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* TAB 2: Live Release Countdown & Time-Zone Converter */}
      {activeTab === 'countdown' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
            <div className="space-y-1">
              <p className="text-xs font-medium tracking-widest uppercase text-[#DC2626]">
                Real-Time Release Clock
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
                December 2026 OTT, K-Drama &amp; Theatre Countdowns
              </h2>
            </div>

            <div className="flex items-center gap-1 p-1 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#121214] overflow-x-auto">
              {(Object.keys(TIMEZONE_IANA) as TimeZoneKey[]).map((tz) => (
                <button
                  key={tz}
                  type="button"
                  onClick={() => setSelectedTz(tz)}
                  className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    selectedTz === tz
                      ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                      : 'text-zinc-600 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white'
                  }`}
                >
                  {TIMEZONE_IANA[tz].label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416]">
            {UPCOMING_COUNTDOWNS.map((item) => (
              <div
                key={item.id}
                className="p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-[#DC2626]">{item.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {formatLocalTime(item.targetIso, selectedTz)} ({selectedTz})
                    </span>
                  </div>
                  <h3 className="font-serif text-lg sm:text-xl font-bold text-zinc-950 dark:text-white">
                    <Link href={`/blogs/${item.slug}`} className="hover:text-[#DC2626] transition-colors">
                      {item.title}
                    </Link>
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400">{item.note}</p>
                </div>

                <div className="flex items-center justify-between md:justify-end gap-5 shrink-0">
                  <div className="text-left md:text-right">
                    <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                      Time Remaining
                    </span>
                    <span className="font-mono tabular-nums text-lg font-bold text-zinc-950 dark:text-white">
                      {formatCountdown(item.targetIso, nowMs)}
                    </span>
                  </div>
                  <Link
                    href={`/blogs/${item.slug}`}
                    className="px-3.5 py-2 border border-zinc-300 dark:border-zinc-700 hover:border-[#DC2626] hover:text-[#DC2626] text-xs font-semibold whitespace-nowrap transition-colors"
                  >
                    Open Guide →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: What Should I Watch Tonight? Interactive Picker */}
      {activeTab === 'picker' && (
        <section className="space-y-8">
          <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-widest uppercase text-[#DC2626]">
                  3-Click Recommendation Engine
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
                  What Should You Watch Tonight?
                </h2>
              </div>
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer whitespace-nowrap w-fit"
              >
                Surprise Me
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  1. Where are you watching?
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {['Any', 'Netflix', 'Prime Video', 'JioHotstar', 'Theatres'].map((plat) => (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => {
                        setSurpriseIndex(null);
                        setPickPlatform(plat);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        pickPlatform === plat && surpriseIndex === null
                          ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white'
                          : 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-950 dark:hover:border-white'
                      }`}
                    >
                      {plat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  2. Pick your mood
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'any', label: 'All Moods' },
                    { id: 'thriller', label: 'Dark Thriller' },
                    { id: 'comedy', label: 'Comedy / Comfort' },
                    { id: 'kdrama', label: 'K-Drama / Romance' },
                    { id: 'spectacle', label: 'Big Action' },
                  ].map((mood) => (
                    <button
                      key={mood.id}
                      type="button"
                      onClick={() => {
                        setSurpriseIndex(null);
                        setPickMood(mood.id);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        pickMood === mood.id && surpriseIndex === null
                          ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white'
                          : 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-950 dark:hover:border-white'
                      }`}
                    >
                      {mood.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <span className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                  3. Format
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'any', label: 'Movie or Series' },
                    { id: 'movie', label: '2-Hour Movie' },
                    { id: 'series', label: 'Bingeable Series' },
                  ].map((fmt) => (
                    <button
                      key={fmt.id}
                      type="button"
                      onClick={() => {
                        setSurpriseIndex(null);
                        setPickFormat(fmt.id);
                      }}
                      className={`px-3 py-1.5 text-xs font-medium border transition-colors cursor-pointer whitespace-nowrap ${
                        pickFormat === fmt.id && surpriseIndex === null
                          ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white'
                          : 'border-zinc-300 dark:border-zinc-700 text-zinc-700 dark:text-zinc-300 hover:border-zinc-950 dark:hover:border-white'
                      }`}
                    >
                      {fmt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {pickerResults.map((rec) => (
              <div
                key={rec.id}
                className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-semibold text-[#DC2626]">{rec.platform}</span>
                    <span aria-hidden="true">·</span>
                    <span>{rec.format === 'movie' ? 'Movie' : 'Series'}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">{rec.rating}</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
                    {rec.title}
                  </h3>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                    {rec.pitch}
                  </p>
                </div>

                <Link
                  href={`/blogs/${rec.slug}`}
                  className="inline-flex items-center text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-100 hover:text-[#DC2626] transition-colors"
                >
                  Read Review &amp; Watch Guide →
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 4: Live Cinema & Gaming Fan Polls */}
      {activeTab === 'polls' && (
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {FAN_POLLS.map((poll) => {
            const userChoice = votes[poll.id];
            const totalVotes = poll.options.reduce(
              (sum, opt) => sum + opt.baseVotes + (userChoice === opt.id ? 1 : 0),
              0
            );
            return (
              <div
                key={poll.id}
                className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#141416] p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-1.5">
                  <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white leading-snug">
                    {poll.question}
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">{poll.context}</p>
                </div>

                <div className="space-y-2.5">
                  {poll.options.map((opt) => {
                    const count = opt.baseVotes + (userChoice === opt.id ? 1 : 0);
                    const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
                    const isSelected = userChoice === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleVote(poll.id, opt.id)}
                        className={`w-full text-left p-3 border transition-colors cursor-pointer relative overflow-hidden ${
                          isSelected
                            ? 'border-[#DC2626] bg-red-50/40 dark:bg-red-950/20'
                            : 'border-zinc-200 dark:border-zinc-800 hover:border-zinc-400 dark:hover:border-zinc-600'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 text-xs font-medium text-zinc-900 dark:text-zinc-100">
                          <span>{opt.label}</span>
                          {userChoice && (
                            <span className="font-mono tabular-nums font-semibold shrink-0">
                              {pct}%
                            </span>
                          )}
                        </div>
                        {userChoice && (
                          <div className="mt-2 h-1.5 w-full bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                            <div
                              className={`h-full transition-all duration-300 ${
                                isSelected ? 'bg-[#DC2626]' : 'bg-zinc-500 dark:bg-zinc-500'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400">
                  <span className="font-mono tabular-nums">
                    {totalVotes.toLocaleString()} votes
                  </span>
                  {userChoice ? (
                    <button
                      type="button"
                      onClick={() => {
                        const chosenLabel =
                          poll.options.find((o) => o.id === userChoice)?.label || '';
                        handleCopy(
                          poll.id,
                          `I voted "${chosenLabel}" in Cinema Desk’s poll: ${poll.question}`
                        );
                      }}
                      className="font-semibold text-[#DC2626] hover:underline cursor-pointer"
                    >
                      {copiedKey === poll.id ? 'Copied Vote' : 'Share My Vote'}
                    </button>
                  ) : (
                    <span>Click an option to vote</span>
                  )}
                </div>
              </div>
            );
          })}
        </section>
      )}
    </div>
  );
}
