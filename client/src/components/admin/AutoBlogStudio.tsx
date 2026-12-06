'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { User } from 'firebase/auth';
import { BlogCategory, BlogPost } from '@/src/types';
import { saveBlogToFirestore } from '@/src/lib/firestoreData';
import { TRENDING_BLOG_POSTS } from '@/src/lib/trendingBlogs';
import {
  GeneratedBlogDraft,
  GroundingSource,
  TrendingTopicIdea,
  TrendNiche,
  VERIFIED_COVER_IMAGES,
} from '@/src/lib/autoBlogShared';
import CinematicImage from '@/src/components/blog/CinematicImage';

interface AutoBlogStudioProps {
  user: User;
  existingBlogs: BlogPost[];
  onBlogSaved: () => Promise<void>;
}

const NICHE_OPTIONS: { id: TrendNiche; label: string }[] = [
  { id: 'all', label: 'All Trending' },
  { id: 'kdrama', label: 'K-Dramas & C-Dramas' },
  { id: 'bollywood', label: 'Bollywood & Indian' },
  { id: 'hollywood', label: 'Hollywood & Box Office' },
  { id: 'ott', label: 'Netflix & OTT' },
];

const CATEGORY_OPTIONS: { value: BlogCategory; label: string }[] = [
  { value: 'movies', label: 'Movies' },
  { value: 'drama', label: 'Drama / Series' },
  { value: 'news', label: 'Box Office & News' },
  { value: 'rumours', label: 'Rumours & Fact Check' },
];

function slugifyInput(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 95);
}

export default function AutoBlogStudio({
  user,
  existingBlogs,
  onBlogSaved,
}: AutoBlogStudioProps) {
  const [niche, setNiche] = useState<TrendNiche>('all');
  const [scanning, setScanning] = useState(false);
  const [topics, setTopics] = useState<TrendingTopicIdea[]>([]);
  const [trendSources, setTrendSources] = useState<GroundingSource[]>([]);

  // Custom topic input
  const [customTopic, setCustomTopic] = useState('');
  const [customCategory, setCustomCategory] = useState<BlogCategory>('drama');
  const [includeEpisodes, setIncludeEpisodes] = useState(false);

  // Generation & publishing state
  const [generatingTopic, setGeneratingTopic] = useState<string | null>(null);
  const [draft, setDraft] = useState<GeneratedBlogDraft | null>(null);
  const [savingMode, setSavingMode] = useState<'published' | 'draft' | null>(null);
  const [publishedResult, setPublishedResult] = useState<{
    slug: string;
    title: string;
    status: 'published' | 'draft';
  } | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [quotaNotice, setQuotaNotice] = useState<string | null>(null);

  const existingTitles = useMemo(() => {
    const all = [
      ...existingBlogs.map((b) => b.title),
      ...TRENDING_BLOG_POSTS.map((b) => b.title),
    ];
    return Array.from(new Set(all)).slice(0, 45);
  }, [existingBlogs]);

  const existingSlugs = useMemo(() => {
    const all = [
      ...existingBlogs.map((b) => b.slug),
      ...TRENDING_BLOG_POSTS.map((b) => b.slug),
    ];
    return Array.from(new Set(all)).slice(0, 60);
  }, [existingBlogs]);

  const handleScanTrends = async () => {
    setScanning(true);
    setErrorMessage(null);
    setQuotaNotice(null);
    setPublishedResult(null);

    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/auto-blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          action: 'discover',
          niche,
          existingTitles,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not scan live trending topics.');
      }

      setTopics(Array.isArray(data.topics) ? data.topics : []);
      setTrendSources(Array.isArray(data.groundingSources) ? data.groundingSources : []);
      if (typeof data.quotaNotice === 'string' && data.quotaNotice.trim()) {
        setQuotaNotice(data.quotaNotice);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to discover live trending topics.'
      );
    } finally {
      setScanning(false);
    }
  };

  const handleGenerateDraft = async (params: {
    topic: string;
    angle?: string;
    category?: BlogCategory;
    withEpisodes: boolean;
  }) => {
    const cleanTopic = params.topic.trim();
    if (cleanTopic.length < 3) {
      setErrorMessage('Enter a movie, drama, or trending topic first.');
      return;
    }

    setGeneratingTopic(cleanTopic);
    setErrorMessage(null);
    setPublishedResult(null);

    try {
      const idToken = await user.getIdToken();
      const res = await fetch('/api/admin/auto-blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          action: 'generate',
          topic: cleanTopic,
          angle: params.angle,
          category: params.category,
          includeEpisodes: params.withEpisodes,
          existingSlugs,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate SEO article draft.');
      }

      if (data.draft) {
        setDraft(data.draft as GeneratedBlogDraft);
      }
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Failed to generate SEO blog post.'
      );
    } finally {
      setGeneratingTopic(null);
    }
  };

  const handlePublishOrSave = async (status: 'published' | 'draft') => {
    if (!draft) return;
    setSavingMode(status);
    setErrorMessage(null);

    try {
      const words = draft.content.split(/\s+/).filter(Boolean).length;
      const readTime = `${Math.max(3, Math.ceil(words / 200))} min read`;
      const savedSlug = await saveBlogToFirestore(
        {
          title: draft.title,
          slug: slugifyInput(draft.slug || draft.title),
          summary: draft.summary,
          content: draft.content,
          category: draft.category,
          subCategory: draft.subCategory,
          coverImage: draft.coverImage,
          tags: draft.tags,
          rating: draft.rating,
          releaseDate: draft.releaseDate,
          director: draft.director,
          production: draft.production,
          trailerUrl: draft.trailerUrl,
          pros: draft.pros,
          cons: draft.cons,
          audienceReaction: draft.audienceReaction,
          finalVerdict: draft.finalVerdict,
          castMembers: draft.castMembers,
          whereToWatch: draft.whereToWatch,
          faqs: draft.faqs,
          episodes: draft.episodes,
          readTime,
          status,
          featured: false,
          publishedAt: new Date().toISOString(),
        },
        user
      );

      setPublishedResult({
        slug: savedSlug,
        title: draft.title,
        status,
      });
      await onBlogSaved();
    } catch (err: unknown) {
      setErrorMessage(
        err instanceof Error ? err.message : 'Could not save article to Firestore.'
      );
    } finally {
      setSavingMode(null);
    }
  };

  const currentWordCount = useMemo(() => {
    if (!draft) return 0;
    return draft.content.split(/\s+/).filter(Boolean).length;
  }, [draft]);

  return (
    <div className="space-y-8">
      {/* Studio Header & Niche Controls */}
      <section className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 border-b border-zinc-200 dark:border-white/10 pb-6">
          <div className="space-y-1.5">
            <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
              Live Web Trend Automation · Google Search Grounded
            </div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-zinc-950 dark:text-white">
              AI Trend Finder &amp; 1-Click Auto-Blog Studio
            </h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl leading-relaxed">
              Automatically scan what audiences are searching right now, skip topics you have already covered, and draft complete 900–1,150 word AdSense-ready reviews with cast, legal OTT availability, and FAQ schema in one click.
            </p>
          </div>

          <button
            type="button"
            onClick={handleScanTrends}
            disabled={scanning || Boolean(generatingTopic)}
            className="px-6 py-3.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs uppercase tracking-[0.18em] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {scanning ? 'Scanning Live Trends…' : 'Scan Live Trending Topics'}
          </button>
        </div>

        {/* Niche Selector */}
        <div className="space-y-2.5">
          <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 font-semibold">
            1. Choose Content Niche to Scan
          </div>
          <div className="flex flex-wrap gap-2">
            {NICHE_OPTIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setNiche(item.id)}
                disabled={scanning}
                className={`px-3.5 py-2 text-xs uppercase tracking-[0.14em] font-semibold border transition-colors cursor-pointer ${
                  niche === item.id
                    ? 'bg-zinc-950 text-white border-zinc-950 dark:bg-white dark:text-zinc-950 dark:border-white'
                    : 'bg-white dark:bg-[#0A0A0A] text-zinc-700 dark:text-zinc-300 border-zinc-300 dark:border-white/15 hover:border-[#DC2626]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Or Generate From Any Custom Title */}
        <div className="pt-4 border-t border-zinc-200 dark:border-white/10 space-y-3">
          <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 font-semibold">
            Or Auto-Write From Any Movie / Drama Title
          </div>
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <input
              type="text"
              value={customTopic}
              onChange={(e) => setCustomTopic(e.target.value)}
              placeholder="e.g. Good Partner 2 Finale Ending Explained, or latest trending Netflix K-Drama..."
              className="md:col-span-6 bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
            />
            <select
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value as BlogCategory)}
              className="md:col-span-3 bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2.5 text-xs uppercase tracking-[0.12em] text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#DC2626]"
            >
              {CATEGORY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() =>
                handleGenerateDraft({
                  topic: customTopic,
                  category: customCategory,
                  withEpisodes: includeEpisodes,
                })
              }
              disabled={Boolean(generatingTopic) || customTopic.trim().length < 3}
              className="md:col-span-3 py-2.5 px-4 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 disabled:opacity-40 text-xs uppercase tracking-[0.16em] font-semibold transition-opacity cursor-pointer"
            >
              {generatingTopic === customTopic.trim()
                ? 'Researching & Writing…'
                : 'Auto-Write Post'}
            </button>
          </div>
          <label className="inline-flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeEpisodes}
              onChange={(e) => setIncludeEpisodes(e.target.checked)}
              className="accent-[#DC2626]"
            />
            Include spoiler-guarded Episode-by-Episode Review Guide (best for K-Dramas &amp; web series)
          </label>
        </div>
      </section>

      {/* Error, Quota & Published Feedback Banners */}
      {quotaNotice && (
        <div className="border border-amber-500/40 bg-amber-50 dark:bg-amber-950/25 px-5 py-4 text-sm text-amber-800 dark:text-amber-200 flex items-start justify-between gap-4">
          <span className="leading-relaxed">{quotaNotice}</span>
          <button
            type="button"
            onClick={() => setQuotaNotice(null)}
            className="text-xs uppercase tracking-wider shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {errorMessage && (
        <div className="border border-red-500/40 bg-red-50 dark:bg-red-950/30 px-5 py-4 text-sm text-red-700 dark:text-red-200 flex items-start justify-between gap-4">
          <span className="leading-relaxed">{errorMessage}</span>
          <button
            type="button"
            onClick={() => setErrorMessage(null)}
            className="text-xs uppercase tracking-wider shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {publishedResult && (
        <div className="border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/25 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="text-xs uppercase tracking-[0.16em] text-emerald-700 dark:text-emerald-300 font-semibold">
              {publishedResult.status === 'published'
                ? 'Article Published Live to Firestore'
                : 'Saved as Draft in Firestore'}
            </div>
            <p className="text-sm text-zinc-900 dark:text-white font-medium">
              {publishedResult.title}
            </p>
            <p className="text-xs text-zinc-600 dark:text-zinc-400">
              {publishedResult.status === 'published'
                ? 'Your post is live on /blogs, /sitemap.xml, and /feed.xml. Tip: Submit the new URL in Google Search Console URL Inspection for faster indexing.'
                : 'You can open it anytime in the Full Editor to add custom images or tweak sections before publishing.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {publishedResult.status === 'published' ? (
              <Link
                href={`/blogs/${publishedResult.slug}`}
                className="px-4 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.14em] font-semibold"
              >
                View Live Post ↗
              </Link>
            ) : (
              <Link
                href={`/blogs/create?edit=${encodeURIComponent(publishedResult.slug)}`}
                className="px-4 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.14em] font-semibold"
              >
                Open in Full Editor
              </Link>
            )}
          </div>
        </div>
      )}

      {/* Active Generation Progress Strip */}
      {generatingTopic && (
        <div className="border border-zinc-300 dark:border-white/15 bg-white dark:bg-[#141416] p-6 space-y-2">
          <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
            Researching Live Web Sources &amp; Drafting Article…
          </div>
          <p className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
            {generatingTopic}
          </p>
          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Verifying cast, release dates, official OTT platforms, audience sentiment, and generating structured FAQs (~15–25 seconds).
          </p>
        </div>
      )}

      {/* Discovered Live Trending Topic Cards */}
      {topics.length > 0 && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <div className="text-xs uppercase tracking-[0.18em] text-[#DC2626] font-semibold">
                2. Pick Any Trending Topic Below
              </div>
              <h3 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
                {topics.length} Fresh High-Traffic Topics Not Yet on Your Blog
              </h3>
            </div>
            <span className="text-xs text-zinc-500">
              Deduplicated against your {existingTitles.length} existing posts
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {topics.map((idea, index) => {
              const isWritingThis = generatingTopic === idea.topic;
              return (
                <article
                  key={`${idea.topic}-${index}`}
                  className="bg-white dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-[0.16em]">
                      <span className="text-[#DC2626] font-semibold">
                        {idea.subCategory}
                      </span>
                      <span className="font-semibold text-zinc-700 dark:text-zinc-300">
                        {idea.estimatedTrafficPotential} Search Momentum
                      </span>
                    </div>

                    <h4 className="font-serif text-xl font-bold text-zinc-950 dark:text-white leading-snug">
                      {idea.suggestedTitle}
                    </h4>

                    <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                      {idea.whyTrendingNow}
                    </p>

                    <div className="border-l-2 border-[#DC2626] pl-3 text-xs text-zinc-600 dark:text-zinc-400">
                      <span className="font-semibold text-zinc-900 dark:text-zinc-200">
                        SEO Angle:{' '}
                      </span>
                      {idea.angle}
                    </div>

                    {idea.targetKeywords.length > 0 && (
                      <div className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 leading-relaxed">
                        Keywords: {idea.targetKeywords.join(' · ')}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 pt-3 border-t border-zinc-200 dark:border-white/10">
                    <button
                      type="button"
                      disabled={Boolean(generatingTopic)}
                      onClick={() =>
                        handleGenerateDraft({
                          topic: idea.topic,
                          angle: idea.angle,
                          category: idea.category,
                          withEpisodes: false,
                        })
                      }
                      className="flex-1 py-2.5 px-4 bg-[#DC2626] hover:bg-red-700 disabled:opacity-40 text-white text-xs uppercase tracking-[0.14em] font-semibold transition-colors cursor-pointer"
                    >
                      {isWritingThis ? 'Drafting…' : 'Auto-Write Full Post'}
                    </button>

                    {idea.isSeries && (
                      <button
                        type="button"
                        disabled={Boolean(generatingTopic)}
                        onClick={() =>
                          handleGenerateDraft({
                            topic: idea.topic,
                            angle: idea.angle,
                            category: 'drama',
                            withEpisodes: true,
                          })
                        }
                        className="py-2.5 px-3.5 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] disabled:opacity-40 text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-[0.12em] font-semibold transition-colors cursor-pointer"
                      >
                        + Episode Guide
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {trendSources.length > 0 && (
            <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-5 py-3.5 text-xs text-zinc-600 dark:text-zinc-400 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="uppercase tracking-[0.14em] font-semibold text-zinc-800 dark:text-zinc-200">
                Live Search Sources:
              </span>
              {trendSources.map((src) => (
                <a
                  key={src.uri}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[#DC2626] truncate max-w-[240px]"
                >
                  {src.title}
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Generated Draft Review & 1-Click Publisher */}
      {draft && (
        <section className="bg-white dark:bg-[#141416] border-2 border-zinc-900 dark:border-white/25 p-6 sm:p-8 space-y-6">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-5">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                3. Quick Human Review &amp; 1-Click Publish (AdSense Safe)
              </div>
              <h3 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                Ready-to-Publish SEO Draft
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={Boolean(savingMode)}
                onClick={() => handlePublishOrSave('draft')}
                className="px-4 py-3 border border-zinc-300 dark:border-white/15 hover:border-zinc-950 dark:hover:border-white text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-[0.16em] font-semibold disabled:opacity-40 cursor-pointer"
              >
                {savingMode === 'draft' ? 'Saving Draft…' : 'Save as Draft'}
              </button>
              <button
                type="button"
                disabled={Boolean(savingMode)}
                onClick={() => handlePublishOrSave('published')}
                className="px-6 py-3 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.18em] font-semibold disabled:opacity-40 cursor-pointer"
              >
                {savingMode === 'published' ? 'Publishing…' : 'Publish Live Now'}
              </button>
            </div>
          </div>

          {/* Quality Readiness Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 p-4 text-xs">
            <div>
              <div className="uppercase tracking-[0.14em] text-zinc-500">Length</div>
              <div
                className={`font-semibold text-base tabular-nums ${
                  currentWordCount >= 800
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {currentWordCount} words
              </div>
            </div>
            <div>
              <div className="uppercase tracking-[0.14em] text-zinc-500">FAQs (Schema)</div>
              <div className="font-semibold text-base text-zinc-950 dark:text-white tabular-nums">
                {draft.faqs.length} items
              </div>
            </div>
            <div>
              <div className="uppercase tracking-[0.14em] text-zinc-500">Cast Profiles</div>
              <div className="font-semibold text-base text-zinc-950 dark:text-white tabular-nums">
                {draft.castMembers.length} listed
              </div>
            </div>
            <div>
              <div className="uppercase tracking-[0.14em] text-zinc-500">Legal OTT</div>
              <div className="font-semibold text-base text-zinc-950 dark:text-white tabular-nums">
                {draft.whereToWatch.length} platforms
              </div>
            </div>
            <div>
              <div className="uppercase tracking-[0.14em] text-zinc-500">Episodes</div>
              <div className="font-semibold text-base text-zinc-950 dark:text-white tabular-nums">
                {draft.episodes?.length || 0} guides
              </div>
            </div>
          </div>

          {/* Editable Metadata + Banner Preview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                  SEO Headline
                </label>
                <input
                  type="text"
                  value={draft.title}
                  onChange={(e) => setDraft({ ...draft, title: e.target.value })}
                  className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm font-medium text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                    URL Slug (/blogs/…)
                  </label>
                  <input
                    type="text"
                    value={draft.slug}
                    onChange={(e) =>
                      setDraft({ ...draft, slug: slugifyInput(e.target.value) })
                    }
                    className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                    Category
                  </label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft({ ...draft, category: e.target.value as BlogCategory })
                    }
                    className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                  >
                    {CATEGORY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                  Meta Description / Summary
                </label>
                <textarea
                  rows={2}
                  value={draft.summary}
                  onChange={(e) => setDraft({ ...draft, summary: e.target.value })}
                  className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1">
                    Sub-Category
                  </label>
                  <input
                    type="text"
                    value={draft.subCategory}
                    onChange={(e) => setDraft({ ...draft, subCategory: e.target.value })}
                    className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-2.5 py-1.5 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1">
                    Rating
                  </label>
                  <input
                    type="text"
                    value={draft.rating}
                    onChange={(e) => setDraft({ ...draft, rating: e.target.value })}
                    className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-2.5 py-1.5 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1">
                    Release Date
                  </label>
                  <input
                    type="text"
                    value={draft.releaseDate}
                    onChange={(e) => setDraft({ ...draft, releaseDate: e.target.value })}
                    className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-2.5 py-1.5 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1">
                    Director / Creator
                  </label>
                  <input
                    type="text"
                    value={draft.director}
                    onChange={(e) => setDraft({ ...draft, director: e.target.value })}
                    className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-2.5 py-1.5 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
              </div>
            </div>

            {/* Cover Banner Picker */}
            <div className="lg:col-span-4 space-y-2.5">
              <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                Cover Banner (Verified 16:9 Assets)
              </label>
              <div className="aspect-[16/9] bg-zinc-100 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 overflow-hidden">
                <CinematicImage
                  src={draft.coverImage}
                  alt={draft.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <select
                value={draft.coverImage}
                onChange={(e) => setDraft({ ...draft, coverImage: e.target.value })}
                className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
              >
                {VERIFIED_COVER_IMAGES.map((img) => (
                  <option key={img.path} value={img.path}>
                    {img.label}
                  </option>
                ))}
              </select>
              <p className="text-[11px] text-zinc-500 leading-relaxed">
                Tip: After saving as draft, you can also upload a custom screenshot in Full Edit.
              </p>
            </div>
          </div>

          {/* Editable Full Article Content */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                Full Editorial Article Body (Editable Before Publishing)
              </label>
              <span className="text-[11px] text-zinc-500">
                Add 1–2 personal opinions before publishing for stronger AdSense &amp; Discover performance
              </span>
            </div>
            <textarea
              rows={14}
              value={draft.content}
              onChange={(e) => setDraft({ ...draft, content: e.target.value })}
              className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-3 text-sm leading-relaxed text-zinc-950 dark:text-zinc-100 focus:outline-none focus:border-[#DC2626]"
            />
          </div>

          {/* Grounding Sources Footer */}
          {draft.groundingSources.length > 0 && (
            <div className="border-t border-zinc-200 dark:border-white/10 pt-4 text-xs text-zinc-600 dark:text-zinc-400 flex flex-wrap items-center gap-x-4 gap-y-1.5">
              <span className="uppercase tracking-[0.14em] font-semibold text-zinc-800 dark:text-zinc-200">
                Fact-Checked via Google Search:
              </span>
              {draft.groundingSources.map((src) => (
                <a
                  key={src.uri}
                  href={src.uri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-[#DC2626] truncate max-w-[240px]"
                >
                  {src.title}
                </a>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Daily Traffic Routine Tip Box */}
      <section className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 space-y-3">
        <div className="text-xs uppercase tracking-[0.18em] text-[#DC2626] font-semibold">
          2-Minute Daily Automation Workflow (Google AdSense Safe)
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm text-zinc-700 dark:text-zinc-300">
          <div className="space-y-1">
            <div className="font-semibold text-zinc-950 dark:text-white">
              1. Scan Live Trends (15 sec)
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Click <strong>Scan Live Trending Topics</strong> once a day to pull 6 fresh K-Drama, Bollywood, Hollywood, or OTT topics people are actively searching today.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-zinc-950 dark:text-white">
              2. Auto-Write &amp; Quick Human Edit (60 sec)
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Click <strong>Auto-Write Full Post</strong>, skim the headline and add 1–2 lines of your own personal reaction so Google treats it as authentic editorial journalism.
            </p>
          </div>
          <div className="space-y-1">
            <div className="font-semibold text-zinc-950 dark:text-white">
              3. Publish Live &amp; Auto-Index (15 sec)
            </div>
            <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Hit <strong>Publish Live Now</strong> — your article, FAQ schema, <code>/sitemap.xml</code>, and <code>/feed.xml</code> update immediately.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
