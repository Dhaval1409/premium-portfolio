'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { BlogPost, CastMember, GalleryImage } from '@/src/types';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';
import { saveBlogToFirestore, SaveBlogInput } from '@/src/lib/firestoreData';
import CinematicImage from '@/src/components/blog/CinematicImage';

interface QuickEditBlogModalProps {
  blog: BlogPost;
  onClose: () => void;
  onSaved: (updated: BlogPost) => void;
}

type QuickTab = 'text' | 'images';

export default function QuickEditBlogModal({
  blog,
  onClose,
  onSaved,
}: QuickEditBlogModalProps) {
  const { user, isAdmin } = useFirebaseAuth();

  const [tab, setTab] = useState<QuickTab>('text');
  const [title, setTitle] = useState(blog.title || '');
  const [summary, setSummary] = useState(blog.summary || '');
  const [content, setContent] = useState(blog.content || '');
  const [rating, setRating] = useState(blog.rating || '');
  const [releaseDate, setReleaseDate] = useState(blog.releaseDate || '');
  const [finalVerdict, setFinalVerdict] = useState(blog.finalVerdict || '');
  const [tagsText, setTagsText] = useState((blog.tags || []).join(', '));
  const [status, setStatus] = useState<'published' | 'draft'>(
    blog.status === 'draft' ? 'draft' : 'published'
  );

  const [coverImage, setCoverImage] = useState(blog.coverImage || '/images/hero-cinema.jpg');
  const [trailerUrl, setTrailerUrl] = useState(blog.trailerUrl || '');
  const [galleryImages, setGalleryImages] = useState<GalleryImage[]>(
    blog.galleryImages ? blog.galleryImages.map((g) => ({ ...g })) : []
  );
  const [castMembers, setCastMembers] = useState<CastMember[]>(
    blog.castMembers ? blog.castMembers.map((c) => ({ ...c })) : []
  );
  const [newGalleryUrl, setNewGalleryUrl] = useState('');
  const [newGalleryCaption, setNewGalleryCaption] = useState('');

  const [uploadingCover, setUploadingCover] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!user || !isAdmin) return null;

  const uploadSingleImage = async (file: File): Promise<string> => {
    const fd = new FormData();
    fd.append('files', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Image upload failed.');
    if (!data.urls?.[0]) throw new Error('Upload succeeded but returned no image URL.');
    return String(data.urls[0]);
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    setError(null);
    try {
      const url = await uploadSingleImage(file);
      setCoverImage(url);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Could not upload cover image.');
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handleAddGalleryLink = () => {
    const trimmed = newGalleryUrl.trim();
    if (!trimmed) return;
    setGalleryImages((prev) => [
      ...prev,
      { url: trimmed, caption: newGalleryCaption.trim() || undefined },
    ]);
    setNewGalleryUrl('');
    setNewGalleryCaption('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !content.trim()) {
      setError('Title, summary, and article content cannot be empty.');
      return;
    }

    const trimmedCover = coverImage.trim();
    if (trimmedCover.startsWith('data:')) {
      setError(
        'Base64 data links cannot be saved directly. Paste a normal image URL (https://... or /images/...) or click "Upload New Cover".'
      );
      return;
    }
    if (trimmedCover.length > 2000) {
      setError(
        'That image link is over 2,000 characters long. Use a shorter direct image URL or click "Upload New Cover".'
      );
      return;
    }

    setSaving(true);
    setError(null);

    try {
      const parsedTags = tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const cleanedGallery: GalleryImage[] = galleryImages
        .filter((img) => img.url.trim().length > 0)
        .map((img) => {
          const item: GalleryImage = { url: img.url.trim() };
          const caption = img.caption?.trim();
          if (caption) item.caption = caption;
          return item;
        });

      const cleanedCast: CastMember[] = castMembers
        .filter((member) => member.name.trim().length > 0)
        .map((member) => {
          const item: CastMember = {
            name: member.name.trim(),
            characterName: member.characterName.trim(),
            description: member.description.trim(),
          };
          const actorImage = member.actorImage?.trim();
          if (actorImage) item.actorImage = actorImage;
          return item;
        });

      const words = content.trim().split(/\s+/).filter(Boolean).length;
      const computedReadTime = `${Math.max(1, Math.ceil(words / 200))} min read`;

      const payload: SaveBlogInput = {
        title: title.trim(),
        slug: blog.slug,
        summary: summary.trim(),
        content: content.trim(),
        category: blog.category,
        subCategory: blog.subCategory,
        coverImage: trimmedCover || '/images/hero-cinema.jpg',
        galleryImages: cleanedGallery,
        castMembers: cleanedCast,
        tags: parsedTags,
        relatedSlugs: blog.relatedSlugs,
        rating: rating.trim() || undefined,
        releaseDate: releaseDate.trim() || undefined,
        director: blog.director,
        production: blog.production,
        trailerUrl: trailerUrl.trim() || undefined,
        pros: blog.pros,
        cons: blog.cons,
        audienceReaction: blog.audienceReaction,
        finalVerdict: finalVerdict.trim() || undefined,
        rumourStatus: blog.rumourStatus,
        reviewerComparisons: blog.reviewerComparisons,
        episodes: blog.episodes,
        rumoursList: blog.rumoursList,
        whereToWatch: blog.whereToWatch,
        boxOffice: blog.boxOffice,
        faqs: blog.faqs,
        featured: blog.featured,
        status,
        publishedAt: blog.publishedAt || new Date().toISOString(),
        readTime: computedReadTime,
      };

      await saveBlogToFirestore(payload, user, blog.slug);

      const updatedBlog: BlogPost = {
        ...blog,
        title: payload.title,
        summary: payload.summary,
        content: payload.content,
        coverImage: payload.coverImage || blog.coverImage,
        galleryImages: cleanedGallery,
        castMembers: cleanedCast,
        tags: parsedTags,
        rating: payload.rating,
        releaseDate: payload.releaseDate,
        trailerUrl: payload.trailerUrl,
        finalVerdict: payload.finalVerdict,
        status,
        readTime: computedReadTime,
        updatedAt: new Date().toISOString(),
      };

      onSaved(updatedBlog);
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save changes.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Quick edit ${blog.title}`}
    >
      <div className="w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-[#121215] border border-zinc-200 dark:border-zinc-700 text-zinc-900 dark:text-zinc-100 shadow-2xl overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="text-[11px] uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
              Quick Edit Individual Post
            </div>
            <h2 className="font-serif text-xl font-bold text-zinc-950 dark:text-white line-clamp-1">
              {blog.title}
            </h2>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              href={`/blogs/create?edit=${encodeURIComponent(blog.slug)}`}
              className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white underline underline-offset-4"
            >
              Full Studio →
            </Link>
            <button
              type="button"
              onClick={onClose}
              className="px-2.5 py-1 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="px-6 pt-3 border-b border-zinc-200 dark:border-zinc-800 flex items-center gap-6 text-xs uppercase tracking-[0.16em] shrink-0">
          <button
            type="button"
            onClick={() => setTab('text')}
            className={`pb-3 border-b-2 font-semibold transition-colors cursor-pointer ${
              tab === 'text'
                ? 'border-[#DC2626] text-zinc-950 dark:text-white'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            Fix Text &amp; Details
          </button>
          <button
            type="button"
            onClick={() => setTab('images')}
            className={`pb-3 border-b-2 font-semibold transition-colors cursor-pointer ${
              tab === 'images'
                ? 'border-[#DC2626] text-zinc-950 dark:text-white'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            Edit Image Links ({1 + galleryImages.length + castMembers.length})
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-5">
          {error && (
            <div className="border border-red-500/40 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-xs text-red-700 dark:text-red-200 break-all whitespace-pre-wrap overflow-x-auto">
              {error}
            </div>
          )}

          <p className="text-xs text-zinc-600 dark:text-zinc-400">
            Edit only the words or image links you want to fix. All other modules (box office, reviewers, episodes, rumours, where to watch, and FAQs) stay intact automatically.
          </p>

          {tab === 'text' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Headline / Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  maxLength={240}
                  className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Summary / Deck
                </label>
                <textarea
                  value={summary}
                  onChange={(e) => setSummary(e.target.value)}
                  required
                  rows={2}
                  maxLength={1000}
                  className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Article Body (use ### for subheadings)
                </label>
                <textarea
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  required
                  rows={10}
                  maxLength={50000}
                  className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-zinc-100 leading-relaxed focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Rating
                  </label>
                  <input
                    type="text"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                    placeholder="e.g. 4.2 / 5"
                    maxLength={32}
                    className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Release Date
                  </label>
                  <input
                    type="text"
                    value={releaseDate}
                    onChange={(e) => setReleaseDate(e.target.value)}
                    placeholder="e.g. Dec 18, 2026"
                    maxLength={80}
                    className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                    Visibility
                  </label>
                  <select
                    value={status}
                    onChange={(e) =>
                      setStatus(e.target.value === 'draft' ? 'draft' : 'published')
                    }
                    className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft (Hidden)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Final Verdict
                </label>
                <input
                  type="text"
                  value={finalVerdict}
                  onChange={(e) => setFinalVerdict(e.target.value)}
                  maxLength={2000}
                  placeholder="Optional one-line final verdict"
                  className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={tagsText}
                  onChange={(e) => setTagsText(e.target.value)}
                  placeholder="Bollywood, Review, Box Office"
                  className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Cover Image */}
              <div className="space-y-3 p-4 bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300">
                  Main Cover Image
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
                  <div className="aspect-video bg-zinc-200 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                    <CinematicImage
                      src={coverImage}
                      alt={title || 'Cover preview'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="sm:col-span-2 space-y-2.5">
                    <input
                      type="text"
                      value={coverImage}
                      onChange={(e) => setCoverImage(e.target.value)}
                      placeholder="https://... or /images/..."
                      className="w-full bg-white dark:bg-[#141416] border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-xs font-mono text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-[#DC2626]"
                    />
                    <div className="flex items-center gap-3">
                      <input
                        id="quick-edit-cover-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleCoverUpload}
                        className="hidden"
                      />
                      <label
                        htmlFor="quick-edit-cover-upload"
                        className="px-3.5 py-1.5 border border-zinc-300 dark:border-zinc-600 hover:border-[#DC2626] text-xs font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer"
                      >
                        {uploadingCover ? 'Uploading…' : 'Upload New Cover'}
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trailer URL */}
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Official Trailer Link (optional)
                </label>
                <input
                  type="text"
                  value={trailerUrl}
                  onChange={(e) => setTrailerUrl(e.target.value)}
                  placeholder="https://www.youtube.com/watch?v=..."
                  className="w-full bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-zinc-700 px-3.5 py-2 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                />
              </div>

              {/* Gallery Image Links */}
              <div className="space-y-3 p-4 bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800">
                <div className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300">
                  Gallery Image Links ({galleryImages.length})
                </div>

                {galleryImages.map((img, idx) => (
                  <div
                    key={idx}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center border-b border-zinc-200 dark:border-zinc-800/80 pb-3"
                  >
                    <input
                      type="text"
                      value={img.url}
                      onChange={(e) => {
                        const val = e.target.value;
                        setGalleryImages((prev) =>
                          prev.map((item, i) => (i === idx ? { ...item, url: val } : item))
                        );
                      }}
                      placeholder="Image URL"
                      className="sm:col-span-6 bg-white dark:bg-[#141416] border border-zinc-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                    />
                    <input
                      type="text"
                      value={img.caption || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setGalleryImages((prev) =>
                          prev.map((item, i) =>
                            i === idx ? { ...item, caption: val } : item
                          )
                        );
                      }}
                      placeholder="Caption (optional)"
                      className="sm:col-span-4 bg-white dark:bg-[#141416] border border-zinc-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="sm:col-span-2 py-1.5 border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 text-xs cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                  <input
                    type="text"
                    value={newGalleryUrl}
                    onChange={(e) => setNewGalleryUrl(e.target.value)}
                    placeholder="Add new image URL..."
                    className="sm:col-span-6 bg-white dark:bg-[#141416] border border-zinc-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                  />
                  <input
                    type="text"
                    value={newGalleryCaption}
                    onChange={(e) => setNewGalleryCaption(e.target.value)}
                    placeholder="Caption..."
                    className="sm:col-span-4 bg-white dark:bg-[#141416] border border-zinc-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                  />
                  <button
                    type="button"
                    onClick={handleAddGalleryLink}
                    className="sm:col-span-2 py-1.5 bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-700 text-xs font-semibold text-white cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>

              {/* Cast Member Image Links */}
              {castMembers.length > 0 && (
                <div className="space-y-3 p-4 bg-zinc-50 dark:bg-[#0A0A0A] border border-zinc-200 dark:border-zinc-800">
                  <div className="text-xs font-semibold uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300">
                    Cast Member Image Links ({castMembers.length})
                  </div>
                  {castMembers.map((member, idx) => (
                    <div
                      key={`${member.name}-${idx}`}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
                    >
                      <div className="sm:col-span-4 text-xs font-medium text-zinc-800 dark:text-zinc-200 truncate">
                        {member.name}
                      </div>
                      <input
                        type="text"
                        value={member.actorImage || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setCastMembers((prev) =>
                            prev.map((m, i) =>
                              i === idx ? { ...m, actorImage: val } : m
                            )
                          );
                        }}
                        placeholder="Actor portrait URL..."
                        className="sm:col-span-8 bg-white dark:bg-[#141416] border border-zinc-300 dark:border-zinc-700 px-2.5 py-1.5 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="pt-4 border-t border-zinc-200 dark:border-zinc-800 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-zinc-300 dark:border-zinc-700 hover:border-zinc-950 dark:hover:border-white text-xs uppercase tracking-[0.16em] text-zinc-700 dark:text-zinc-300 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
            >
              {saving ? 'Saving…' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
