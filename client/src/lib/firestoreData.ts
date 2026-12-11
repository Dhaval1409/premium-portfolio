'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  where,
  limit,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
import {
  BlogCategory,
  BlogPost,
  ContactMessage,
  Project,
} from '@/src/types';
import {
  db,
  handleFirestoreError,
  OperationType,
} from '@/src/lib/firebase';
import { TRENDING_BLOG_POSTS } from '@/src/lib/trendingBlogs';
import { PORTFOLIO_PROJECTS } from '@/src/lib/portfolioProjects';

const ALLOWED_BLOG_CATEGORIES: BlogCategory[] = [
  'movies',
  'drama',
  'news',
  'rumours',
  'tech',
  'study',
];

function sanitizeId(raw: string): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 120);
  return cleaned.length >= 2 ? cleaned : `post-${Date.now()}`;
}

function clampString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function clampStringList(list: unknown, maxItems: number, maxItemLen = 160): string[] {
  if (!Array.isArray(list)) return [];
  return list
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.trim().slice(0, maxItemLen));
}

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === 'object' && !(value instanceof Timestamp)) {
    const cleaned: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        cleaned[k] = stripUndefined(v);
      }
    }
    return cleaned as T;
  }
  return value;
}

function buildChangedFields(
  nextPayload: Record<string, unknown>,
  existingData: Record<string, unknown>
): Record<string, unknown> {
  const diff: Record<string, unknown> = {};
  for (const [key, nextVal] of Object.entries(nextPayload)) {
    const prevVal = existingData[key];
    // Avoid adding brand-new empty arrays when the field didn't exist before
    if (prevVal === undefined && Array.isArray(nextVal) && nextVal.length === 0) {
      continue;
    }
    if (JSON.stringify(prevVal) !== JSON.stringify(nextVal)) {
      diff[key] = nextVal;
    }
  }
  return diff;
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.length > 0) {
    return value;
  }
  return new Date().toISOString();
}

function docToBlogPost(id: string, data: Record<string, unknown>): BlogPost {
  return {
    _id: id,
    title: String(data.title || ''),
    slug: String(data.slug || id),
    summary: String(data.summary || ''),
    content: String(data.content || ''),
    category: (ALLOWED_BLOG_CATEGORIES.includes(data.category as BlogCategory)
      ? (data.category as BlogCategory)
      : 'movies'),
    subCategory: typeof data.subCategory === 'string' ? data.subCategory : undefined,
    coverImage: String(data.coverImage || '/images/hero-cinema.jpg'),
    galleryImages: Array.isArray(data.galleryImages) ? (data.galleryImages as BlogPost['galleryImages']) : undefined,
    castMembers: Array.isArray(data.castMembers) ? (data.castMembers as BlogPost['castMembers']) : undefined,
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    relatedSlugs: Array.isArray(data.relatedSlugs) ? (data.relatedSlugs as string[]) : undefined,
    rating: typeof data.rating === 'string' ? data.rating : undefined,
    releaseDate: typeof data.releaseDate === 'string' ? data.releaseDate : undefined,
    director: typeof data.director === 'string' ? data.director : undefined,
    production: typeof data.production === 'string' ? data.production : undefined,
    trailerUrl: typeof data.trailerUrl === 'string' ? data.trailerUrl : undefined,
    pros: Array.isArray(data.pros) ? (data.pros as string[]) : undefined,
    cons: Array.isArray(data.cons) ? (data.cons as string[]) : undefined,
    audienceReaction: typeof data.audienceReaction === 'string' ? data.audienceReaction : undefined,
    finalVerdict: typeof data.finalVerdict === 'string' ? data.finalVerdict : undefined,
    rumourStatus: typeof data.rumourStatus === 'string' ? (data.rumourStatus as BlogPost['rumourStatus']) : undefined,
    reviewerComparisons: Array.isArray(data.reviewerComparisons)
      ? (data.reviewerComparisons as BlogPost['reviewerComparisons'])
      : undefined,
    episodes: Array.isArray(data.episodes) ? (data.episodes as BlogPost['episodes']) : undefined,
    rumoursList: Array.isArray(data.rumoursList) ? (data.rumoursList as BlogPost['rumoursList']) : undefined,
    whereToWatch: Array.isArray(data.whereToWatch) ? (data.whereToWatch as BlogPost['whereToWatch']) : undefined,
    boxOffice: data.boxOffice && typeof data.boxOffice === 'object' ? (data.boxOffice as BlogPost['boxOffice']) : undefined,
    faqs: Array.isArray(data.faqs) ? (data.faqs as BlogPost['faqs']) : undefined,
    featured: Boolean(data.featured),
    status: data.status === 'draft' ? 'draft' : 'published',
    publishedAt: typeof data.publishedAt === 'string' ? data.publishedAt : timestampToIso(data.createdAt),
    createdAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
    readTime: String(data.readTime || '4 min read'),
  };
}

function docToProject(id: string, data: Record<string, unknown>): Project {
  return {
    _id: id,
    title: String(data.title || ''),
    slug: String(data.slug || id),
    description: String(data.description || ''),
    content: String(data.content || ''),
    thumbnail: String(data.thumbnail || '/images/hero-cinema.jpg'),
    category: typeof data.category === 'string' ? data.category : 'Development',
    githubUrl: typeof data.githubUrl === 'string' ? data.githubUrl : undefined,
    liveUrl: typeof data.liveUrl === 'string' ? data.liveUrl : undefined,
    tags: Array.isArray(data.tags) ? (data.tags as string[]) : [],
    featured: Boolean(data.featured),
    createdAt: timestampToIso(data.createdAt),
  };
}

export async function fetchPublishedBlogsFromFirestore(): Promise<BlogPost[]> {
  const path = 'blogs';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'published'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => docToBlogPost(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  } catch (error) {
    console.warn('Firestore published blogs fetch skipped/failed:', error);
    return [];
  }
}

export async function fetchBlogBySlugFromFirestore(slug: string): Promise<BlogPost | null> {
  const cleanSlug = sanitizeId(slug);
  try {
    const snap = await getDoc(doc(db, 'blogs', cleanSlug));
    if (!snap.exists()) return null;
    return docToBlogPost(snap.id, snap.data() as Record<string, unknown>);
  } catch {
    return null;
  }
}

export async function fetchAllBlogsForAdmin(): Promise<BlogPost[]> {
  const path = 'blogs';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => docToBlogPost(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export interface SaveBlogInput {
  title: string;
  slug?: string;
  summary: string;
  content: string;
  category: BlogCategory;
  subCategory?: string;
  coverImage?: string;
  galleryImages?: BlogPost['galleryImages'];
  castMembers?: BlogPost['castMembers'];
  tags?: string[];
  relatedSlugs?: string[];
  rating?: string;
  releaseDate?: string;
  director?: string;
  production?: string;
  trailerUrl?: string;
  pros?: string[];
  cons?: string[];
  audienceReaction?: string;
  finalVerdict?: string;
  rumourStatus?: BlogPost['rumourStatus'];
  reviewerComparisons?: BlogPost['reviewerComparisons'];
  episodes?: BlogPost['episodes'];
  rumoursList?: BlogPost['rumoursList'];
  whereToWatch?: BlogPost['whereToWatch'];
  boxOffice?: BlogPost['boxOffice'];
  faqs?: BlogPost['faqs'];
  featured?: boolean;
  status?: 'draft' | 'published';
  publishedAt?: string;
  readTime?: string;
}

function buildBlogPayload(input: SaveBlogInput, slug: string): Record<string, unknown> {
  const content = clampString(input.content, 50000);
  const words = content.split(/\s+/).filter(Boolean).length;
  const computedReadTime = `${Math.max(1, Math.ceil(words / 200))} min read`;

  const payload: Record<string, unknown> = {
    title: clampString(input.title, 240),
    slug,
    summary: clampString(input.summary, 1000),
    content,
    category: ALLOWED_BLOG_CATEGORIES.includes(input.category) ? input.category : 'movies',
    coverImage: clampString(input.coverImage || '/images/hero-cinema.jpg', 2000) || '/images/hero-cinema.jpg',
    tags: clampStringList(input.tags, 15),
    readTime: clampString(input.readTime || computedReadTime, 40) || computedReadTime,
    featured: Boolean(input.featured),
    status: input.status === 'draft' ? 'draft' : 'published',
    publishedAt: clampString(input.publishedAt || new Date().toISOString(), 64),
  };

  const optionalStrings: [keyof SaveBlogInput, number][] = [
    ['subCategory', 80],
    ['rating', 32],
    ['releaseDate', 80],
    ['director', 160],
    ['production', 160],
    ['trailerUrl', 2000],
    ['audienceReaction', 2000],
    ['finalVerdict', 2000],
  ];

  for (const [key, maxLen] of optionalStrings) {
    const val = clampString(input[key], maxLen);
    if (val) payload[key] = val;
  }

  if (
    input.rumourStatus &&
    ['Confirmed', 'Reported', 'Unverified', 'Debunked'].includes(input.rumourStatus)
  ) {
    payload.rumourStatus = input.rumourStatus;
  }

  const related = clampStringList(input.relatedSlugs, 10);
  if (related.length > 0) payload.relatedSlugs = related;

  const pros = clampStringList(input.pros, 10);
  if (pros.length > 0) payload.pros = pros;

  const cons = clampStringList(input.cons, 10);
  if (cons.length > 0) payload.cons = cons;

  if (Array.isArray(input.galleryImages)) {
    payload.galleryImages = stripUndefined(input.galleryImages.slice(0, 20));
  }
  if (Array.isArray(input.castMembers)) {
    payload.castMembers = stripUndefined(input.castMembers.slice(0, 20));
  }
  if (Array.isArray(input.reviewerComparisons) && input.reviewerComparisons.length > 0) {
    payload.reviewerComparisons = stripUndefined(input.reviewerComparisons.slice(0, 15));
  }
  if (Array.isArray(input.episodes) && input.episodes.length > 0) {
    payload.episodes = stripUndefined(input.episodes.slice(0, 30));
  }
  if (Array.isArray(input.rumoursList) && input.rumoursList.length > 0) {
    payload.rumoursList = stripUndefined(input.rumoursList.slice(0, 15));
  }
  if (Array.isArray(input.whereToWatch) && input.whereToWatch.length > 0) {
    payload.whereToWatch = stripUndefined(input.whereToWatch.slice(0, 10));
  }
  if (Array.isArray(input.faqs) && input.faqs.length > 0) {
    payload.faqs = stripUndefined(input.faqs.slice(0, 12));
  }
  if (input.boxOffice && typeof input.boxOffice === 'object') {
    payload.boxOffice = stripUndefined(input.boxOffice);
  }

  return payload;
}

export async function saveBlogToFirestore(
  input: SaveBlogInput,
  user: User,
  existingId?: string
): Promise<string> {
  const cleanSlug = sanitizeId(input.slug || input.title);
  const docId = existingId ? sanitizeId(existingId) : cleanSlug;
  const path = `blogs/${docId}`;
  const docRef = doc(db, 'blogs', docId);
  const basePayload = buildBlogPayload(input, cleanSlug);
  let activeOperation: OperationType = OperationType.GET;

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      activeOperation = OperationType.UPDATE;
      const existingData = existingSnap.data() as Record<string, unknown>;
      const changedFields = buildChangedFields(basePayload, existingData);
      await updateDoc(docRef, {
        ...changedFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      activeOperation = OperationType.CREATE;
      await setDoc(docRef, {
        ...basePayload,
        authorUid: user.uid,
        authorEmail: (user.email || '').toLowerCase(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return cleanSlug;
  } catch (error) {
    handleFirestoreError(error, activeOperation, path);
  }
}

export async function deleteBlogFromFirestore(blogId: string): Promise<void> {
  const cleanId = sanitizeId(blogId);
  const path = `blogs/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'blogs', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedFlagshipBlogsToFirestore(user: User): Promise<number> {
  let count = 0;
  for (const post of TRENDING_BLOG_POSTS.slice(0, 6)) {
    const cleanSlug = sanitizeId(post.slug);
    const ref = doc(db, 'blogs', cleanSlug);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await saveBlogToFirestore(
        {
          title: post.title,
          slug: cleanSlug,
          summary: post.summary,
          content: post.content,
          category: post.category,
          subCategory: post.subCategory,
          coverImage: post.coverImage,
          galleryImages: post.galleryImages,
          castMembers: post.castMembers,
          tags: post.tags,
          relatedSlugs: post.relatedSlugs,
          rating: post.rating,
          releaseDate: post.releaseDate,
          director: post.director,
          production: post.production,
          trailerUrl: post.trailerUrl,
          pros: post.pros,
          cons: post.cons,
          audienceReaction: post.audienceReaction,
          finalVerdict: post.finalVerdict,
          rumourStatus: post.rumourStatus,
          reviewerComparisons: post.reviewerComparisons,
          episodes: post.episodes,
          rumoursList: post.rumoursList,
          whereToWatch: post.whereToWatch,
          boxOffice: post.boxOffice,
          faqs: post.faqs,
          featured: post.featured,
          status: post.status,
          publishedAt: post.publishedAt,
          readTime: post.readTime,
        },
        user
      );
      count += 1;
    }
  }
  return count;
}

export async function fetchAllProjectsForAdmin(): Promise<Project[]> {
  const path = 'projects';
  try {
    const q = query(collection(db, path), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => docToProject(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProjectToFirestore(
  input: {
    title: string;
    slug?: string;
    description: string;
    content: string;
    thumbnail?: string;
    category?: string;
    githubUrl?: string;
    liveUrl?: string;
    tags?: string[];
    featured?: boolean;
  },
  user: User,
  existingId?: string
): Promise<string> {
  const cleanSlug = sanitizeId(input.slug || input.title);
  const docId = existingId ? sanitizeId(existingId) : cleanSlug;
  const path = `projects/${docId}`;
  const docRef = doc(db, 'projects', docId);

  const basePayload: Record<string, unknown> = {
    title: clampString(input.title, 200),
    slug: cleanSlug,
    description: clampString(input.description, 1000),
    content: clampString(input.content, 20000),
    thumbnail: clampString(input.thumbnail || '/images/hero-cinema.jpg', 2000) || '/images/hero-cinema.jpg',
    tags: clampStringList(input.tags, 15),
    featured: Boolean(input.featured ?? true),
    published: true,
  };

  const cat = clampString(input.category, 80);
  if (cat) basePayload.category = cat;
  const gh = clampString(input.githubUrl, 2000);
  if (gh) basePayload.githubUrl = gh;
  const live = clampString(input.liveUrl, 2000);
  if (live) basePayload.liveUrl = live;

  let activeOperation: OperationType = OperationType.GET;

  try {
    const existingSnap = await getDoc(docRef);
    if (existingSnap.exists()) {
      activeOperation = OperationType.UPDATE;
      const existingData = existingSnap.data() as Record<string, unknown>;
      const changedFields = buildChangedFields(basePayload, existingData);
      await updateDoc(docRef, {
        ...changedFields,
        updatedAt: serverTimestamp(),
      });
    } else {
      activeOperation = OperationType.CREATE;
      await setDoc(docRef, {
        ...basePayload,
        authorUid: user.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return cleanSlug;
  } catch (error) {
    handleFirestoreError(error, activeOperation, path);
  }
}

export async function deleteProjectFromFirestore(projectId: string): Promise<void> {
  const cleanId = sanitizeId(projectId);
  const path = `projects/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'projects', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedPortfolioProjectsToFirestore(user: User): Promise<number> {
  let count = 0;
  for (const proj of PORTFOLIO_PROJECTS) {
    const cleanSlug = sanitizeId(proj.slug);
    const ref = doc(db, 'projects', cleanSlug);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await saveProjectToFirestore(
        {
          title: proj.title,
          slug: cleanSlug,
          description: proj.description,
          content: proj.content,
          thumbnail: proj.thumbnail,
          category: proj.category,
          githubUrl: proj.githubUrl,
          liveUrl: proj.liveUrl,
          tags: proj.tags,
          featured: proj.featured,
        },
        user
      );
      count += 1;
    }
  }
  return count;
}

export async function submitContactMessageToFirestore(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const messageId = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `messages/${messageId}`;
  try {
    await setDoc(doc(db, 'messages', messageId), {
      name: clampString(input.name, 120),
      email: clampString(input.email, 160).toLowerCase(),
      subject: clampString(input.subject, 200),
      message: clampString(input.message, 5000),
      status: 'unread',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function fetchMessagesForAdmin(): Promise<(ContactMessage & { status?: string })[]> {
  const path = 'messages';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => {
        const data = d.data() as Record<string, unknown>;
        return {
          _id: d.id,
          name: String(data.name || ''),
          email: String(data.email || ''),
          subject: String(data.subject || ''),
          message: String(data.message || ''),
          status: typeof data.status === 'string' ? data.status : 'unread',
          createdAt: timestampToIso(data.createdAt),
        };
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function deleteMessageFromFirestore(messageId: string): Promise<void> {
  const cleanId = sanitizeId(messageId);
  const path = `messages/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'messages', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchPublishedProjectsFromFirestore(): Promise<Project[]> {
  try {
    const q = query(
      collection(db, 'projects'),
      where('published', '==', true),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => docToProject(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    console.warn('Firestore published projects fetch skipped/failed:', error);
    return [];
  }
}

export async function fetchProjectBySlugFromFirestore(slug: string): Promise<Project | null> {
  const cleanSlug = sanitizeId(slug);
  try {
    const snap = await getDoc(doc(db, 'projects', cleanSlug));
    if (!snap.exists()) return null;
    return docToProject(snap.id, snap.data() as Record<string, unknown>);
  } catch {
    return null;
  }
}

export type ChatSentiment = 'General' | 'Must Watch' | 'Worth a Watch' | 'Mixed' | 'Skip';

export interface BlogChatMessage {
  id: string;
  blogSlug: string;
  blogTitle: string;
  authorUid: string;
  authorName: string;
  authorRole: 'reader' | 'editor';
  sentiment: ChatSentiment;
  text: string;
  createdAt: string;
}

const VALID_SENTIMENTS: ChatSentiment[] = [
  'General',
  'Must Watch',
  'Worth a Watch',
  'Mixed',
  'Skip',
];

function docToChatMessage(id: string, data: Record<string, unknown>): BlogChatMessage {
  const sentiment = VALID_SENTIMENTS.includes(data.sentiment as ChatSentiment)
    ? (data.sentiment as ChatSentiment)
    : 'General';
  return {
    id,
    blogSlug: String(data.blogSlug || ''),
    blogTitle: String(data.blogTitle || ''),
    authorUid: String(data.authorUid || ''),
    authorName: String(data.authorName || 'Reader'),
    authorRole: data.authorRole === 'editor' ? 'editor' : 'reader',
    sentiment,
    text: String(data.text || ''),
    createdAt: timestampToIso(data.createdAt),
  };
}

export function subscribeToBlogChat(
  blogSlug: string,
  onMessages: (messages: BlogChatMessage[]) => void,
  onError?: (message: string) => void
): () => void {
  const cleanSlug = sanitizeId(blogSlug);
  const q = query(
    collection(db, 'blogChats'),
    where('blogSlug', '==', cleanSlug),
    limit(60)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs
        .map((d) => docToChatMessage(d.id, d.data() as Record<string, unknown>))
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      onMessages(list);
    },
    (error) => {
      console.error('Blog chat listener error:', error);
      if (onError) onError('Unable to sync live reader discussion right now.');
    }
  );
}

export async function postBlogChatMessage(input: {
  blogSlug: string;
  blogTitle: string;
  sentiment: ChatSentiment;
  text: string;
  user: User;
  isAdmin: boolean;
}): Promise<void> {
  const cleanSlug = sanitizeId(input.blogSlug);
  const chatId = `chat-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const path = `blogChats/${chatId}`;

  const displayName =
    clampString(input.user.displayName || input.user.email?.split('@')[0] || 'Reader', 80) ||
    'Reader';

  try {
    await setDoc(doc(db, 'blogChats', chatId), {
      blogSlug: cleanSlug,
      blogTitle: clampString(input.blogTitle || cleanSlug, 240) || cleanSlug,
      authorUid: input.user.uid,
      authorName: displayName,
      authorRole: input.isAdmin ? 'editor' : 'reader',
      sentiment: VALID_SENTIMENTS.includes(input.sentiment) ? input.sentiment : 'General',
      text: clampString(input.text, 1000),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteBlogChatMessage(chatId: string): Promise<void> {
  const cleanId = sanitizeId(chatId);
  const path = `blogChats/${cleanId}`;
  try {
    await deleteDoc(doc(db, 'blogChats', cleanId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function fetchAllBlogChatsForAdmin(): Promise<BlogChatMessage[]> {
  const path = 'blogChats';
  try {
    const q = query(collection(db, path), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => docToChatMessage(d.id, d.data() as Record<string, unknown>))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}
