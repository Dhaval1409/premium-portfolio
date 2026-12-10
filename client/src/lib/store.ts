import slugify from 'slugify';
import { BlogPost, ContactMessage, Project } from '@/src/types';
import { TRENDING_BLOG_POSTS } from './trendingBlogs';
import { PORTFOLIO_PROJECTS } from './portfolioProjects';

const INITIAL_PROJECTS: Project[] = PORTFOLIO_PROJECTS;

interface PortfolioStore {
  version: number;
  blogs: BlogPost[];
  projects: Project[];
  messages: ContactMessage[];
}

const STORE_VERSION = 17;

declare global {
  var __portfolioStore: PortfolioStore | undefined;
}

function getStore(): PortfolioStore {
  if (!globalThis.__portfolioStore || globalThis.__portfolioStore.version !== STORE_VERSION) {
    globalThis.__portfolioStore = {
      version: STORE_VERSION,
      blogs: TRENDING_BLOG_POSTS.map((b) => ({ ...b })),
      projects: INITIAL_PROJECTS.map((p) => ({ ...p })),
      messages: [
        {
          _id: 'msg-welcome-01',
          name: 'Aarav Patel',
          email: 'aarav@example.com',
          subject: 'Matrubhumi Review & Doomsday Advance Tracker',
          message:
            'Loved the side-by-side YouTube reviewer comparison on Matrubhumi and the rumour verification tags on Avengers: Doomsday!',
          createdAt: '2026-12-04T15:30:00.000Z',
        },
      ],
    };
  }
  return globalThis.__portfolioStore;
}

export function listBlogs(): BlogPost[] {
  return [...getStore().blogs]
    .filter((b) => b.status === 'published')
    .sort(
      (a, b) =>
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
}

export function getBlogBySlug(slug: string): BlogPost | undefined {
  const decoded = decodeURIComponent(slug).toLowerCase().trim();
  return getStore().blogs.find((b) => b.slug.toLowerCase() === decoded);
}

export function createBlogPost(input: Partial<BlogPost>): BlogPost {
  const store = getStore();
  const title = (input.title || 'Untitled Article').trim();
  const baseSlug =
    (input.slug || '').trim().toLowerCase() ||
    slugify(title, { lower: true, strict: true, trim: true }) ||
    `post-${Date.now()}`;

  // Ensure unique slug if duplicate exists
  let slug = baseSlug;
  let counter = 2;
  while (store.blogs.some((b) => b.slug.toLowerCase() === slug)) {
    slug = `${baseSlug}-${counter++}`;
  }

  const content = input.content || '';
  const wordCount = content.trim() ? content.trim().split(/\s+/).length : 200;

  const newPost: BlogPost = {
    _id: `blog-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    slug,
    summary: input.summary || '',
    content,
    category: (input.category as BlogPost['category']) || 'movies',
    subCategory: input.subCategory || '',
    coverImage: input.coverImage || '/images/hero-cinema.jpg',
    galleryImages: Array.isArray(input.galleryImages) ? input.galleryImages : [],
    castMembers: Array.isArray(input.castMembers) ? input.castMembers : [],
    tags: Array.isArray(input.tags) ? input.tags : [],
    relatedSlugs: Array.isArray(input.relatedSlugs) ? input.relatedSlugs : [],
    contentBlocks: Array.isArray(input.contentBlocks) ? input.contentBlocks : [],
    rating: input.rating || undefined,
    releaseDate: input.releaseDate || undefined,
    director: input.director || undefined,
    production: input.production || undefined,
    trailerUrl: input.trailerUrl || undefined,
    pros: Array.isArray(input.pros) ? input.pros : [],
    cons: Array.isArray(input.cons) ? input.cons : [],
    audienceReaction: input.audienceReaction || undefined,
    finalVerdict: input.finalVerdict || undefined,
    rumourStatus: input.rumourStatus || undefined,
    reviewerComparisons: Array.isArray(input.reviewerComparisons)
      ? input.reviewerComparisons
      : [],
    episodes: Array.isArray(input.episodes) ? input.episodes : [],
    rumoursList: Array.isArray(input.rumoursList) ? input.rumoursList : [],
    whereToWatch: Array.isArray(input.whereToWatch) ? input.whereToWatch : [],
    boxOffice: input.boxOffice || undefined,
    faqs: Array.isArray(input.faqs) ? input.faqs : [],
    featured: Boolean(input.featured),
    status: input.status === 'draft' ? 'draft' : 'published',
    readTime:
      input.readTime || `${Math.max(1, Math.ceil(wordCount / 200))} min read`,
    publishedAt: new Date().toISOString(),
  };

  store.blogs.unshift(newPost);
  return newPost;
}

export function updateBlogPost(
  id: string,
  input: Partial<BlogPost>
): BlogPost | null {
  const store = getStore();
  const idx = store.blogs.findIndex((b) => b._id === id);
  if (idx === -1) return null;

  const existing = store.blogs[idx];
  const updatedTitle = input.title ? input.title.trim() : existing.title;
  const updatedSlug = input.slug
    ? input.slug.trim().toLowerCase()
    : slugify(updatedTitle, { lower: true, strict: true, trim: true });

  const updated: BlogPost = {
    ...existing,
    ...input,
    _id: existing._id,
    title: updatedTitle,
    slug: updatedSlug,
    updatedAt: new Date().toISOString(),
  };

  store.blogs[idx] = updated;
  return updated;
}

export function deleteBlogPost(id: string): boolean {
  const store = getStore();
  const before = store.blogs.length;
  store.blogs = store.blogs.filter((b) => b._id !== id);
  return store.blogs.length < before;
}

export function listProjects(featuredOnly = false): Project[] {
  const projects = [...getStore().projects].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return featuredOnly ? projects.filter((p) => p.featured) : projects;
}

export function getProjectBySlug(slug: string): Project | undefined {
  const decoded = decodeURIComponent(slug).toLowerCase().trim();
  return getStore().projects.find((p) => p.slug.toLowerCase() === decoded);
}

export function createProjectEntry(input: Partial<Project>): Project {
  const store = getStore();
  const title = (input.title || 'Untitled Project').trim();
  const slug =
    (input.slug || '').trim().toLowerCase() ||
    slugify(title, { lower: true, strict: true, trim: true });

  const newProject: Project = {
    _id: `proj-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title,
    slug,
    description: input.description || '',
    content: input.content || '',
    thumbnail: input.thumbnail || '/images/hero-cinema.jpg',
    tags: Array.isArray(input.tags) ? input.tags : [],
    category: input.category || 'Development',
    liveUrl: input.liveUrl,
    githubUrl: input.githubUrl,
    featured: input.featured ?? true,
    createdAt: new Date().toISOString(),
  };

  store.projects.unshift(newProject);
  return newProject;
}

export function updateProjectEntry(
  id: string,
  input: Partial<Project>
): Project | null {
  const store = getStore();
  const idx = store.projects.findIndex((p) => p._id === id);
  if (idx === -1) return null;

  const updated: Project = {
    ...store.projects[idx],
    ...input,
    _id: store.projects[idx]._id,
  };
  store.projects[idx] = updated;
  return updated;
}

export function deleteProjectEntry(id: string): boolean {
  const store = getStore();
  const before = store.projects.length;
  store.projects = store.projects.filter((p) => p._id !== id);
  return store.projects.length < before;
}

export function listMessages(): ContactMessage[] {
  return [...getStore().messages].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
}

export function createMessage(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): ContactMessage {
  const store = getStore();
  const entry: ContactMessage = {
    _id: `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    email: input.email.trim(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };
  store.messages.unshift(entry);
  return entry;
}

export function deleteMessage(id: string): boolean {
  const store = getStore();
  const before = store.messages.length;
  store.messages = store.messages.filter((m) => m._id !== id);
  return store.messages.length < before;
}
