'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  BlogCategory,
  BoxOfficeSnapshot,
  CastMember,
  EpisodeEntry,
  FaqItem,
  GalleryImage,
  ReviewerComparisonItem,
  RumourItem,
  RumourStatus,
  WhereToWatchItem,
} from '@/src/types';
import CinematicImage from '@/src/components/blog/CinematicImage';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';
import {
  fetchBlogBySlugFromFirestore,
  saveBlogToFirestore,
} from '@/src/lib/firestoreData';
import { TRENDING_BLOG_POSTS } from '@/src/lib/trendingBlogs';

const COVER_PRESETS = [
  { label: 'Cinema Editorial', url: '/images/hero-cinema.jpg' },
  { label: 'AI Model Arena', url: '/images/tech-model-arena.svg' },
  { label: 'Gemini 4 Neon', url: '/images/tech-gemini-4-neon.svg' },
  { label: 'Claude Sonnet 5.5', url: '/images/tech-sonnet-55.svg' },
  { label: 'Bollywood Feature', url: '/images/matrubhumi-banner.jpg' },
  { label: 'Hollywood Tentpole', url: '/images/doomsday-banner.jpg' },
  { label: 'K-Drama Autumn', url: '/images/kdrama-banner.jpg' },
  { label: 'C-Drama Period', url: '/images/cdrama-banner.jpg' },
];

type ModuleTab = 'reviewers' | 'boxOffice' | 'episodes' | 'rumours' | 'watch' | 'faqs';

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

function cleanFileNameToLabel(fileName: string): string {
  const base = fileName.replace(/\.[^.]+$/, '');
  return base
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase())
    .trim();
}

export default function CreateBlogStudioPage() {
  const router = useRouter();
  const {
    user,
    authReady,
    checkingAdmin,
    isAdmin,
    authError,
    signInWithGoogle,
    signOutAdmin,
  } = useFirebaseAuth();

  const [mode, setMode] = useState<'editor' | 'preview'>('editor');
  const [activeModule, setActiveModule] = useState<ModuleTab>('reviewers');
  const [editingDocId, setEditingDocId] = useState<string | null>(null);
  const [postStatus, setPostStatus] = useState<'published' | 'draft'>('published');

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [category, setCategory] = useState<BlogCategory>('movies');
  const [subCategory, setSubCategory] = useState('Bollywood Review');
  const [rating, setRating] = useState('4.2 / 5');
  const [releaseDate, setReleaseDate] = useState('');
  const [director, setDirector] = useState('');
  const [production, setProduction] = useState('');
  const [trailerUrl, setTrailerUrl] = useState('');
  const [featured, setFeatured] = useState(false);

  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [relatedSlugsText, setRelatedSlugsText] = useState('');
  const [prosText, setProsText] = useState('');
  const [consText, setConsText] = useState('');
  const [audienceReaction, setAudienceReaction] = useState('');
  const [finalVerdict, setFinalVerdict] = useState('');

  const [coverImage, setCoverImage] = useState('/images/hero-cinema.jpg');
  const [castMembers, setCastMembers] = useState<CastMember[]>([]);
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>([]);
  const [manualGalleryUrl, setManualGalleryUrl] = useState('');

  const [boxOffice, setBoxOffice] = useState<BoxOfficeSnapshot>({
    advanceBooking: '',
    openingDay: '',
    worldwideTotal: '',
    audienceScore: '',
    verdict: '',
  });
  const [reviewerComparisons, setReviewerComparisons] = useState<ReviewerComparisonItem[]>([]);
  const [episodes, setEpisodes] = useState<EpisodeEntry[]>([]);
  const [rumourStatus, setRumourStatus] = useState<RumourStatus | ''>('');
  const [rumoursList, setRumoursList] = useState<RumourItem[]>([]);
  const [whereToWatch, setWhereToWatch] = useState<WhereToWatchItem[]>([]);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);

  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingCast, setUploadingCast] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const coverInputRef = useRef<HTMLInputElement | null>(null);
  const castInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!authReady || checkingAdmin || !isAdmin) return;
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const editSlug = params.get('edit');
    if (!editSlug) return;

    let active = true;
    fetchBlogBySlugFromFirestore(editSlug).then((firestorePost) => {
      const existing =
        firestorePost || TRENDING_BLOG_POSTS.find((b) => b.slug === editSlug) || null;
      if (!active || !existing) return;
      setEditingDocId(existing.slug);
      setTitle(existing.title || '');
      setSlug(existing.slug || '');
      setSlugTouched(true);
      setCategory(existing.category || 'movies');
      setSubCategory(existing.subCategory || '');
      setRating(existing.rating || '');
      setReleaseDate(existing.releaseDate || '');
      setDirector(existing.director || '');
      setProduction(existing.production || '');
      setTrailerUrl(existing.trailerUrl || '');
      setFeatured(Boolean(existing.featured));
      setPostStatus(existing.status === 'draft' ? 'draft' : 'published');
      setSummary(existing.summary || '');
      setContent(existing.content || '');
      setTagsText((existing.tags || []).join(', '));
      setRelatedSlugsText((existing.relatedSlugs || []).join(', '));
      setProsText((existing.pros || []).join('\n'));
      setConsText((existing.cons || []).join('\n'));
      setAudienceReaction(existing.audienceReaction || '');
      setFinalVerdict(existing.finalVerdict || '');
      setCoverImage(existing.coverImage || '/images/hero-cinema.jpg');
      setCastMembers(existing.castMembers || []);
      setGalleryImages(existing.galleryImages || []);
      setBoxOffice(
        existing.boxOffice || {
          advanceBooking: '',
          openingDay: '',
          worldwideTotal: '',
          audienceScore: '',
          verdict: '',
        }
      );
      setReviewerComparisons(existing.reviewerComparisons || []);
      setEpisodes(existing.episodes || []);
      setRumourStatus(existing.rumourStatus || '');
      setRumoursList(existing.rumoursList || []);
      setWhereToWatch(existing.whereToWatch || []);
      setFaqs(existing.faqs || []);
      setStatusMessage(`Loaded "${existing.title}" from Firestore for editing.`);
    });

    return () => {
      active = false;
    };
  }, [authReady, checkingAdmin, isAdmin]);

  const handleTitleChange = (value: string) => {
    setTitle(value);
    if (!slugTouched) {
      setSlug(slugify(value));
    }
  };

  const uploadFiles = async (fileList: FileList | File[]): Promise<{ url: string; originalName: string }[]> => {
    const files = Array.from(fileList);
    if (files.length === 0) return [];

    const formData = new FormData();
    for (const file of files) {
      formData.append('files', file);
    }

    const res = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Image upload failed.');
    }

    return Array.isArray(data.files) ? data.files : [];
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setUploadingCover(true);
    try {
      const uploaded = await uploadFiles([files[0]]);
      if (uploaded[0]?.url) {
        setCoverImage(uploaded[0].url);
        setStatusMessage(`Cover banner uploaded: ${uploaded[0].originalName}`);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Cover upload failed.');
    } finally {
      setUploadingCover(false);
      if (coverInputRef.current) coverInputRef.current.value = '';
    }
  };

  const handleMultiCastUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setUploadingCast(true);
    try {
      const uploaded = await uploadFiles(files);
      const newMembers: CastMember[] = uploaded.map((item) => ({
        name: cleanFileNameToLabel(item.originalName),
        characterName: '',
        description: '',
        actorImage: item.url,
      }));
      setCastMembers((prev) => [...prev, ...newMembers]);
      setStatusMessage(`Uploaded ${uploaded.length} cast portrait${uploaded.length > 1 ? 's' : ''} and added to Cast Announcement.`);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Cast portrait upload failed.');
    } finally {
      setUploadingCast(false);
      if (castInputRef.current) castInputRef.current.value = '';
    }
  };

  const handleSingleCastPortraitUpload = async (index: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMessage(null);
    setUploadingCast(true);
    try {
      const uploaded = await uploadFiles([files[0]]);
      if (uploaded[0]?.url) {
        setCastMembers((prev) =>
          prev.map((member, idx) =>
            idx === index ? { ...member, actorImage: uploaded[0].url } : member
          )
        );
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Portrait replacement failed.');
    } finally {
      setUploadingCast(false);
    }
  };

  const handleMultiGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setErrorMessage(null);
    setStatusMessage(null);
    setUploadingGallery(true);
    try {
      const uploaded = await uploadFiles(files);
      const newFrames: GalleryImage[] = uploaded.map((item) => ({
        url: item.url,
        caption: cleanFileNameToLabel(item.originalName),
      }));
      setGalleryImages((prev) => [...prev, ...newFrames]);
      setStatusMessage(`Uploaded ${uploaded.length} image${uploaded.length > 1 ? 's' : ''} to Article Photo Gallery.`);
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setUploadingGallery(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const addManualGalleryImage = () => {
    const trimmed = manualGalleryUrl.trim();
    if (!trimmed) return;
    setGalleryImages((prev) => [...prev, { url: trimmed, caption: '' }]);
    setManualGalleryUrl('');
  };

  const addCastMember = () => {
    setCastMembers((prev) => [
      ...prev,
      { name: '', characterName: '', description: '', actorImage: '' },
    ]);
  };

  const updateCastMember = (index: number, field: keyof CastMember, value: string) => {
    setCastMembers((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeCastMember = (index: number) => {
    setCastMembers((prev) => prev.filter((_, idx) => idx !== index));
  };

  const updateGalleryCaption = (index: number, caption: string) => {
    setGalleryImages((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, caption } : item))
    );
  };

  const removeGalleryImage = (index: number) => {
    setGalleryImages((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addReviewerRow = () => {
    setReviewerComparisons((prev) => [
      ...prev,
      { reviewerName: '', channel: '', opinion: '', verdict: '', rating: '', videoUrl: '' },
    ]);
  };

  const updateReviewerRow = (
    index: number,
    field: keyof ReviewerComparisonItem,
    value: string
  ) => {
    setReviewerComparisons((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeReviewerRow = (index: number) => {
    setReviewerComparisons((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addEpisodeRow = () => {
    setEpisodes((prev) => [
      ...prev,
      {
        episodeNumber: prev.length + 1,
        title: '',
        airDate: '',
        rating: '',
        spoilerWarning: false,
        summary: '',
        whatWorked: '',
        whatDidntWork: '',
      },
    ]);
  };

  const updateEpisodeRow = <K extends keyof EpisodeEntry>(
    index: number,
    field: K,
    value: EpisodeEntry[K]
  ) => {
    setEpisodes((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeEpisodeRow = (index: number) => {
    setEpisodes((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addRumourRow = () => {
    setRumoursList((prev) => [
      ...prev,
      {
        claim: '',
        status: 'Reported',
        sourceNote: '',
        verifiedAt: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      },
    ]);
  };

  const updateRumourRow = <K extends keyof RumourItem>(
    index: number,
    field: K,
    value: RumourItem[K]
  ) => {
    setRumoursList((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeRumourRow = (index: number) => {
    setRumoursList((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addWatchRow = () => {
    setWhereToWatch((prev) => [
      ...prev,
      {
        platform: '',
        region: 'India & Global',
        availability: '',
        lastVerified: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
          year: 'numeric',
        }),
      },
    ]);
  };

  const updateWatchRow = (index: number, field: keyof WhereToWatchItem, value: string) => {
    setWhereToWatch((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeWatchRow = (index: number) => {
    setWhereToWatch((prev) => prev.filter((_, idx) => idx !== index));
  };

  const addFaqRow = () => {
    setFaqs((prev) => [...prev, { question: '', answer: '' }]);
  };

  const updateFaqRow = (index: number, field: keyof FaqItem, value: string) => {
    setFaqs((prev) =>
      prev.map((item, idx) => (idx === index ? { ...item, [field]: value } : item))
    );
  };

  const removeFaqRow = (index: number) => {
    setFaqs((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const cleanTitle = title.trim();
    const cleanSummary = summary.trim();
    const cleanContent = content.trim();

    if (!cleanTitle || !cleanSummary || !cleanContent) {
      setErrorMessage('Title, summary deck, and article body are required before publishing.');
      return;
    }

    const cleanTags = tagsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const cleanRelated = relatedSlugsText
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean);

    const cleanPros = prosText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const cleanCons = consText
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    const cleanCast = castMembers.filter(
      (member) => member.name.trim() || member.characterName.trim() || member.actorImage
    );

    const cleanGallery = galleryImages.filter((item) => item.url.trim());

    const cleanReviewers = reviewerComparisons.filter(
      (item) => item.reviewerName.trim() && item.opinion.trim()
    );

    const cleanEpisodes = episodes.filter((item) => item.title.trim() || item.summary.trim());

    const cleanRumours = rumoursList.filter((item) => item.claim.trim());

    const cleanWatch = whereToWatch.filter((item) => item.platform.trim());

    const cleanFaqs = faqs.filter((item) => item.question.trim() && item.answer.trim());

    const hasBoxOffice = Boolean(
      boxOffice.advanceBooking?.trim() ||
        boxOffice.openingDay?.trim() ||
        boxOffice.worldwideTotal?.trim() ||
        boxOffice.audienceScore?.trim() ||
        boxOffice.verdict?.trim()
    );

    const payload = {
      title: cleanTitle,
      slug: (slug.trim() || slugify(cleanTitle)),
      summary: cleanSummary,
      content: cleanContent,
      category,
      subCategory: subCategory.trim() || undefined,
      coverImage: coverImage.trim() || '/images/hero-cinema.jpg',
      galleryImages: cleanGallery.length > 0 ? cleanGallery : undefined,
      castMembers: cleanCast.length > 0 ? cleanCast : undefined,
      tags: cleanTags,
      relatedSlugs: cleanRelated.length > 0 ? cleanRelated : undefined,
      rating: rating.trim() || undefined,
      releaseDate: releaseDate.trim() || undefined,
      director: director.trim() || undefined,
      production: production.trim() || undefined,
      trailerUrl: trailerUrl.trim() || undefined,
      pros: cleanPros.length > 0 ? cleanPros : undefined,
      cons: cleanCons.length > 0 ? cleanCons : undefined,
      audienceReaction: audienceReaction.trim() || undefined,
      finalVerdict: finalVerdict.trim() || undefined,
      rumourStatus: rumourStatus || undefined,
      reviewerComparisons: cleanReviewers.length > 0 ? cleanReviewers : undefined,
      episodes: cleanEpisodes.length > 0 ? cleanEpisodes : undefined,
      rumoursList: cleanRumours.length > 0 ? cleanRumours : undefined,
      whereToWatch: cleanWatch.length > 0 ? cleanWatch : undefined,
      boxOffice: hasBoxOffice ? boxOffice : undefined,
      faqs: cleanFaqs.length > 0 ? cleanFaqs : undefined,
      featured,
      status: postStatus,
    };

    if (!user || !isAdmin) {
      setErrorMessage('You must be signed in with an authorized admin Gmail to publish.');
      return;
    }

    setPublishing(true);
    try {
      const savedSlug = await saveBlogToFirestore(
        payload,
        user,
        editingDocId || undefined
      );

      if (postStatus === 'published') {
        fetch('/api/blogs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-editorial-studio': 'true',
          },
          body: JSON.stringify({ ...payload, slug: savedSlug }),
        }).catch(() => {});
      }

      router.push(postStatus === 'published' ? `/blogs/${savedSlug}` : '/admin');
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Publishing failed.');
      setPublishing(false);
    }
  };

  const previewBlocks = content
    .split(/\n\n+/)
    .map((block) => block.trim())
    .filter(Boolean);

  if (!authReady || checkingAdmin) {
    return (
      <div className="py-24 bg-white dark:bg-[#0A0A0A] text-zinc-600 dark:text-zinc-400 min-h-[80vh] flex items-center justify-center">
        <div className="text-xs uppercase tracking-[0.22em]">
          Verifying Admin Gmail Session…
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="py-16 bg-white dark:bg-[#0A0A0A] text-zinc-950 dark:text-[#F5F5F4] min-h-[82vh] flex items-center justify-center">
        <div className="w-full max-w-lg bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-8 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-zinc-200 dark:border-white/10 pb-5">
            <div className="text-xs uppercase tracking-[0.22em] text-[#DC2626] font-semibold">
              Editorial Studio · Admin Only
            </div>
            <h1 className="font-serif text-3xl font-bold text-zinc-950 dark:text-white">
              {user ? 'Editor Access Required' : 'Sign in to Continue'}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {user
                ? 'This studio is reserved for site editors. You are signed in as a reader and can join live discussions on any article.'
                : 'Sign in with Google to continue.'}
            </p>
          </div>

          {authError && (
            <div className="border border-red-500/40 bg-red-950/30 px-4 py-3 text-xs text-red-200">
              {authError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={async () => {
                if (user) await signOutAdmin();
                await signInWithGoogle();
              }}
              className="flex-1 py-3.5 px-5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer"
            >
              {user ? 'Switch Google Account' : 'Continue with Google'}
            </button>
            <Link
              href="/blogs"
              className="py-3.5 px-5 border border-zinc-300 dark:border-white/15 hover:border-white text-zinc-700 dark:text-zinc-300 text-xs uppercase tracking-[0.16em] font-semibold text-center"
            >
              Back to Magazine
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0A0A0A] text-zinc-950 dark:text-[#F5F5F4]">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Top Studio Bar */}
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-zinc-200 dark:border-white/10 pb-8">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.22em] text-zinc-600 dark:text-zinc-400">
              <Link href="/admin" className="hover:text-zinc-950 dark:text-white transition-colors whitespace-nowrap shrink-0">
                ← Admin Dashboard
              </Link>
              <span>·</span>
              <Link href="/blogs" className="hover:text-zinc-950 dark:text-white transition-colors whitespace-nowrap shrink-0">
                Magazine Desk
              </Link>
              <span>·</span>
              <span className="text-[#DC2626] font-semibold">
                {editingDocId ? 'Editing Article' : 'Editorial Studio'}
              </span>
            </div>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white">
              {editingDocId ? 'Edit Story & Media Desk' : 'Create Story & Media Desk'}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
              Signed in as <span className="font-mono text-zinc-800 dark:text-zinc-200">{user.email}</span>. Stories save directly to Firestore with multi-image cast and gallery uploads.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <select
              value={postStatus}
              onChange={(e) => setPostStatus(e.target.value as 'published' | 'draft')}
              aria-label="Article publication status"
              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-300 dark:border-white/15 px-3 py-2.5 text-xs uppercase tracking-[0.14em] text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
            >
              <option value="published">Status: Published</option>
              <option value="draft">Status: Draft</option>
            </select>
            <div className="inline-flex border border-zinc-300 dark:border-white/15 bg-zinc-50 dark:bg-[#141416] p-1">
              <button
                type="button"
                onClick={() => setMode('editor')}
                className={`px-4 py-2 text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'editor'
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:text-white'
                }`}
              >
                Editor
              </button>
              <button
                type="button"
                onClick={() => setMode('preview')}
                className={`px-4 py-2 text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  mode === 'preview'
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:text-white'
                }`}
              >
                Live Preview
              </button>
            </div>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="px-6 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs uppercase tracking-[0.18em] font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              {publishing ? 'Publishing…' : 'Publish Article'}
            </button>
          </div>
        </header>

        {errorMessage && (
          <div className="border border-red-500/40 bg-red-950/30 px-4 py-3 text-sm text-red-200 flex items-center justify-between gap-4">
            <span>{errorMessage}</span>
            <button
              type="button"
              onClick={() => setErrorMessage(null)}
              className="text-xs uppercase tracking-wider text-red-300 hover:text-zinc-950 dark:text-white shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {statusMessage && (
          <div className="border border-emerald-500/35 bg-emerald-950/25 px-4 py-3 text-sm text-emerald-200 flex items-center justify-between gap-4">
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage(null)}
              className="text-xs uppercase tracking-wider text-emerald-300 hover:text-zinc-950 dark:text-white shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}

        {mode === 'preview' ? (
          /* LIVE EDITORIAL PREVIEW */
          <article className="space-y-10 pb-12">
            <div className="space-y-4 border-b border-zinc-200 dark:border-white/10 pb-8">
              <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-zinc-600 dark:text-zinc-400">
                <span className="text-[#DC2626] font-semibold">{subCategory || category}</span>
                {releaseDate && (
                  <>
                    <span>·</span>
                    <span className="tabular-nums">{releaseDate}</span>
                  </>
                )}
                {rating && (
                  <>
                    <span>·</span>
                    <span className="text-zinc-950 dark:text-white font-semibold tabular-nums">Rating {rating}</span>
                  </>
                )}
              </div>
              <h2 className="font-serif text-4xl sm:text-5xl font-bold text-zinc-950 dark:text-white leading-tight">
                {title || 'Untitled Entertainment Story'}
              </h2>
              <p className="text-lg text-zinc-700 dark:text-zinc-300 max-w-3xl leading-relaxed">
                {summary || 'Add your summary deck in the editor to preview how it opens the article.'}
              </p>
            </div>

            <div className="relative aspect-[16/9] w-full overflow-hidden bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10">
              <CinematicImage
                src={coverImage}
                alt={title || 'Cover banner preview'}
                className="w-full h-full object-cover"
              />
            </div>

            {previewBlocks.length > 0 && (
              <div className="max-w-3xl space-y-5 text-zinc-800 dark:text-zinc-200 leading-8 text-base">
                {previewBlocks.map((block, index) =>
                  block.startsWith('### ') ? (
                    <h3
                      key={index}
                      className="font-serif text-2xl font-bold text-zinc-950 dark:text-white pt-4 border-t border-zinc-200 dark:border-white/10"
                    >
                      {block.replace(/^###\s+/, '')}
                    </h3>
                  ) : (
                    <p key={index}>{block}</p>
                  )
                )}
              </div>
            )}

            {castMembers.length > 0 && (
              <section className="space-y-5 pt-6 border-t border-zinc-200 dark:border-white/10">
                <h3 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
                  Cast Announcement ({castMembers.length})
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {castMembers.map((member, index) => (
                    <div
                      key={index}
                      className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 overflow-hidden"
                    >
                      <div className="aspect-[4/3] bg-zinc-900 overflow-hidden">
                        <CinematicImage
                          src={member.actorImage || '/images/hero-cinema.jpg'}
                          alt={member.name || 'Cast member'}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-4 space-y-1">
                        <div className="font-serif text-lg font-bold text-zinc-950 dark:text-white">
                          {member.name || 'Actor Name'}
                        </div>
                        {member.characterName && (
                          <div className="text-xs uppercase tracking-[0.16em] text-[#DC2626]">
                            as {member.characterName}
                          </div>
                        )}
                        {member.description && (
                          <p className="text-sm text-zinc-600 dark:text-zinc-400 pt-1">{member.description}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {galleryImages.length > 0 && (
              <section className="space-y-5 pt-6 border-t border-zinc-200 dark:border-white/10">
                <h3 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
                  Photo Gallery ({galleryImages.length} frames)
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {galleryImages.map((frame, index) => (
                    <figure key={index} className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 overflow-hidden">
                      <div className="aspect-[16/10] bg-zinc-900 overflow-hidden">
                        <CinematicImage
                          src={frame.url}
                          alt={frame.caption || `Gallery frame ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {frame.caption && (
                        <figcaption className="px-3 py-2 text-xs text-zinc-600 dark:text-zinc-400">
                          {frame.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {reviewerComparisons.length > 0 && (
              <section className="space-y-4 pt-6 border-t border-zinc-200 dark:border-white/10">
                <h3 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">Reviewer Comparison</h3>
                <div className="overflow-x-auto border border-zinc-200 dark:border-white/10">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-50 dark:bg-[#141416] text-xs uppercase tracking-wider text-zinc-600 dark:text-zinc-400">
                      <tr>
                        <th className="p-4">Reviewer</th>
                        <th className="p-4">Key Takeaway</th>
                        <th className="p-4">Verdict</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {reviewerComparisons.map((item, idx) => (
                        <tr key={idx}>
                          <td className="p-4 font-semibold text-zinc-950 dark:text-white">{item.reviewerName}</td>
                          <td className="p-4 text-zinc-700 dark:text-zinc-300">{item.opinion}</td>
                          <td className="p-4 text-[#DC2626] font-semibold">{item.verdict}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            )}
          </article>
        ) : (
          /* EDITOR WORKSPACE */
          <form onSubmit={handlePublish} className="space-y-12 pb-16">
            {/* 1. Core Story Metadata & Cover Banner */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-6 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 sm:p-8">
                <div className="border-b border-zinc-200 dark:border-white/10 pb-4">
                  <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                    01 · Story Details
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                    Headline, Classification &amp; Narrative
                  </h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                      Article Headline *
                    </label>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => handleTitleChange(e.target.value)}
                      required
                      placeholder="e.g. Matrubhumi Movie Review: Critic Comparison, Audience Pulse & Final Verdict"
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-3 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        URL Slug
                      </label>
                      <input
                        type="text"
                        value={slug}
                        onChange={(e) => {
                          setSlugTouched(true);
                          setSlug(slugify(e.target.value));
                        }}
                        placeholder="auto-generated-from-title"
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-2.5 text-sm font-mono text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Primary Desk
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as BlogCategory)}
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                      >
                        <option value="movies">Movies &amp; Box Office</option>
                        <option value="drama">K-Drama / C-Drama / J-Drama</option>
                        <option value="news">Entertainment News &amp; Cast</option>
                        <option value="rumours">Rumours &amp; Reports</option>
                        <option value="tech">Tech &amp; AI Models</option>
                        <option value="study">Guides &amp; Lists</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Sub-Category
                      </label>
                      <input
                        type="text"
                        value={subCategory}
                        onChange={(e) => setSubCategory(e.target.value)}
                        placeholder="Bollywood Review / K-Drama"
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Editorial Rating
                      </label>
                      <input
                        type="text"
                        value={rating}
                        onChange={(e) => setRating(e.target.value)}
                        placeholder="4.2 / 5"
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm tabular-nums text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Release Date
                      </label>
                      <input
                        type="text"
                        value={releaseDate}
                        onChange={(e) => setReleaseDate(e.target.value)}
                        placeholder="18 December 2026"
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Director / Creator
                      </label>
                      <input
                        type="text"
                        value={director}
                        onChange={(e) => setDirector(e.target.value)}
                        placeholder="Director name"
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Studio / Production
                      </label>
                      <input
                        type="text"
                        value={production}
                        onChange={(e) => setProduction(e.target.value)}
                        placeholder="Production house / Network"
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Official Trailer URL
                      </label>
                      <input
                        type="url"
                        value={trailerUrl}
                        onChange={(e) => setTrailerUrl(e.target.value)}
                        placeholder="https://youtube.com/..."
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                      Summary Deck *
                    </label>
                    <textarea
                      value={summary}
                      onChange={(e) => setSummary(e.target.value)}
                      required
                      rows={3}
                      placeholder="Concise two-sentence lead explaining the review angle, cast update, or box office headline."
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-3 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                      Article Body * (use ### for subheadings, blank line between paragraphs)
                    </label>
                    <textarea
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      required
                      rows={9}
                      placeholder={'Write your opening analysis...\n\n### Story & Direction\nBreak down pacing, performances, and visual craft...'}
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-3 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626] leading-relaxed"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Topics / Tags (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={tagsText}
                        onChange={(e) => setTagsText(e.target.value)}
                        placeholder="Bollywood, Movie Review, Box Office"
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-2.5 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.16em] text-zinc-600 dark:text-zinc-400 mb-2">
                        Related Article Slugs (comma-separated)
                      </label>
                      <input
                        type="text"
                        value={relatedSlugsText}
                        onChange={(e) => setRelatedSlugsText(e.target.value)}
                        placeholder="matrubhumi-movie-review-critics-audience-verdict"
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-2.5 text-sm font-mono text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                  </div>

                  <label className="inline-flex items-center gap-3 pt-1 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={featured}
                      onChange={(e) => setFeatured(e.target.checked)}
                      className="h-4 w-4 accent-[#DC2626]"
                    />
                    <span className="text-xs uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300">
                      Feature this story as the Lead Headline on /blogs
                    </span>
                  </label>
                </div>
              </div>

              {/* Right Column: Cover Upload + Verdict Snapshot */}
              <div className="lg:col-span-5 space-y-6">
                <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 space-y-5">
                  <div className="border-b border-zinc-200 dark:border-white/10 pb-3">
                    <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                      02 · Cover Banner
                    </div>
                    <h2 className="font-serif text-xl font-bold text-zinc-950 dark:text-white mt-1">
                      Hero Poster or Key Visual
                    </h2>
                  </div>

                  <div className="aspect-[16/9] bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 overflow-hidden">
                    <CinematicImage
                      src={coverImage}
                      alt="Cover banner preview"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-3">
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                      onChange={handleCoverUpload}
                      className="hidden"
                      id="cover-upload-input"
                    />
                    <label
                      htmlFor="cover-upload-input"
                      className="flex items-center justify-center gap-2 w-full py-3 border border-dashed border-zinc-300 dark:border-white/25 hover:border-[#DC2626] bg-white dark:bg-[#0A0A0A] text-xs uppercase tracking-[0.18em] font-semibold text-zinc-950 dark:text-white cursor-pointer transition-colors"
                    >
                      {uploadingCover ? 'Uploading Cover…' : 'Upload Cover Image from Device'}
                    </label>

                    <input
                      type="text"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="/images/hero-cinema.jpg or /api/uploads/..."
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2 text-xs font-mono text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-[#DC2626]"
                    />

                    <div>
                      <div className="text-[11px] uppercase tracking-[0.16em] text-zinc-500 mb-2">
                        Quick Editorial Presets
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {COVER_PRESETS.map((preset) => (
                          <button
                            key={preset.url}
                            type="button"
                            onClick={() => setCoverImage(preset.url)}
                            className={`px-2.5 py-2 text-[11px] border text-left transition-colors ${
                              coverImage === preset.url
                                ? 'border-[#DC2626] bg-[#DC2626]/15 text-white'
                                : 'border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A] text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:text-white'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 space-y-4">
                  <div className="border-b border-zinc-200 dark:border-white/10 pb-3">
                    <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                      03 · Verdict &amp; Audience Pulse
                    </div>
                    <h2 className="font-serif text-xl font-bold text-zinc-950 dark:text-white mt-1">
                      Pros, Cons &amp; Final Take
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                        What Worked (1 per line)
                      </label>
                      <textarea
                        value={prosText}
                        onChange={(e) => setProsText(e.target.value)}
                        rows={4}
                        placeholder={'Strong lead chemistry\nTight second-half pacing'}
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                        What Didn&apos;t (1 per line)
                      </label>
                      <textarea
                        value={consText}
                        onChange={(e) => setConsText(e.target.value)}
                        rows={4}
                        placeholder={'Predictable side subplot\nUnderwritten antagonist'}
                        className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Audience Reaction Summary
                    </label>
                    <textarea
                      value={audienceReaction}
                      onChange={(e) => setAudienceReaction(e.target.value)}
                      rows={2}
                      placeholder="Summarize first-day-first-show reactions, social sentiment, or fandom discussion."
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Final Verdict
                    </label>
                    <textarea
                      value={finalVerdict}
                      onChange={(e) => setFinalVerdict(e.target.value)}
                      rows={2}
                      placeholder="Your clear closing recommendation: theatre watch, OTT wait, or skip."
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* 2. Multi-Image Cast Announcement Studio */}
            <section className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-5">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                    04 · Multi-Image Cast Announcements
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                    Cast Portraits &amp; Character Cards
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                    Select multiple actor photos at once — each uploaded image automatically generates an editable cast announcement card.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    ref={castInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    onChange={handleMultiCastUpload}
                    className="hidden"
                    id="multi-cast-upload"
                  />
                  <label
                    htmlFor="multi-cast-upload"
                    className="px-4 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    {uploadingCast ? 'Uploading Portraits…' : 'Upload Multiple Cast Photos'}
                  </label>
                  <button
                    type="button"
                    onClick={addCastMember}
                    className="px-4 py-2.5 border border-zinc-300 dark:border-white/20 hover:border-white text-xs uppercase tracking-[0.16em] font-semibold text-zinc-800 dark:text-zinc-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    + Add Cast Row
                  </button>
                </div>
              </div>

              {castMembers.length === 0 ? (
                <div className="border border-dashed border-zinc-300 dark:border-white/15 bg-white dark:bg-[#0A0A0A] p-8 text-center space-y-2">
                  <p className="text-sm text-zinc-700 dark:text-zinc-300">
                    No cast portraits uploaded yet.
                  </p>
                  <p className="text-xs text-zinc-500">
                    Upload 2, 5, or 10 actor headshots in a single selection to build a visual Cast Announcement grid.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {castMembers.map((member, index) => (
                    <div
                      key={index}
                      className="bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[4/3] bg-zinc-900 overflow-hidden">
                        <CinematicImage
                          src={member.actorImage || '/images/hero-cinema.jpg'}
                          alt={member.name || `Cast member ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 right-2 flex items-center gap-2">
                          <label className="px-2.5 py-1 bg-black/80 border border-zinc-300 dark:border-white/20 text-[11px] uppercase tracking-wider text-white cursor-pointer hover:border-[#DC2626]">
                            Replace
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                              onChange={(e) => handleSingleCastPortraitUpload(index, e)}
                              className="hidden"
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => removeCastMember(index)}
                            className="px-2.5 py-1 bg-black/80 border border-red-500/40 text-[11px] uppercase tracking-wider text-red-300 hover:text-white"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <div className="p-4 space-y-3 flex-1">
                        <input
                          type="text"
                          value={member.name}
                          onChange={(e) => updateCastMember(index, 'name', e.target.value)}
                          placeholder="Actor Name"
                          className="w-full bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-sm text-zinc-950 dark:text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                        />
                        <input
                          type="text"
                          value={member.characterName}
                          onChange={(e) => updateCastMember(index, 'characterName', e.target.value)}
                          placeholder="Character / Role Name"
                          className="w-full bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                        />
                        <textarea
                          value={member.description}
                          onChange={(e) => updateCastMember(index, 'description', e.target.value)}
                          rows={2}
                          placeholder="Short character note or casting update..."
                          className="w-full bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 3. Multi-Image Photo Gallery Studio */}
            <section className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-zinc-200 dark:border-white/10 pb-5">
                <div>
                  <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                    05 · Multi-Image Article Gallery
                  </div>
                  <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                    Stills, Posters &amp; Behind-the-Scenes Frames
                  </h2>
                  <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                    Upload multiple images together (JPG, PNG, WebP, AVIF up to 8 MB each) with editable captions for the article lightbox.
                  </p>
                </div>

                <div>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    multiple
                    accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                    onChange={handleMultiGalleryUpload}
                    className="hidden"
                    id="multi-gallery-upload"
                  />
                  <label
                    htmlFor="multi-gallery-upload"
                    className="inline-block px-4 py-2.5 bg-white text-zinc-950 hover:bg-zinc-200 text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0"
                  >
                    {uploadingGallery ? 'Uploading Gallery…' : 'Upload Multiple Gallery Images'}
                  </label>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={manualGalleryUrl}
                  onChange={(e) => setManualGalleryUrl(e.target.value)}
                  placeholder="Or paste an existing image path (e.g. /images/doomsday-banner.jpg)"
                  className="flex-1 bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-2.5 text-xs font-mono text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                />
                <button
                  type="button"
                  onClick={addManualGalleryImage}
                  className="px-4 py-2.5 border border-zinc-300 dark:border-white/20 hover:border-white text-xs uppercase tracking-[0.16em] font-semibold text-zinc-800 dark:text-zinc-200 transition-colors whitespace-nowrap shrink-0"
                >
                  Add Image URL
                </button>
              </div>

              {galleryImages.length === 0 ? (
                <div className="border border-dashed border-zinc-300 dark:border-white/15 bg-white dark:bg-[#0A0A0A] p-8 text-center text-xs text-zinc-500">
                  No gallery frames added yet. Multi-selected uploads appear here immediately with editable captions.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                  {galleryImages.map((frame, index) => (
                    <div
                      key={index}
                      className="bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 overflow-hidden"
                    >
                      <div className="relative aspect-[16/10] bg-zinc-900 overflow-hidden">
                        <CinematicImage
                          src={frame.url}
                          alt={frame.caption || `Gallery frame ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => removeGalleryImage(index)}
                          className="absolute top-2 right-2 px-2.5 py-1 bg-black/80 border border-red-500/40 text-[11px] uppercase tracking-wider text-red-300 hover:text-white"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="p-3">
                        <input
                          type="text"
                          value={frame.caption || ''}
                          onChange={(e) => updateGalleryCaption(index, e.target.value)}
                          placeholder="Frame caption..."
                          className="w-full bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 placeholder:text-zinc-600 focus:outline-none focus:border-[#DC2626]"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 4. Interactive Editorial Modules */}
            <section className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 space-y-6">
              <div className="border-b border-zinc-200 dark:border-white/10 pb-4">
                <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                  06 · Structured Entertainment Modules
                </div>
                <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                  Reviewer Comparison, Box Office, Episodes, Rumours &amp; Where to Watch
                </h2>
              </div>

              <div className="flex items-center gap-6 overflow-x-auto border-b border-zinc-200 dark:border-white/10 pb-3">
                {[
                  { key: 'reviewers', label: `Reviewer Comparison (${reviewerComparisons.length})` },
                  { key: 'boxOffice', label: 'Box Office & Bookings' },
                  { key: 'episodes', label: `Episode Tracker (${episodes.length})` },
                  { key: 'rumours', label: `Rumour Ledger (${rumoursList.length})` },
                  { key: 'watch', label: `Where to Watch (${whereToWatch.length})` },
                  { key: 'faqs', label: `FAQs (${faqs.length})` },
                ].map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveModule(tab.key as ModuleTab)}
                    className={`pb-2 text-xs uppercase tracking-[0.16em] font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                      activeModule === tab.key
                        ? 'border-[#DC2626] text-zinc-950 dark:text-white'
                        : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Reviewer Comparison Builder */}
              {activeModule === 'reviewers' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Summarize popular YouTube critics in your own words, credit their channel, and link to their original video.
                    </p>
                    <button
                      type="button"
                      onClick={addReviewerRow}
                      className="px-4 py-2 border border-zinc-300 dark:border-white/20 hover:border-[#DC2626] text-xs uppercase tracking-[0.14em] font-semibold text-zinc-950 dark:text-white whitespace-nowrap shrink-0"
                    >
                      + Add Reviewer
                    </button>
                  </div>

                  {reviewerComparisons.length === 0 ? (
                    <div className="bg-white dark:bg-[#0A0A0A] border border-dashed border-zinc-300 dark:border-white/15 p-6 text-center text-xs text-zinc-500">
                      No reviewer comparisons added yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {reviewerComparisons.map((row, idx) => (
                        <div key={idx} className="bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 p-4 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <input
                              type="text"
                              value={row.reviewerName}
                              onChange={(e) => updateReviewerRow(idx, 'reviewerName', e.target.value)}
                              placeholder="Reviewer Name"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            />
                            <input
                              type="text"
                              value={row.channel || ''}
                              onChange={(e) => updateReviewerRow(idx, 'channel', e.target.value)}
                              placeholder="YouTube Channel / Outlet"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            />
                            <input
                              type="text"
                              value={row.verdict}
                              onChange={(e) => updateReviewerRow(idx, 'verdict', e.target.value)}
                              placeholder="Verdict (e.g. Worth Watching)"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            />
                            <input
                              type="text"
                              value={row.rating || ''}
                              onChange={(e) => updateReviewerRow(idx, 'rating', e.target.value)}
                              placeholder="Rating (e.g. 4/5)"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs tabular-nums text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            />
                          </div>
                          <textarea
                            value={row.opinion}
                            onChange={(e) => updateReviewerRow(idx, 'opinion', e.target.value)}
                            rows={2}
                            placeholder="Paraphrased summary of the critic's positive & negative takeaways..."
                            className="w-full bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                          />
                          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                            <input
                              type="url"
                              value={row.videoUrl || ''}
                              onChange={(e) => updateReviewerRow(idx, 'videoUrl', e.target.value)}
                              placeholder="Original YouTube review link (https://youtube.com/...)"
                              className="flex-1 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-[#DC2626]"
                            />
                            <button
                              type="button"
                              onClick={() => removeReviewerRow(idx)}
                              className="px-3 py-2 text-xs uppercase tracking-wider text-red-400 hover:text-red-300 border border-red-500/30"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Box Office Snapshot Builder */}
              {activeModule === 'boxOffice' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Advance Booking
                    </label>
                    <input
                      type="text"
                      value={boxOffice.advanceBooking || ''}
                      onChange={(e) => setBoxOffice({ ...boxOffice, advanceBooking: e.target.value })}
                      placeholder="e.g. ₹42 Cr India / $115M Global"
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm tabular-nums text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Opening Day
                    </label>
                    <input
                      type="text"
                      value={boxOffice.openingDay || ''}
                      onChange={(e) => setBoxOffice({ ...boxOffice, openingDay: e.target.value })}
                      placeholder="e.g. ₹28.5 Cr Net"
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm tabular-nums text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Worldwide Total
                    </label>
                    <input
                      type="text"
                      value={boxOffice.worldwideTotal || ''}
                      onChange={(e) => setBoxOffice({ ...boxOffice, worldwideTotal: e.target.value })}
                      placeholder="e.g. ₹185 Cr (Week 1)"
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm tabular-nums text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Audience Score
                    </label>
                    <input
                      type="text"
                      value={boxOffice.audienceScore || ''}
                      onChange={(e) => setBoxOffice({ ...boxOffice, audienceScore: e.target.value })}
                      placeholder="e.g. 89% Positive"
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm tabular-nums text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400 mb-1.5">
                      Trade Verdict
                    </label>
                    <input
                      type="text"
                      value={boxOffice.verdict || ''}
                      onChange={(e) => setBoxOffice({ ...boxOffice, verdict: e.target.value })}
                      placeholder="e.g. Super Hit / Record Pre-Sales"
                      className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                    />
                  </div>
                </div>
              )}

              {/* Episode Tracker Builder */}
              {activeModule === 'episodes' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Add episode-by-episode reviews for K-Dramas, C-Dramas, J-Dramas, or OTT series with optional spoiler protection.
                    </p>
                    <button
                      type="button"
                      onClick={addEpisodeRow}
                      className="px-4 py-2 border border-zinc-300 dark:border-white/20 hover:border-[#DC2626] text-xs uppercase tracking-[0.14em] font-semibold text-zinc-950 dark:text-white whitespace-nowrap shrink-0"
                    >
                      + Add Episode
                    </button>
                  </div>

                  {episodes.length === 0 ? (
                    <div className="bg-white dark:bg-[#0A0A0A] border border-dashed border-zinc-300 dark:border-white/15 p-6 text-center text-xs text-zinc-500">
                      No episodes tracked yet.
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {episodes.map((ep, idx) => (
                        <div key={idx} className="bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 p-4 space-y-3">
                          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                            <input
                              type="number"
                              min={1}
                              value={ep.episodeNumber}
                              onChange={(e) =>
                                updateEpisodeRow(idx, 'episodeNumber', Number(e.target.value) || 1)
                              }
                              placeholder="Ep #"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs tabular-nums text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            />
                            <input
                              type="text"
                              value={ep.title}
                              onChange={(e) => updateEpisodeRow(idx, 'title', e.target.value)}
                              placeholder="Episode Title"
                              className="sm:col-span-2 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            />
                            <input
                              type="text"
                              value={ep.airDate || ''}
                              onChange={(e) => updateEpisodeRow(idx, 'airDate', e.target.value)}
                              placeholder="Air Date"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-[#DC2626]"
                            />
                            <input
                              type="text"
                              value={ep.rating || ''}
                              onChange={(e) => updateEpisodeRow(idx, 'rating', e.target.value)}
                              placeholder="8.6 / 10"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs tabular-nums text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            />
                          </div>

                          <textarea
                            value={ep.summary}
                            onChange={(e) => updateEpisodeRow(idx, 'summary', e.target.value)}
                            rows={2}
                            placeholder="Episode recap and review commentary..."
                            className="w-full bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                          />

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <input
                              type="text"
                              value={ep.whatWorked || ''}
                              onChange={(e) => updateEpisodeRow(idx, 'whatWorked', e.target.value)}
                              placeholder="What worked in this episode"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                            />
                            <input
                              type="text"
                              value={ep.whatDidntWork || ''}
                              onChange={(e) => updateEpisodeRow(idx, 'whatDidntWork', e.target.value)}
                              placeholder="What felt weak or rushed"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                            />
                          </div>

                          <div className="flex items-center justify-between pt-1">
                            <label className="inline-flex items-center gap-2 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={Boolean(ep.spoilerWarning)}
                                onChange={(e) =>
                                  updateEpisodeRow(idx, 'spoilerWarning', e.target.checked)
                                }
                                className="accent-[#DC2626]"
                              />
                              Hide recap behind Spoiler Warning toggle
                            </label>
                            <button
                              type="button"
                              onClick={() => removeEpisodeRow(idx)}
                              className="text-xs uppercase tracking-wider text-red-400 hover:text-red-300"
                            >
                              Remove Episode
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Rumour Verification Builder */}
              {activeModule === 'rumours' && (
                <div className="space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <label className="text-xs uppercase tracking-[0.14em] text-zinc-600 dark:text-zinc-400">
                        Headline Rumour Status:
                      </label>
                      <select
                        value={rumourStatus}
                        onChange={(e) => setRumourStatus(e.target.value as RumourStatus | '')}
                        className="bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-1.5 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                      >
                        <option value="">None (Standard Story)</option>
                        <option value="Confirmed">Confirmed</option>
                        <option value="Reported">Reported</option>
                        <option value="Unverified">Unverified</option>
                        <option value="Debunked">Debunked</option>
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={addRumourRow}
                      className="px-4 py-2 border border-zinc-300 dark:border-white/20 hover:border-[#DC2626] text-xs uppercase tracking-[0.14em] font-semibold text-zinc-950 dark:text-white whitespace-nowrap shrink-0"
                    >
                      + Add Verification Claim
                    </button>
                  </div>

                  {rumoursList.length === 0 ? (
                    <div className="bg-white dark:bg-[#0A0A0A] border border-dashed border-zinc-300 dark:border-white/15 p-6 text-center text-xs text-zinc-500">
                      No individual rumour claims added yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {rumoursList.map((item, idx) => (
                        <div key={idx} className="bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 p-4 space-y-3">
                          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                            <input
                              type="text"
                              value={item.claim}
                              onChange={(e) => updateRumourRow(idx, 'claim', e.target.value)}
                              placeholder="Claim or industry report..."
                              className="sm:col-span-2 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            />
                            <select
                              value={item.status}
                              onChange={(e) =>
                                updateRumourRow(idx, 'status', e.target.value as RumourStatus)
                              }
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                            >
                              <option value="Confirmed">Confirmed</option>
                              <option value="Reported">Reported</option>
                              <option value="Unverified">Unverified</option>
                              <option value="Debunked">Debunked</option>
                            </select>
                            <input
                              type="text"
                              value={item.verifiedAt}
                              onChange={(e) => updateRumourRow(idx, 'verifiedAt', e.target.value)}
                              placeholder="Last verified date"
                              className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-[#DC2626]"
                            />
                          </div>
                          <div className="flex flex-col sm:flex-row gap-3">
                            <input
                              type="text"
                              value={item.sourceNote}
                              onChange={(e) => updateRumourRow(idx, 'sourceNote', e.target.value)}
                              placeholder="Verification note & official source context..."
                              className="flex-1 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-[#DC2626]"
                            />
                            <button
                              type="button"
                              onClick={() => removeRumourRow(idx)}
                              className="px-3 py-2 text-xs uppercase tracking-wider text-red-400 hover:text-red-300 border border-red-500/30"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Where to Watch Builder */}
              {activeModule === 'watch' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      List theatrical windows and streaming platforms (Netflix, Prime Video, JioHotstar, Viki) with region &amp; last-verified dates.
                    </p>
                    <button
                      type="button"
                      onClick={addWatchRow}
                      className="px-4 py-2 border border-zinc-300 dark:border-white/20 hover:border-[#DC2626] text-xs uppercase tracking-[0.14em] font-semibold text-zinc-950 dark:text-white whitespace-nowrap shrink-0"
                    >
                      + Add Platform
                    </button>
                  </div>

                  {whereToWatch.length === 0 ? (
                    <div className="bg-white dark:bg-[#0A0A0A] border border-dashed border-zinc-300 dark:border-white/15 p-6 text-center text-xs text-zinc-500">
                      No watch availability rows added yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {whereToWatch.map((item, idx) => (
                        <div
                          key={idx}
                          className="grid grid-cols-1 sm:grid-cols-12 gap-3 bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 p-3 items-center"
                        >
                          <input
                            type="text"
                            value={item.platform}
                            onChange={(e) => updateWatchRow(idx, 'platform', e.target.value)}
                            placeholder="Netflix / Theatres / Prime Video"
                            className="sm:col-span-3 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                          />
                          <input
                            type="text"
                            value={item.region}
                            onChange={(e) => updateWatchRow(idx, 'region', e.target.value)}
                            placeholder="India / Global / US"
                            className="sm:col-span-2 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-[#DC2626]"
                          />
                          <input
                            type="text"
                            value={item.availability}
                            onChange={(e) => updateWatchRow(idx, 'availability', e.target.value)}
                            placeholder="Streaming Now / Expected Aug 2026"
                            className="sm:col-span-4 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                          />
                          <input
                            type="text"
                            value={item.lastVerified}
                            onChange={(e) => updateWatchRow(idx, 'lastVerified', e.target.value)}
                            placeholder="Verified Date"
                            className="sm:col-span-2 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-600 dark:text-zinc-400 focus:outline-none focus:border-[#DC2626]"
                          />
                          <button
                            type="button"
                            onClick={() => removeWatchRow(idx)}
                            className="sm:col-span-1 text-xs uppercase tracking-wider text-red-400 hover:text-red-300 py-2"
                          >
                            Drop
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* FAQs Builder */}
              {activeModule === 'faqs' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-xs text-zinc-600 dark:text-zinc-400">
                      Add structured reader questions about OTT release dates, post-credit scenes, or cast schedules.
                    </p>
                    <button
                      type="button"
                      onClick={addFaqRow}
                      className="px-4 py-2 border border-zinc-300 dark:border-white/20 hover:border-[#DC2626] text-xs uppercase tracking-[0.14em] font-semibold text-zinc-950 dark:text-white whitespace-nowrap shrink-0"
                    >
                      + Add FAQ
                    </button>
                  </div>

                  {faqs.length === 0 ? (
                    <div className="bg-white dark:bg-[#0A0A0A] border border-dashed border-zinc-300 dark:border-white/15 p-6 text-center text-xs text-zinc-500">
                      No FAQ items added yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {faqs.map((item, idx) => (
                        <div key={idx} className="bg-white dark:bg-[#0A0A0A] border border-zinc-200 dark:border-white/10 p-4 space-y-2">
                          <input
                            type="text"
                            value={item.question}
                            onChange={(e) => updateFaqRow(idx, 'question', e.target.value)}
                            placeholder="Question"
                            className="w-full bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs font-semibold text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                          />
                          <div className="flex flex-col sm:flex-row gap-3">
                            <textarea
                              value={item.answer}
                              onChange={(e) => updateFaqRow(idx, 'answer', e.target.value)}
                              rows={2}
                              placeholder="Clear, verified answer..."
                              className="flex-1 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 px-3 py-2 text-xs text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-[#DC2626]"
                            />
                            <button
                              type="button"
                              onClick={() => removeFaqRow(idx)}
                              className="px-3 py-2 text-xs uppercase tracking-wider text-red-400 hover:text-red-300 border border-red-500/30 self-start"
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </section>

            {/* Bottom Publish Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-zinc-200 dark:border-white/10 pt-8">
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                Ready to publish? Articles appear immediately on the magazine frontpage and are accessible at{' '}
                <span className="font-mono text-zinc-800 dark:text-zinc-200">/blogs/{slug || 'your-story-slug'}</span>.
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMode('preview')}
                  className="px-5 py-3 border border-zinc-300 dark:border-white/20 hover:border-white text-xs uppercase tracking-[0.16em] font-semibold text-zinc-950 dark:text-white transition-colors whitespace-nowrap shrink-0"
                >
                  Preview Article
                </button>
                <button
                  type="submit"
                  disabled={publishing}
                  className="px-7 py-3 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs uppercase tracking-[0.18em] font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  {publishing ? 'Publishing…' : 'Publish Article'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
