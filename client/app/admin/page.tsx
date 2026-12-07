'use client';

import React, { useState, useEffect, useCallback, useRef } from 'react';
import Link from 'next/link';
import { BlogPost, ContactMessage, Project } from '@/src/types';
import { useFirebaseAuth } from '@/src/components/auth/FirebaseAuthProvider';
import { PRIMARY_ADMIN_EMAIL } from '@/src/lib/firebase';
import {
  BlogChatMessage,
  fetchAllBlogsForAdmin,
  deleteBlogFromFirestore,
  saveBlogToFirestore,
  seedFlagshipBlogsToFirestore,
  fetchAllProjectsForAdmin,
  saveProjectToFirestore,
  deleteProjectFromFirestore,
  seedPortfolioProjectsToFirestore,
  fetchMessagesForAdmin,
  deleteMessageFromFirestore,
  fetchAllBlogChatsForAdmin,
  deleteBlogChatMessage,
} from '@/src/lib/firestoreData';
import CinematicImage from '@/src/components/blog/CinematicImage';
import AutoBlogStudio from '@/src/components/admin/AutoBlogStudio';

type AdminTab = 'autoblog' | 'blogs' | 'projects' | 'chats' | 'messages' | 'access';

const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80);
}

export default function AdminDashboardPage() {
  const {
    user,
    authReady,
    checkingAdmin,
    isAdmin,
    allowedEmails,
    authError,
    signInWithGoogle,
    signOutAdmin,
    saveAllowedEmails,
  } = useFirebaseAuth();

  const [activeTab, setActiveTab] = useState<AdminTab>('blogs');
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [chats, setChats] = useState<BlogChatMessage[]>([]);
  const [messages, setMessages] = useState<(ContactMessage & { status?: string })[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [seeding, setSeeding] = useState(false);
  const [seedingProjects, setSeedingProjects] = useState(false);

  // Project create/edit form state
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [projectTitle, setProjectTitle] = useState('');
  const [projectSlug, setProjectSlug] = useState('');
  const [projectSlugTouched, setProjectSlugTouched] = useState(false);
  const [projectCategory, setProjectCategory] = useState('Full-Stack');
  const [projectThumbnail, setProjectThumbnail] = useState('/images/hero-cinema.jpg');
  const [projectGithub, setProjectGithub] = useState('');
  const [projectLive, setProjectLive] = useState('');
  const [projectDesc, setProjectDesc] = useState('');
  const [projectContent, setProjectContent] = useState('');
  const [projectTags, setProjectTags] = useState('');
  const [projectFeatured, setProjectFeatured] = useState(true);
  const [uploadingProjectImage, setUploadingProjectImage] = useState(false);
  const [savingProject, setSavingProject] = useState(false);
  const projectFileRef = useRef<HTMLInputElement | null>(null);

  // Admin Gmail allowlist management
  const [newAdminGmail, setNewAdminGmail] = useState('');
  const [savingEmails, setSavingEmails] = useState(false);

  // Expanded inbox message
  const [expandedMessageId, setExpandedMessageId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const tabParam = params.get('tab');
    if (
      tabParam === 'autoblog' ||
      tabParam === 'blogs' ||
      tabParam === 'projects' ||
      tabParam === 'chats' ||
      tabParam === 'messages' ||
      tabParam === 'access'
    ) {
      const id = window.requestAnimationFrame(() => setActiveTab(tabParam));
      return () => window.cancelAnimationFrame(id);
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    setErrorBanner(null);
    try {
      const [blogsList, projectsList, messagesList, chatsList] = await Promise.all([
        fetchAllBlogsForAdmin(),
        fetchAllProjectsForAdmin(),
        fetchMessagesForAdmin(),
        fetchAllBlogChatsForAdmin(),
      ]);
      setBlogs(blogsList);
      setProjects(projectsList);
      setMessages(messagesList);
      setChats(chatsList);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to load dashboard data.');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authReady || checkingAdmin || !isAdmin) return;
    let active = true;
    Promise.all([
      fetchAllBlogsForAdmin(),
      fetchAllProjectsForAdmin(),
      fetchMessagesForAdmin(),
      fetchAllBlogChatsForAdmin(),
    ])
      .then(([blogsList, projectsList, messagesList, chatsList]) => {
        if (!active) return;
        setBlogs(blogsList);
        setProjects(projectsList);
        setMessages(messagesList);
        setChats(chatsList);
      })
      .catch((err: unknown) => {
        if (active) {
          setErrorBanner(
            err instanceof Error ? err.message : 'Failed to load dashboard data.'
          );
        }
      });
    return () => {
      active = false;
    };
  }, [authReady, checkingAdmin, isAdmin]);

  const resetProjectForm = () => {
    setEditingProjectId(null);
    setProjectTitle('');
    setProjectSlug('');
    setProjectSlugTouched(false);
    setProjectCategory('Full-Stack');
    setProjectThumbnail('/images/hero-cinema.jpg');
    setProjectGithub('');
    setProjectLive('');
    setProjectDesc('');
    setProjectContent('');
    setProjectTags('');
    setProjectFeatured(true);
  };

  const handleProjectImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingProjectImage(true);
    setErrorBanner(null);
    try {
      const fd = new FormData();
      fd.append('files', file);
      const res = await fetch('/api/upload', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Image upload failed.');
      if (data.urls?.[0]) {
        setProjectThumbnail(data.urls[0]);
        setStatusBanner('Project cover image uploaded.');
      }
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not upload project image.');
    } finally {
      setUploadingProjectImage(false);
      if (projectFileRef.current) projectFileRef.current.value = '';
    }
  };

  const handleSeedFlagship = async () => {
    if (!user) return;
    setSeeding(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const added = await seedFlagshipBlogsToFirestore(user);
      await loadDashboardData();
      setStatusBanner(
        added > 0
          ? `Synced ${added} flagship magazine articles into Firestore.`
          : 'All flagship magazine articles are already synced in Firestore.'
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to sync flagship articles.');
    } finally {
      setSeeding(false);
    }
  };

  const handleSeedProjects = async () => {
    if (!user) return;
    setSeedingProjects(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const added = await seedPortfolioProjectsToFirestore(user);
      await loadDashboardData();
      setStatusBanner(
        added > 0
          ? `Synced ${added} portfolio projects into Firestore for live editing.`
          : 'All 7 portfolio projects are already synced in Firestore.'
      );
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to sync GitHub projects.');
    } finally {
      setSeedingProjects(false);
    }
  };

  const handleToggleBlogStatus = async (blog: BlogPost) => {
    if (!user) return;
    setErrorBanner(null);
    const nextStatus = blog.status === 'published' ? 'draft' : 'published';
    try {
      await saveBlogToFirestore({ ...blog, status: nextStatus }, user, blog._id);
      setStatusBanner(`Updated "${blog.title}" to ${nextStatus}.`);
      await loadDashboardData();
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not update article status.');
    }
  };

  const handleToggleFeatured = async (blog: BlogPost) => {
    if (!user) return;
    setErrorBanner(null);
    try {
      await saveBlogToFirestore({ ...blog, featured: !blog.featured }, user, blog._id);
      setStatusBanner(
        !blog.featured
          ? `"${blog.title}" is now marked as Lead Feature.`
          : `Removed Lead Feature highlight from "${blog.title}".`
      );
      await loadDashboardData();
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Could not update feature flag.');
    }
  };

  const handleDeleteBlog = async (blogId: string) => {
    setErrorBanner(null);
    try {
      await deleteBlogFromFirestore(blogId);
      setConfirmDeleteId(null);
      setStatusBanner('Article deleted from Firestore.');
      await loadDashboardData();
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete article.');
    }
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSavingProject(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      const tags = projectTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const savedSlug = await saveProjectToFirestore(
        {
          title: projectTitle,
          slug: projectSlug || slugifyText(projectTitle),
          description: projectDesc,
          content: projectContent,
          thumbnail: projectThumbnail || '/images/hero-cinema.jpg',
          category: projectCategory,
          githubUrl: projectGithub || undefined,
          liveUrl: projectLive || undefined,
          tags,
          featured: projectFeatured,
        },
        user,
        editingProjectId || undefined
      );
      resetProjectForm();
      setStatusBanner(
        editingProjectId
          ? `Project updated and live at /projects/${savedSlug}.`
          : `Project published and live at /projects/${savedSlug}.`
      );
      await loadDashboardData();
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setSavingProject(false);
    }
  };

  const startEditProject = (item: Project) => {
    setEditingProjectId(item._id);
    setProjectTitle(item.title);
    setProjectSlug(item.slug);
    setProjectSlugTouched(true);
    setProjectCategory(item.category || 'Full-Stack');
    setProjectThumbnail(item.thumbnail || '/images/hero-cinema.jpg');
    setProjectGithub(item.githubUrl || '');
    setProjectLive(item.liveUrl || '');
    setProjectDesc(item.description);
    setProjectContent(item.content);
    setProjectTags((item.tags || []).join(', '));
    setProjectFeatured(Boolean(item.featured));
  };

  const handleDeleteProject = async (projectId: string) => {
    setErrorBanner(null);
    try {
      await deleteProjectFromFirestore(projectId);
      setConfirmDeleteId(null);
      if (editingProjectId === projectId) resetProjectForm();
      setStatusBanner('Project removed from Firestore.');
      await loadDashboardData();
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete project.');
    }
  };

  const handleDeleteChat = async (chatId: string) => {
    setErrorBanner(null);
    try {
      await deleteBlogChatMessage(chatId);
      setStatusBanner('Reader chat message removed.');
      await loadDashboardData();
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete chat message.');
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    setErrorBanner(null);
    try {
      await deleteMessageFromFirestore(messageId);
      setConfirmDeleteId(null);
      setStatusBanner('Message deleted from inbox.');
      await loadDashboardData();
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to delete message.');
    }
  };

  const handleAddAdminGmail = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newAdminGmail.trim().toLowerCase();
    setErrorBanner(null);
    setStatusBanner(null);

    if (!EMAIL_PATTERN.test(cleaned)) {
      setErrorBanner('Please enter a valid Gmail or Google email address.');
      return;
    }
    if (allowedEmails.includes(cleaned)) {
      setErrorBanner(`${cleaned} is already on the authorized list.`);
      return;
    }
    if (allowedEmails.length >= 10) {
      setErrorBanner('Maximum of 10 authorized Gmail addresses allowed.');
      return;
    }

    setSavingEmails(true);
    try {
      await saveAllowedEmails([...allowedEmails, cleaned]);
      setNewAdminGmail('');
      setStatusBanner(`Added ${cleaned} to authorized admin Gmails.`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to save authorized Gmail.');
    } finally {
      setSavingEmails(false);
    }
  };

  const handleRemoveAdminGmail = async (emailToRemove: string) => {
    if (emailToRemove === PRIMARY_ADMIN_EMAIL) return;
    setSavingEmails(true);
    setErrorBanner(null);
    setStatusBanner(null);
    try {
      await saveAllowedEmails(allowedEmails.filter((e) => e !== emailToRemove));
      setStatusBanner(`Removed ${emailToRemove} from authorized admin Gmails.`);
    } catch (err: unknown) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to update admin Gmail list.');
    } finally {
      setSavingEmails(false);
    }
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    if (Number.isNaN(date.getTime())) return dateStr;
    return date.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  if (!authReady || checkingAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center text-xs uppercase tracking-[0.22em] text-zinc-500">
        Verifying Session…
      </div>
    );
  }

  // Quiet gate for unauthenticated or non-admin visitors (never leaks admin email)
  if (!user || !isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-8 sm:p-10 space-y-6">
          <div className="space-y-2 border-b border-zinc-200 dark:border-white/10 pb-5">
            <div className="text-xs uppercase tracking-[0.22em] text-[#DC2626] font-semibold">
              {user ? 'Reader Account' : 'Sign In Required'}
            </div>
            <h1 className="font-serif text-3xl font-bold text-zinc-950 dark:text-white">
              {user ? 'Explore the Magazine' : 'Sign in with Google'}
            </h1>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {user
                ? 'This workspace is reserved for site editors. You are signed in as a reader and can join live discussions on any article.'
                : 'Sign in with your Google account to continue.'}
            </p>
          </div>

          {authError && (
            <div className="border border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs text-red-700 dark:text-red-200">
              {authError}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            {user ? (
              <>
                <Link
                  href="/blogs"
                  className="flex-1 py-3 px-4 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold text-center transition-colors"
                >
                  Go to Blog &amp; Chat
                </Link>
                <button
                  type="button"
                  onClick={signOutAdmin}
                  className="py-3 px-4 border border-zinc-300 dark:border-white/15 hover:border-zinc-950 dark:hover:border-white text-zinc-700 dark:text-zinc-300 text-xs uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={signInWithGoogle}
                className="flex-1 py-3.5 px-5 bg-zinc-950 text-white dark:bg-white dark:text-zinc-950 hover:opacity-90 text-xs uppercase tracking-[0.18em] font-semibold transition-opacity cursor-pointer"
              >
                Continue with Google
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = blogs.filter((b) => b.status === 'published').length;
  const draftCount = blogs.filter((b) => b.status === 'draft').length;

  return (
    <div className="max-w-6xl mx-auto py-4 space-y-10">
      {/* Top Admin Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-zinc-200 dark:border-white/10 pb-8">
        <div className="space-y-2">
          <div className="flex flex-wrap items-center gap-3 text-xs uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            <span className="text-[#DC2626] font-semibold">Verified Admin Session</span>
            <span>·</span>
            <span className="font-mono text-zinc-700 dark:text-zinc-200 lowercase tracking-normal">
              {user.email}
            </span>
          </div>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-zinc-950 dark:text-white tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm text-zinc-600 dark:text-zinc-400 max-w-2xl">
            Create and edit portfolio projects with GitHub links, publish multi-image magazine stories, moderate reader chat discussions, and manage authorized Gmail accounts.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setActiveTab('autoblog')}
            className="px-5 py-3 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.18em] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            AI Trend &amp; Auto-Blog
          </button>
          <Link
            href="/blogs/create"
            className="px-4 py-3 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0"
          >
            + Manual Post
          </Link>
          <button
            type="button"
            onClick={() => {
              setActiveTab('projects');
              resetProjectForm();
            }}
            className="px-4 py-3 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-zinc-900 dark:text-zinc-100 text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            + Create Project
          </button>
          <button
            type="button"
            onClick={signOutAdmin}
            className="px-4 py-3 border border-red-500/30 hover:border-red-500 text-red-600 dark:text-red-300 text-xs uppercase tracking-[0.16em] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </header>

      {/* KPI Overview Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-5 space-y-1">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Articles
          </div>
          <div className="font-serif text-3xl font-bold text-zinc-950 dark:text-white tabular-nums">
            {blogs.length}
          </div>
          <div className="text-xs text-zinc-500 tabular-nums">
            {publishedCount} live · {draftCount} drafts
          </div>
        </div>

        <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-5 space-y-1">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Projects
          </div>
          <div className="font-serif text-3xl font-bold text-zinc-950 dark:text-white tabular-nums">
            {projects.length}
          </div>
          <div className="text-xs text-zinc-500">GitHub &amp; demos</div>
        </div>

        <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-5 space-y-1">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Reader Chat
          </div>
          <div className="font-serif text-3xl font-bold text-zinc-950 dark:text-white tabular-nums">
            {chats.length}
          </div>
          <div className="text-xs text-zinc-500">Live blog thoughts</div>
        </div>

        <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-5 space-y-1">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Inbox
          </div>
          <div className="font-serif text-3xl font-bold text-zinc-950 dark:text-white tabular-nums">
            {messages.length}
          </div>
          <div className="text-xs text-zinc-500">Contact forms</div>
        </div>

        <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-5 space-y-1 col-span-2 lg:col-span-1">
          <div className="text-[11px] uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400">
            Admin Gmails
          </div>
          <div className="font-serif text-3xl font-bold text-zinc-950 dark:text-white tabular-nums">
            {allowedEmails.length}
          </div>
          <div className="text-xs text-zinc-500">Verified access</div>
        </div>
      </section>

      {errorBanner && (
        <div className="border border-red-500/40 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm text-red-700 dark:text-red-200 flex items-center justify-between gap-4">
          <span className="break-words">{errorBanner}</span>
          <button
            type="button"
            onClick={() => setErrorBanner(null)}
            className="text-xs uppercase tracking-wider shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {statusBanner && (
        <div className="border border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/25 px-4 py-3 text-sm text-emerald-800 dark:text-emerald-200 flex items-center justify-between gap-4">
          <span>{statusBanner}</span>
          <button
            type="button"
            onClick={() => setStatusBanner(null)}
            className="text-xs uppercase tracking-wider shrink-0 cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Underline Navigation Tabs */}
      <div className="flex items-center gap-6 overflow-x-auto border-b border-zinc-200 dark:border-white/10 pb-3">
        {[
          { id: 'autoblog', label: 'AI Auto-Blog Studio' },
          { id: 'blogs', label: `Blog Posts (${blogs.length})` },
          { id: 'projects', label: `Projects (${projects.length})` },
          { id: 'chats', label: `Reader Chat (${chats.length})` },
          { id: 'messages', label: `Inbox (${messages.length})` },
          { id: 'access', label: `Admin Gmails (${allowedEmails.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => {
              setActiveTab(tab.id as AdminTab);
              setConfirmDeleteId(null);
            }}
            className={`pb-2 text-xs uppercase tracking-[0.16em] font-semibold border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'border-[#DC2626] text-zinc-950 dark:text-white'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 0: AI AUTO-BLOG STUDIO */}
      {activeTab === 'autoblog' && (
        <AutoBlogStudio
          user={user}
          existingBlogs={blogs}
          onBlogSaved={loadDashboardData}
        />
      )}

      {/* TAB 1: BLOG POSTS */}
      {activeTab === 'blogs' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-5">
            <div>
              <h2 className="font-serif text-xl font-bold text-zinc-950 dark:text-white">
                Magazine Posts &amp; Drafts
              </h2>
              <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-0.5">
                Create multi-image reviews, cast announcements, and episode trackers directly in Firestore.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleSeedFlagship}
                disabled={seeding}
                className="px-4 py-2.5 border border-zinc-300 dark:border-white/15 hover:border-zinc-950 dark:hover:border-white text-xs uppercase tracking-[0.14em] font-semibold text-zinc-800 dark:text-zinc-200 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {seeding ? 'Syncing…' : 'Sync 6 Flagship Articles'}
              </button>
              <Link
                href="/blogs/create"
                className="px-4 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.14em] font-semibold whitespace-nowrap shrink-0"
              >
                + Create Post
              </Link>
            </div>
          </div>

          {loadingData ? (
            <div className="bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-10 text-center text-xs uppercase tracking-[0.18em] text-zinc-500">
              Loading articles…
            </div>
          ) : blogs.length === 0 ? (
            <div className="bg-zinc-50 dark:bg-[#141416] border border-dashed border-zinc-300 dark:border-white/15 p-12 text-center space-y-4">
              <p className="text-sm text-zinc-700 dark:text-zinc-300">
                No cloud articles saved in Firestore yet.
              </p>
              <Link
                href="/blogs/create"
                className="inline-block px-5 py-2.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs uppercase tracking-[0.16em] font-semibold"
              >
                + Create First Post
              </Link>
            </div>
          ) : (
            <div className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141416] divide-y divide-zinc-200 dark:divide-white/10">
              {blogs.map((blog) => (
                <div
                  key={blog._id}
                  className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-24 h-16 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 overflow-hidden shrink-0">
                      <CinematicImage
                        src={blog.coverImage}
                        alt={blog.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em]">
                        <span className="text-[#DC2626] font-semibold">
                          {blog.subCategory || blog.category}
                        </span>
                        <span className="text-zinc-400">·</span>
                        <span
                          className={
                            blog.status === 'published'
                              ? 'text-emerald-600 dark:text-emerald-400 font-semibold'
                              : 'text-amber-600 dark:text-amber-400 font-semibold'
                          }
                        >
                          {blog.status}
                        </span>
                        {blog.featured && (
                          <>
                            <span className="text-zinc-400">·</span>
                            <span className="font-semibold text-zinc-900 dark:text-white">
                              Lead Feature
                            </span>
                          </>
                        )}
                        <span className="text-zinc-400">·</span>
                        <span className="text-zinc-500 tabular-nums">
                          {formatDate(blog.publishedAt)}
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-bold text-zinc-950 dark:text-white truncate">
                        {blog.title}
                      </h3>
                      <div className="text-xs font-mono text-zinc-500 truncate">
                        /blogs/{blog.slug}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <Link
                      href={`/blogs/${blog.slug}`}
                      className="px-3 py-1.5 border border-zinc-300 dark:border-white/15 hover:border-zinc-950 dark:hover:border-white text-xs text-zinc-800 dark:text-zinc-200"
                    >
                      View
                    </Link>
                    <Link
                      href={`/blogs/${blog.slug}?quickEdit=1`}
                      className="px-3 py-1.5 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold"
                    >
                      Quick Edit
                    </Link>
                    <Link
                      href={`/blogs/create?edit=${encodeURIComponent(blog.slug)}`}
                      className="px-3 py-1.5 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-xs font-semibold text-zinc-950 dark:text-white"
                    >
                      Full Edit
                    </Link>
                    <button
                      type="button"
                      onClick={() => handleToggleBlogStatus(blog)}
                      className="px-3 py-1.5 border border-zinc-300 dark:border-white/15 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
                    >
                      {blog.status === 'published' ? 'Unpublish' : 'Publish'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleToggleFeatured(blog)}
                      className="px-3 py-1.5 border border-zinc-300 dark:border-white/15 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer"
                    >
                      {blog.featured ? 'Unfeature' : 'Feature'}
                    </button>
                    {confirmDeleteId === blog._id ? (
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDeleteBlog(blog._id)}
                          className="px-3 py-1.5 bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1.5 text-xs text-zinc-500 cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(blog._id)}
                        className="px-3 py-1.5 border border-red-500/30 hover:border-red-500 text-xs text-red-600 dark:text-red-400 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: PROJECTS (CREATE & EDIT WITH GITHUB + COVER UPLOAD) */}
      {activeTab === 'projects' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveProject}
            className="lg:col-span-5 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 space-y-4 h-fit"
          >
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/10 pb-3">
              <div>
                <div className="text-xs uppercase tracking-[0.18em] text-[#DC2626] font-semibold">
                  {editingProjectId ? 'Edit Existing Project' : 'Create New Project'}
                </div>
                <h2 className="font-serif text-xl font-bold text-zinc-950 dark:text-white mt-0.5">
                  Project &amp; GitHub Details
                </h2>
              </div>
              {editingProjectId && (
                <button
                  type="button"
                  onClick={resetProjectForm}
                  className="text-xs uppercase tracking-wider text-zinc-500 hover:text-zinc-950 dark:hover:text-white cursor-pointer"
                >
                  + New
                </button>
              )}
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                Project Title *
              </label>
              <input
                type="text"
                value={projectTitle}
                onChange={(e) => {
                  setProjectTitle(e.target.value);
                  if (!projectSlugTouched) {
                    setProjectSlug(slugifyText(e.target.value));
                  }
                }}
                required
                placeholder="e.g. Cinema Editorial Platform"
                className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                  URL Slug
                </label>
                <input
                  type="text"
                  value={projectSlug}
                  onChange={(e) => {
                    setProjectSlugTouched(true);
                    setProjectSlug(slugifyText(e.target.value));
                  }}
                  placeholder="auto-slug"
                  className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs font-mono text-zinc-800 dark:text-zinc-200 focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                  Category
                </label>
                <input
                  type="text"
                  value={projectCategory}
                  onChange={(e) => setProjectCategory(e.target.value)}
                  placeholder="Full-Stack / AI / Web"
                  className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>

            {/* Cover Image Upload + Preview */}
            <div className="space-y-2">
              <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                Cover Thumbnail
              </label>
              <div className="aspect-[16/9] bg-zinc-200 dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/10 overflow-hidden">
                <CinematicImage
                  src={projectThumbnail}
                  alt="Project cover preview"
                  className="w-full h-full object-cover"
                />
              </div>
              <input
                ref={projectFileRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={handleProjectImageUpload}
                className="hidden"
                id="project-cover-upload"
              />
              <label
                htmlFor="project-cover-upload"
                className="block w-full text-center py-2 border border-dashed border-zinc-400 dark:border-white/25 hover:border-[#DC2626] text-xs uppercase tracking-[0.14em] font-semibold text-zinc-800 dark:text-zinc-200 cursor-pointer"
              >
                {uploadingProjectImage ? 'Uploading Image…' : 'Upload Project Screenshot'}
              </label>
              <input
                type="text"
                value={projectThumbnail}
                onChange={(e) => setProjectThumbnail(e.target.value)}
                placeholder="/images/hero-cinema.jpg or /api/uploads/..."
                className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs font-mono text-zinc-700 dark:text-zinc-300 focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                  GitHub Repository URL
                </label>
                <input
                  type="url"
                  value={projectGithub}
                  onChange={(e) => setProjectGithub(e.target.value)}
                  placeholder="https://github.com/user/repo"
                  className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                  Live Demo URL (optional)
                </label>
                <input
                  type="url"
                  value={projectLive}
                  onChange={(e) => setProjectLive(e.target.value)}
                  placeholder="https://your-demo.vercel.app"
                  className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                Short Summary *
              </label>
              <textarea
                value={projectDesc}
                onChange={(e) => setProjectDesc(e.target.value)}
                required
                rows={2}
                placeholder="One or two sentences summarizing what this project solves."
                className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                Architecture &amp; Details *
              </label>
              <textarea
                value={projectContent}
                onChange={(e) => setProjectContent(e.target.value)}
                required
                rows={5}
                placeholder="Explain features, tech choices, challenges solved, and links..."
                className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2.5 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.14em] text-zinc-500 mb-1.5">
                Tech Stack Tags (comma-separated)
              </label>
              <input
                type="text"
                value={projectTags}
                onChange={(e) => setProjectTags(e.target.value)}
                placeholder="Next.js, TypeScript, Firebase, Tailwind CSS"
                className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-3.5 py-2 text-xs text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <label className="inline-flex items-center gap-2.5 text-xs text-zinc-700 dark:text-zinc-300 cursor-pointer">
              <input
                type="checkbox"
                checked={projectFeatured}
                onChange={(e) => setProjectFeatured(e.target.checked)}
                className="accent-[#DC2626]"
              />
              Show in Featured Projects on the Home Page
            </label>

            <div className="flex gap-3 pt-2">
              <button
                type="submit"
                disabled={savingProject}
                className="flex-1 py-2.5 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
              >
                {savingProject
                  ? 'Saving…'
                  : editingProjectId
                  ? 'Update Project'
                  : 'Create Project'}
              </button>
              {editingProjectId && (
                <button
                  type="button"
                  onClick={resetProjectForm}
                  className="px-4 py-2.5 border border-zinc-300 dark:border-white/15 text-xs uppercase tracking-wider text-zinc-700 dark:text-zinc-300 cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141416] divide-y divide-zinc-200 dark:divide-white/10 h-fit">
            <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-zinc-50 dark:bg-[#101012]">
              <div>
                <div className="text-[11px] uppercase tracking-[0.16em] text-[#DC2626] font-semibold">
                  Portfolio Showcase
                </div>
                <p className="text-xs text-zinc-600 dark:text-zinc-400">
                  Your 7 portfolio projects (including PETALFALL &amp; StoryAgent) are live on /projects. Sync them to Firestore anytime to customize from here.
                </p>
              </div>
              <button
                type="button"
                onClick={handleSeedProjects}
                disabled={seedingProjects}
                className="px-4 py-2 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-xs uppercase tracking-[0.14em] font-semibold text-zinc-800 dark:text-zinc-200 disabled:opacity-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {seedingProjects ? 'Syncing…' : 'Sync All 7 Projects'}
              </button>
            </div>
            {projects.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                  All 7 portfolio projects are live via built-in catalog.
                </p>
                <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                  Click &ldquo;Sync All 7 Projects&rdquo; above to load them into Firestore for editing, or add a brand-new project on the left.
                </p>
              </div>
            ) : (
              projects.map((proj) => (
                <div
                  key={proj._id}
                  className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-4 min-w-0">
                    <div className="w-20 h-14 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 overflow-hidden shrink-0">
                      <CinematicImage
                        src={proj.thumbnail}
                        alt={proj.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 space-y-0.5">
                      <div className="font-serif text-lg font-bold text-zinc-950 dark:text-white truncate">
                        {proj.title}
                      </div>
                      <div className="text-xs font-mono text-zinc-500 truncate">
                        /projects/{proj.slug} · {proj.category || 'Engineering'}
                      </div>
                      {proj.githubUrl && (
                        <a
                          href={proj.githubUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#DC2626] hover:underline inline-block"
                        >
                          GitHub Repo ↗
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="px-3 py-1.5 border border-zinc-300 dark:border-white/15 text-xs text-zinc-800 dark:text-zinc-200"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => startEditProject(proj)}
                      className="px-3 py-1.5 border border-zinc-300 dark:border-white/15 hover:border-[#DC2626] text-xs font-semibold text-zinc-950 dark:text-white cursor-pointer"
                    >
                      Edit
                    </button>
                    {confirmDeleteId === proj._id ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteProject(proj._id)}
                        className="px-3 py-1.5 bg-[#DC2626] text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(proj._id)}
                        className="px-3 py-1.5 border border-red-500/30 text-xs text-red-600 dark:text-red-400 cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* TAB 3: LIVE READER CHAT MODERATION */}
      {activeTab === 'chats' && (
        <section className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141416] divide-y divide-zinc-200 dark:divide-white/10">
          {chats.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-500">
              No reader discussion messages yet. When signed-in readers share their thoughts on any blog post, they appear here for moderation.
            </div>
          ) : (
            chats.map((chat) => (
              <div
                key={chat.id}
                className="p-5 flex flex-col sm:flex-row justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-zinc-950 dark:text-white">
                      {chat.authorName}
                    </span>
                    <span className="text-zinc-400">·</span>
                    <span className="uppercase tracking-[0.12em] text-[#DC2626] font-semibold">
                      {chat.sentiment}
                    </span>
                    <span className="text-zinc-400">·</span>
                    <Link
                      href={`/blogs/${chat.blogSlug}`}
                      className="text-zinc-500 hover:text-zinc-950 dark:hover:text-white underline"
                    >
                      {chat.blogTitle}
                    </Link>
                  </div>
                  <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                    {chat.text}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {formatDate(chat.createdAt)}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleDeleteChat(chat.id)}
                    className="px-3 py-1.5 border border-red-500/30 hover:border-red-500 text-xs text-red-600 dark:text-red-400 cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 4: CONTACT MESSAGES */}
      {activeTab === 'messages' && (
        <section className="border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#141416] divide-y divide-zinc-200 dark:divide-white/10">
          {messages.length === 0 ? (
            <div className="p-10 text-center text-xs text-zinc-500">
              No contact inquiries yet. Submissions from /contact appear here automatically.
            </div>
          ) : (
            messages.map((msg) => (
              <div key={msg._id} className="p-5 flex flex-col sm:flex-row justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="font-semibold text-zinc-950 dark:text-white">
                      {msg.name}
                    </span>
                    <span className="text-xs font-mono text-zinc-500">&lt;{msg.email}&gt;</span>
                  </div>
                  <div className="text-xs uppercase tracking-[0.14em] text-[#DC2626] font-semibold">
                    {msg.subject}
                  </div>
                  <p
                    className={`text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed ${
                      expandedMessageId === msg._id ? '' : 'line-clamp-2'
                    }`}
                  >
                    {msg.message}
                  </p>
                  {msg.message.length > 140 && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedMessageId(expandedMessageId === msg._id ? null : msg._id)
                      }
                      className="text-xs text-zinc-500 hover:text-zinc-950 dark:hover:text-white underline cursor-pointer"
                    >
                      {expandedMessageId === msg._id ? 'Show less' : 'Read full message'}
                    </button>
                  )}
                </div>
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <span className="text-xs text-zinc-500 tabular-nums">
                    {formatDate(msg.createdAt)}
                  </span>
                  <div className="flex items-center gap-3">
                    <a
                      href={`mailto:${msg.email}?subject=Re: ${encodeURIComponent(msg.subject)}`}
                      className="text-xs uppercase tracking-wider text-emerald-600 dark:text-emerald-400"
                    >
                      Reply
                    </a>
                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(msg._id)}
                      className="text-xs uppercase tracking-wider text-red-600 dark:text-red-400 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </section>
      )}

      {/* TAB 5: AUTHORIZED ADMIN GMAIL ACCESS */}
      {activeTab === 'access' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 space-y-6">
            <div className="border-b border-zinc-200 dark:border-white/10 pb-4">
              <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                Gmail Role-Based Access
              </div>
              <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white mt-1">
                Authorized Admin Gmail Accounts
              </h2>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                Normal Google users sign in as readers to chat on blog articles. Only verified Gmail accounts listed here unlock the Admin Dashboard, Create Post, and Project Management.
              </p>
            </div>

            <div className="divide-y divide-zinc-200 dark:divide-white/10 border border-zinc-200 dark:border-white/10 bg-white dark:bg-[#0A0A0A]">
              {allowedEmails.map((email) => {
                const isPrimary = email === PRIMARY_ADMIN_EMAIL;
                return (
                  <div
                    key={email}
                    className="px-4 py-3.5 flex items-center justify-between gap-4"
                  >
                    <div className="space-y-0.5">
                      <div className="font-mono text-sm text-zinc-950 dark:text-white">
                        {email}
                      </div>
                      <div className="text-[11px] uppercase tracking-[0.14em] text-zinc-500">
                        {isPrimary
                          ? 'Primary Owner Gmail (Protected)'
                          : 'Authorized Admin Gmail'}
                      </div>
                    </div>
                    {!isPrimary && (
                      <button
                        type="button"
                        onClick={() => handleRemoveAdminGmail(email)}
                        disabled={savingEmails}
                        className="px-3 py-1.5 border border-red-500/30 hover:border-red-500 text-xs text-red-600 dark:text-red-400 cursor-pointer"
                      >
                        Revoke
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <form
            onSubmit={handleAddAdminGmail}
            className="lg:col-span-5 bg-zinc-50 dark:bg-[#141416] border border-zinc-200 dark:border-white/10 p-6 sm:p-8 space-y-5 h-fit"
          >
            <div className="border-b border-zinc-200 dark:border-white/10 pb-4">
              <div className="text-xs uppercase tracking-[0.2em] text-[#DC2626] font-semibold">
                Add Another Gmail
              </div>
              <h3 className="font-serif text-xl font-bold text-zinc-950 dark:text-white mt-1">
                Grant Admin Access
              </h3>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-[0.16em] text-zinc-500 mb-2">
                Google / Gmail Address
              </label>
              <input
                type="email"
                value={newAdminGmail}
                onChange={(e) => setNewAdminGmail(e.target.value)}
                required
                placeholder="your-other-email@gmail.com"
                className="w-full bg-white dark:bg-[#0A0A0A] border border-zinc-300 dark:border-white/15 px-4 py-3 text-sm text-zinc-950 dark:text-white focus:outline-none focus:border-[#DC2626]"
              />
            </div>

            <button
              type="submit"
              disabled={savingEmails}
              className="w-full py-3 bg-[#DC2626] hover:bg-red-700 disabled:opacity-50 text-white text-xs uppercase tracking-[0.18em] font-semibold transition-colors cursor-pointer"
            >
              {savingEmails ? 'Saving to Firestore…' : 'Authorize Gmail for Admin'}
            </button>
          </form>
        </section>
      )}
    </div>
  );
}