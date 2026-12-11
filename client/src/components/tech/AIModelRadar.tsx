'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AI_MODEL_CATALOG,
  AILab,
  AIModelEntry,
  AIUseCase,
  TASK_RECOMMENDATIONS,
} from '@/src/lib/aiModelsData';

const LAB_FILTERS: ('All' | AILab)[] = [
  'All',
  'Google',
  'Anthropic',
  'OpenAI',
  'DeepSeek',
  'Meta',
  'xAI',
];

type SortKey = 'newest' | 'score' | 'cheapest';

export default function AIModelRadar() {
  const [selectedLab, setSelectedLab] = useState<'All' | AILab>('All');
  const [selectedTask, setSelectedTask] = useState<AIUseCase>('coding');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('score');
  const [expandedId, setExpandedId] = useState<string>('google-gemini-4-neon');

  const activeRec = useMemo(
    () => TASK_RECOMMENDATIONS.find((t) => t.id === selectedTask) || TASK_RECOMMENDATIONS[0],
    [selectedTask]
  );

  const winnerModel = useMemo(
    () => AI_MODEL_CATALOG.find((m) => m.id === activeRec.winnerId),
    [activeRec]
  );
  const runnerUpModel = useMemo(
    () => AI_MODEL_CATALOG.find((m) => m.id === activeRec.runnerUpId),
    [activeRec]
  );

  const filteredModels = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = AI_MODEL_CATALOG.filter((m) => {
      if (selectedLab !== 'All' && m.lab !== selectedLab) return false;
      if (!q) return true;
      return `${m.lab} ${m.name} ${m.versionTag} ${m.bestFor} ${m.benchmarkHighlight}`
        .toLowerCase()
        .includes(q);
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') return b.releaseSort.localeCompare(a.releaseSort);
      if (sortBy === 'cheapest') {
        const pa = a.inputPriceUsd ?? 999;
        const pb = b.inputPriceUsd ?? 999;
        return pa - pb;
      }
      return b.score - a.score;
    });
  }, [selectedLab, search, sortBy]);

  const inspectedModel: AIModelEntry | undefined = useMemo(
    () =>
      filteredModels.find((m) => m.id === expandedId) ||
      filteredModels[0] ||
      AI_MODEL_CATALOG[0],
    [filteredModels, expandedId]
  );

  return (
    <div className="space-y-12">
      {/* Quick Model Picker: Which Model Should You Use? */}
      <section className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#121214] p-6 sm:p-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
              Quick Decision Tool · Dec 2026
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
              Which AI Model Is Best for Your Task?
            </h2>
          </div>
          <div className="flex items-center gap-1 overflow-x-auto pb-1 md:pb-0">
            {TASK_RECOMMENDATIONS.map((task) => (
              <button
                key={task.id}
                type="button"
                onClick={() => setSelectedTask(task.id)}
                className={`px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  selectedTask === task.id
                    ? 'bg-zinc-950 text-white dark:bg-white dark:text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0D0D0F]'
                }`}
              >
                {task.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            <div className="space-y-2">
              <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
                {activeRec.headline}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {activeRec.why}
              </p>
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Pricing shown in USD per 1M input / output API tokens as verified in December 2026.
            </p>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {winnerModel && (
              <div className="border-2 border-[#DC2626] bg-white dark:bg-[#0A0A0C] p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] font-semibold">
                    <span className="text-[#DC2626]">Top Pick · {winnerModel.lab}</span>
                    <span className="tabular-nums text-zinc-900 dark:text-zinc-100">
                      {winnerModel.score.toFixed(1)} / 10
                    </span>
                  </div>
                  <h4 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
                    {winnerModel.name}
                  </h4>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    {winnerModel.benchmarkHighlight}
                  </p>
                </div>
                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-200 tabular-nums">
                    {winnerModel.priceDisplay}
                  </span>
                  <Link
                    href={`/blogs/${winnerModel.reviewSlug}`}
                    className="font-semibold text-[#DC2626] hover:underline"
                  >
                    Read Full Review →
                  </Link>
                </div>
              </div>
            )}

            {runnerUpModel && (
              <div className="border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#0A0A0C] p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.16em] font-semibold">
                    <span className="text-zinc-500 dark:text-zinc-400">
                      Runner-Up · {runnerUpModel.lab}
                    </span>
                    <span className="tabular-nums text-zinc-900 dark:text-zinc-100">
                      {runnerUpModel.score.toFixed(1)} / 10
                    </span>
                  </div>
                  <h4 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
                    {runnerUpModel.name}
                  </h4>
                  <p className="text-xs text-zinc-600 dark:text-zinc-400">
                    {runnerUpModel.benchmarkHighlight}
                  </p>
                </div>
                <div className="pt-3 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-zinc-900 dark:text-zinc-200 tabular-nums">
                    {runnerUpModel.priceDisplay}
                  </span>
                  <Link
                    href={`/blogs/${runnerUpModel.reviewSlug}`}
                    className="font-semibold text-zinc-900 dark:text-zinc-100 hover:text-[#DC2626]"
                  >
                    Read Review →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* AI Model Release Radar Matrix */}
      <section className="space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#DC2626]">
              Live Model Release Tracker
            </p>
            <h2 className="font-serif text-3xl font-bold text-zinc-950 dark:text-white">
              Who Released What: 2026 AI Models Compared
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter model, company, benchmark..."
              aria-label="Filter AI models"
              className="px-3.5 py-2 text-xs bg-white dark:bg-[#141416] border border-zinc-300 dark:border-zinc-800 text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 focus:outline-none focus:border-[#DC2626] w-56"
            />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              aria-label="Sort AI models"
              className="px-3 py-2 text-xs bg-white dark:bg-[#141416] border border-zinc-300 dark:border-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#DC2626] cursor-pointer"
            >
              <option value="score">Sort: Highest Rating</option>
              <option value="newest">Sort: Newest Released</option>
              <option value="cheapest">Sort: Lowest Input Cost</option>
            </select>
          </div>
        </div>

        {/* Company Filter Strip */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {LAB_FILTERS.map((lab) => (
            <button
              key={lab}
              type="button"
              onClick={() => setSelectedLab(lab)}
              className={`px-3.5 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedLab === lab
                  ? 'bg-[#DC2626] text-white'
                  : 'border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
              }`}
            >
              {lab === 'All' ? `All Companies (${AI_MODEL_CATALOG.length})` : lab}
            </button>
          ))}
        </div>

        {/* Data Table */}
        <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#101012]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#161619] text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400">
                <th className="py-3.5 px-4 font-semibold">Company &amp; Model</th>
                <th className="py-3.5 px-4 font-semibold">Released</th>
                <th className="py-3.5 px-4 font-semibold">Context / Out</th>
                <th className="py-3.5 px-4 font-semibold">API (In/Out 1M)</th>
                <th className="py-3.5 px-4 font-semibold">Key Benchmark</th>
                <th className="py-3.5 px-4 font-semibold text-right">Score</th>
                <th className="py-3.5 px-4 font-semibold text-right">Review</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/80">
              {filteredModels.map((model) => {
                const isSelected = inspectedModel?.id === model.id;
                return (
                  <tr
                    key={model.id}
                    onClick={() => setExpandedId(model.id)}
                    className={`cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-red-50/60 dark:bg-red-950/20'
                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-900/50'
                    }`}
                  >
                    <td className="py-4 px-4">
                      <div className="text-[11px] uppercase tracking-[0.14em] text-[#DC2626] font-semibold">
                        {model.lab}
                      </div>
                      <div className="font-serif text-base font-bold text-zinc-950 dark:text-white">
                        {model.name}
                      </div>
                      <div className="text-xs text-zinc-500 dark:text-zinc-400">
                        {model.versionTag}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-zinc-700 dark:text-zinc-300 tabular-nums whitespace-nowrap">
                      {model.releaseDate}
                    </td>
                    <td className="py-4 px-4 text-xs text-zinc-700 dark:text-zinc-300 tabular-nums whitespace-nowrap">
                      {model.contextWindow}
                      <span className="block text-[11px] text-zinc-500">Out: {model.maxOutput}</span>
                    </td>
                    <td className="py-4 px-4 text-xs font-mono font-semibold text-zinc-950 dark:text-zinc-100 tabular-nums whitespace-nowrap">
                      {model.priceDisplay}
                    </td>
                    <td className="py-4 px-4 text-xs text-zinc-700 dark:text-zinc-300 max-w-xs">
                      <span className="font-medium text-zinc-900 dark:text-zinc-100 block">
                        {model.benchmarkHighlight}
                      </span>
                      <span className="text-zinc-500 dark:text-zinc-400 line-clamp-1">
                        {model.verdict}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right font-mono text-sm font-bold text-zinc-950 dark:text-white tabular-nums whitespace-nowrap">
                      {model.score.toFixed(1)}
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      <Link
                        href={`/blogs/${model.reviewSlug}`}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-semibold text-[#DC2626] hover:underline"
                      >
                        Full Review →
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Selected Model Editorial Audit Card */}
        {inspectedModel && (
          <div className="border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] p-6 sm:p-7 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#DC2626]">
                  Selected Model Audit · {inspectedModel.lab} · Released {inspectedModel.releaseDate}
                </p>
                <h3 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                  {inspectedModel.name} — {inspectedModel.verdict}
                </h3>
              </div>
              <Link
                href={`/blogs/${inspectedModel.reviewSlug}`}
                className="px-4 py-2.5 bg-zinc-950 dark:bg-white text-white dark:text-zinc-950 text-xs uppercase tracking-[0.14em] font-semibold hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 w-fit"
              >
                Open In-Depth Review →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-400">
                  What Makes It Good
                </p>
                <ul className="space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  {inspectedModel.pros.map((pro) => (
                    <li key={pro} className="leading-relaxed">
                      • {pro}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700 dark:text-amber-400">
                  Trade-Offs to Watch
                </p>
                <ul className="space-y-1.5 text-zinc-700 dark:text-zinc-300">
                  {inspectedModel.cons.map((con) => (
                    <li key={con} className="leading-relaxed">
                      • {con}
                    </li>
                  ))}
                </ul>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 pt-2">
                  <strong className="text-zinc-900 dark:text-zinc-100">Best For:</strong>{' '}
                  {inspectedModel.bestFor}
                </p>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
