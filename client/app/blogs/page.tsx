'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { BlogPost } from '@/src/types';
import { TRENDING_BLOG_POSTS, UPCOMING_RELEASES } from '@/src/lib/trendingBlogs';
import CinematicImage from '@/src/components/blog/CinematicImage';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';
import { fetchPublishedBlogsFromFirestore } from '@/src/lib/firestoreData';

const INITIAL_PUBLISHED_BLOGS: BlogPost[] = TRENDING_BLOG_POSTS.filter(
  (b) => b.status === 'published'
).sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());

const CATEGORIES = [
  { id: 'all', label: 'All Stories' },
  { id: 'tech', label: 'Tech & AI Models' },
  { id: 'movies', label: 'Movies & Box Office' },
  { id: 'drama', label: 'K / C / J-Dramas' },
  { id: 'news', label: 'Entertainment News' },
  { id: 'rumours', label: 'Rumours & Reports' },
];

const CALENDAR_FORMATS = [
  'All',
  'Bollywood',
  'Hollywood',
  'K-Drama',
  'C-Drama',
  'J-Drama',
];

function formatCategoryLabel(category: string, subCategory?: string): string {
  if (subCategory) return subCategory;
  switch (category) {
    case 'movies':
      return 'Movies & Box Office';
    case 'drama':
      return 'Asian Dramas';
    case 'news':
      return 'Entertainment News';
    case 'rumours':
      return 'Rumours & Verification';
    case 'tech':
      return 'Tech & AI Models';
    case 'study':
      return 'Study Guide';
    default:
      return 'Editorial';
  }
}

export default function PublicBlogFeed() {
  const { isAdmin, authReady, checkingAdmin } = useFirebaseAuth();
  const [blogs, setBlogs] = useState<BlogPost[]>(INITIAL_PUBLISHED_BLOGS);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [calendarFormat, setCalendarFormat] = useState('All');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const initialCategory =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search).get('category')
        : null;

    Promise.all([
      fetch('/api/blogs')
        .then((res) => (res.ok ? res.json() : []))
        .catch(() => []),
      fetchPublishedBlogsFromFirestore(),
    ])
      .then(([apiData, firestoreBlogs]) => {
        if (!active) return;
        if (initialCategory && CATEGORIES.some((c) => c.id === initialCategory)) {
          setSelectedCategory(initialCategory);
        }
        const apiList: BlogPost[] = Array.isArray(apiData)
          ? apiData
          : apiData?.data || apiData?.blogs || [];

        const mergedMap = new Map<string, BlogPost>();
        for (const item of apiList) {
          if (item.status === 'published') mergedMap.set(item.slug, item);
        }
        for (const item of firestoreBlogs) {
          mergedMap.set(item.slug, item);
        }

        const merged = Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
        );
        setBlogs(merged);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load articles.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const leadStory = useMemo(
    () => blogs.find((b) => b.featured) || blogs[0] || null,
    [blogs]
  );

  const secondarySpotlight = useMemo(
    () => blogs.filter((b) => b._id !== leadStory?._id).slice(0, 2),
    [blogs, leadStory]
  );

  const filteredBlogs = useMemo(() => {
    const filter = selectedCategory.toLowerCase().trim();
    const q = searchQuery.toLowerCase().trim();

    return blogs.filter((blog) => {
      const cat = String(blog.category || '').toLowerCase();
      const sub = String(blog.subCategory || '').toLowerCase();
      const matchesCat =
        filter === 'all' ||
        cat === filter ||
        (filter === 'movies' && (cat === 'movies' || sub.includes('movie') || sub.includes('box office'))) ||
        (filter === 'drama' && (cat === 'drama' || sub.includes('drama')));

      if (!matchesCat) return false;
      if (!q) return true;

      const haystack = [
        blog.title,
        blog.summary,
        blog.subCategory || '',
        ...(blog.tags || []),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [blogs, selectedCategory, searchQuery]);

  const filteredCalendar = useMemo(() => {
    if (calendarFormat === 'All') return UPCOMING_RELEASES;
    return UPCOMING_RELEASES.filter((item) => item.format === calendarFormat);
  }, [calendarFormat]);

  return (
    <div className="bg-white dark:bg-[#0A0A0A] text-zinc-900 dark:text-zinc-100 min-h-screen transition-colors">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Masthead Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-200 dark:border-zinc-800 pb-8">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-sans font-semibold uppercase tracking-[0.2em] text-[#DC2626] dark:text-red-500">
              Cinema · Dramas · Reviews · Industry Desk
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 text-balance leading-[1.05]">
              The World of Cinema, Beyond the Screen.
            </h1>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed pt-1">
              Multi-perspective movie reviews comparing YouTube critics with real audience verdicts, weekly K-Drama &amp; C-Drama episode trackers, box office reports, and verified industry updates.
            </p>
          </div>

          {authReady && !checkingAdmin && isAdmin && (
            <div className="flex items-center gap-3 shrink-0">
              <Link
                href="/admin"
                className="px-4 py-2.5 border border-zinc-300 dark:border-white/15 hover:border-zinc-950 dark:hover:border-white text-zinc-800 dark:text-zinc-200 text-xs uppercase tracking-[0.14em] font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Admin Dashboard
              </Link>
              <Link
                href="/blogs/create"
                className="px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                + Create Post
              </Link>
            </div>
          )}
        </header>

        {/* Tier 1: Lead Story + Secondary Spotlight */}
        {!loading && leadStory && selectedCategory === 'all' && !searchQuery && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Dominant Lead Feature (image overlay stays dark gradient + crisp white ink in both themes) */}
            <Link
              href={`/blogs/${leadStory.slug}`}
              className="lg:col-span-8 group relative rounded-xl overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-950 min-h-[380px] md:min-h-[440px] flex flex-col justify-end"
            >
              <div className="absolute inset-0">
                <CinematicImage
                  src={leadStory.coverImage}
                  alt={leadStory.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/15" />
              </div>

              <div className="relative z-10 p-6 sm:p-8 space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-300">
                  <span className="text-red-400 font-semibold uppercase tracking-wider">
                    Featured Story
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{formatCategoryLabel(leadStory.category, leadStory.subCategory)}</span>
                  {leadStory.rating && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-zinc-100 font-semibold tabular-nums">
                        {leadStory.rating}
                      </span>
                    </>
                  )}
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{leadStory.readTime}</span>
                </div>

                <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-semibold text-white leading-tight text-balance group-hover:text-red-400 transition-colors">
                  {leadStory.title}
                </h2>

                <p className="text-sm sm:text-base text-zinc-300 line-clamp-2 max-w-2xl leading-relaxed">
                  {leadStory.summary}
                </p>

                <div className="pt-2 text-xs font-semibold text-red-400 tracking-wide">
                  Read Full Feature →
                </div>
              </div>
            </Link>

            {/* Secondary Spotlight Column */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {secondarySpotlight.map((post) => (
                <Link
                  key={post._id}
                  href={`/blogs/${post.slug}`}
                  className="group flex-1 flex flex-col justify-between p-5 rounded-xl bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-zinc-800/90 hover:border-zinc-400 dark:hover:border-zinc-700 transition-colors"
                >
                  <div className="space-y-3">
                    <div className="w-full aspect-[16/9] rounded-lg overflow-hidden bg-zinc-200 dark:bg-zinc-900">
                      <CinematicImage
                        src={post.coverImage}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                      />
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400">
                      <span className="text-[#DC2626] dark:text-red-400 font-medium">
                        {formatCategoryLabel(post.category, post.subCategory)}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{post.readTime}</span>
                    </div>
                    <h3 className="font-serif text-xl font-semibold text-zinc-950 dark:text-zinc-50 leading-snug group-hover:text-[#DC2626] dark:group-hover:text-red-400 transition-colors line-clamp-2">
                      {post.title}
                    </h3>
                  </div>

                  <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 mt-2 leading-relaxed">
                    {post.summary}
                  </p>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Filter Bar & Search */}
        <section className="space-y-8">
          <div className="flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center border-y border-zinc-200 dark:border-zinc-800 py-4">
            <div className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    selectedCategory === cat.id
                      ? 'bg-[#DC2626] text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search AI models, movies, dramas..."
                aria-label="Search articles"
                className="w-full px-4 py-2 text-sm bg-zinc-50 dark:bg-[#141416] border border-zinc-300 dark:border-zinc-800 rounded-lg text-zinc-950 dark:text-zinc-100 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:border-[#DC2626] transition-colors"
              />
            </div>
          </div>

          {/* Editorial Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-80 rounded-xl bg-zinc-100 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 animate-pulse"
                />
              ))}
            </div>
          ) : error ? (
            <div className="p-8 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] text-center space-y-2">
              <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
            </div>
          ) : filteredBlogs.length === 0 ? (
            <div className="p-12 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] text-center space-y-3">
              <p className="font-serif text-xl text-zinc-900 dark:text-zinc-200">
                No matching stories found.
              </p>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Try switching categories, clearing &quot;{searchQuery}&quot;, or publish a new review in the studio.
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('all');
                    setSearchQuery('');
                  }}
                  className="px-4 py-2 text-xs font-semibold bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-700 text-white rounded-lg transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
              {filteredBlogs.map((blog) => (
                <article
                  key={blog._id || blog.slug}
                  className="group flex flex-col border-b border-zinc-200 dark:border-zinc-800/80 pb-6"
                >
                  <Link
                    href={`/blogs/${blog.slug}`}
                    className="block w-full aspect-[16/10] rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800/80 mb-4"
                  >
                    <CinematicImage
                      src={blog.coverImage}
                      alt={blog.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  </Link>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                    <span className="text-[#DC2626] dark:text-red-400 font-medium">
                      {formatCategoryLabel(blog.category, blog.subCategory)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{blog.readTime}</span>
                    {blog.rating && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-zinc-900 dark:text-zinc-200 font-semibold tabular-nums">
                          {blog.rating}
                        </span>
                      </>
                    )}
                    {blog.rumourStatus && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-700 dark:text-amber-400 font-medium">
                          Status: {blog.rumourStatus}
                        </span>
                      </>
                    )}
                  </div>

                  <h3 className="font-serif text-xl font-semibold text-zinc-950 dark:text-zinc-50 leading-snug group-hover:text-[#DC2626] dark:group-hover:text-red-400 transition-colors mb-2">
                    <Link href={`/blogs/${blog.slug}`}>{blog.title}</Link>
                  </h3>

                  <p className="text-sm text-zinc-600 dark:text-zinc-400 line-clamp-3 leading-relaxed flex-1">
                    {blog.summary}
                  </p>

                  <div className="pt-4 flex items-center justify-between gap-2 text-xs text-zinc-500">
                    <span className="tabular-nums">
                      {new Date(blog.publishedAt).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                      })}
                    </span>
                    <div className="flex items-center gap-3">
                      {authReady && !checkingAdmin && isAdmin && (
                        <Link
                          href={`/blogs/${blog.slug}?quickEdit=1`}
                          className="text-[#DC2626] dark:text-red-400 hover:underline font-semibold transition-colors"
                        >
                          Quick Edit
                        </Link>
                      )}
                      <Link
                        href={`/blogs/${blog.slug}`}
                        className="text-zinc-900 dark:text-zinc-200 group-hover:text-[#DC2626] dark:group-hover:text-red-400 font-medium transition-colors"
                      >
                        Read Story →
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Feature 05: Upcoming Release Calendar */}
        <section className="space-y-6 pt-12 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-sans font-semibold uppercase tracking-[0.2em] text-[#DC2626] dark:text-red-500">
                Release Calendar
              </p>
              <h2 className="font-serif text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
                Upcoming Movies &amp; Dramas
              </h2>
            </div>

            <div className="flex items-center gap-1 overflow-x-auto">
              {CALENDAR_FORMATS.map((fmt) => (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setCalendarFormat(fmt)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    calendarFormat === fmt
                      ? 'bg-zinc-950 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-900'
                  }`}
                >
                  {fmt}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto border border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-[#141416]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4 font-medium">Title</th>
                  <th className="py-3.5 px-4 font-medium">Format</th>
                  <th className="py-3.5 px-4 font-medium">Release Date</th>
                  <th className="py-3.5 px-4 font-medium">Platform</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium text-right">Coverage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200 dark:divide-zinc-800/70">
                {filteredCalendar.map((item) => (
                  <tr
                    key={item.id}
                    className="hover:bg-zinc-100/70 dark:hover:bg-zinc-900/60 transition-colors"
                  >
                    <td className="py-4 px-4">
                      <div className="font-serif text-base font-semibold text-zinc-950 dark:text-zinc-100">
                        {item.title}
                      </div>
                      <div className="text-xs text-zinc-500 mt-0.5 line-clamp-1">
                        {item.directorOrCreator} · {item.cast}
                      </div>
                    </td>
                    <td className="py-4 px-4 text-xs text-zinc-700 dark:text-zinc-300 whitespace-nowrap">
                      {item.format}
                    </td>
                    <td className="py-4 px-4 text-xs text-zinc-900 dark:text-zinc-200 tabular-nums whitespace-nowrap">
                      {item.releaseDate}
                    </td>
                    <td className="py-4 px-4 text-xs text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                      {item.platform}
                    </td>
                    <td className="py-4 px-4 text-xs whitespace-nowrap">
                      <span
                        className={
                          item.status === 'Confirmed'
                            ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                            : item.status === 'Reported'
                            ? 'text-amber-700 dark:text-amber-400 font-medium'
                            : 'text-zinc-600 dark:text-zinc-400'
                        }
                      >
                        {item.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-right whitespace-nowrap">
                      {item.linkedSlug ? (
                        <Link
                          href={`/blogs/${item.linkedSlug}`}
                          className="text-xs font-semibold text-[#DC2626] dark:text-red-400 hover:underline transition-colors"
                        >
                          Read Dossier →
                        </Link>
                      ) : (
                        <span className="text-xs text-zinc-400 dark:text-zinc-600">Tracking</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}