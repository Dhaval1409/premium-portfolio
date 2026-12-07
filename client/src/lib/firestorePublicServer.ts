import firebaseConfig from '../../../firebase-applet-config.json';
import { BlogCategory, BlogPost } from '@/src/types';

export const DEFAULT_SITE_URL = 'https://premium-portfolio-d9z7.vercel.app';

export function getSiteUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL ||
    process.env.APP_URL ||
    DEFAULT_SITE_URL;
  return raw.replace(/\/+$/, '');
}

interface FirestoreValue {
  stringValue?: string;
  integerValue?: string;
  doubleValue?: number;
  timestampValue?: string;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreValue[] };
  mapValue?: { fields?: Record<string, FirestoreValue> };
}

interface FirestoreDocument {
  name?: string;
  fields?: Record<string, FirestoreValue>;
  updateTime?: string;
  createTime?: string;
}

interface FirestoreQueryRow {
  document?: FirestoreDocument;
}

const ALLOWED_CATEGORIES: BlogCategory[] = [
  'movies',
  'drama',
  'news',
  'rumours',
  'tech',
  'study',
];

function decodeFirestoreValue(val: FirestoreValue | undefined): unknown {
  if (!val) return undefined;
  if (val.stringValue !== undefined) return val.stringValue;
  if (val.booleanValue !== undefined) return val.booleanValue;
  if (val.integerValue !== undefined) return Number(val.integerValue);
  if (val.doubleValue !== undefined) return val.doubleValue;
  if (val.timestampValue !== undefined) return val.timestampValue;
  if (val.arrayValue) {
    return (val.arrayValue.values || []).map((item) => decodeFirestoreValue(item));
  }
  if (val.mapValue?.fields) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val.mapValue.fields)) {
      out[k] = decodeFirestoreValue(v);
    }
    return out;
  }
  return undefined;
}

function getBaseFirestoreUrl(): string {
  const projectId = firebaseConfig.projectId;
  const databaseId = firebaseConfig.firestoreDatabaseId || '(default)';
  return `https://firestore.googleapis.com/v1/projects/${projectId}/databases/${databaseId}/documents`;
}

function readString(fields: Record<string, FirestoreValue> | undefined, key: string): string {
  return fields?.[key]?.stringValue || '';
}

function readTimestamp(fields: Record<string, FirestoreValue> | undefined, key: string): string {
  return fields?.[key]?.timestampValue || fields?.[key]?.stringValue || '';
}

function readStringArray(fields: Record<string, FirestoreValue> | undefined, key: string): string[] {
  const values = fields?.[key]?.arrayValue?.values;
  if (!Array.isArray(values)) return [];
  return values
    .map((v) => v.stringValue || '')
    .filter((v) => v.length > 0);
}

export interface SitemapItem {
  slug: string;
  lastModified: string;
}

export async function fetchPublishedBlogSlugsFromFirestoreServer(): Promise<SitemapItem[]> {
  try {
    const res = await fetch(`${getBaseFirestoreUrl()}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'blogs' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'status' },
              op: 'EQUAL',
              value: { stringValue: 'published' },
            },
          },
          limit: 500,
        },
      }),
    });

    if (!res.ok) return [];
    const rows = (await res.json()) as FirestoreQueryRow[];
    if (!Array.isArray(rows)) return [];

    const items: SitemapItem[] = [];
    for (const row of rows) {
      const doc = row.document;
      if (!doc?.fields) continue;
      const docId = doc.name?.split('/').pop() || '';
      const slug = readString(doc.fields, 'slug') || docId;
      if (!slug) continue;
      const lastModified =
        readTimestamp(doc.fields, 'updatedAt') ||
        readTimestamp(doc.fields, 'publishedAt') ||
        doc.updateTime ||
        new Date().toISOString();
      items.push({ slug, lastModified });
    }
    return items;
  } catch {
    return [];
  }
}

export async function fetchPublishedProjectSlugsFromFirestoreServer(): Promise<SitemapItem[]> {
  try {
    const res = await fetch(`${getBaseFirestoreUrl()}:runQuery`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({
        structuredQuery: {
          from: [{ collectionId: 'projects' }],
          where: {
            fieldFilter: {
              field: { fieldPath: 'published' },
              op: 'EQUAL',
              value: { booleanValue: true },
            },
          },
          limit: 200,
        },
      }),
    });

    if (!res.ok) return [];
    const rows = (await res.json()) as FirestoreQueryRow[];
    if (!Array.isArray(rows)) return [];

    const items: SitemapItem[] = [];
    for (const row of rows) {
      const doc = row.document;
      if (!doc?.fields) continue;
      const docId = doc.name?.split('/').pop() || '';
      const slug = readString(doc.fields, 'slug') || docId;
      if (!slug) continue;
      const lastModified =
        readTimestamp(doc.fields, 'updatedAt') ||
        doc.updateTime ||
        new Date().toISOString();
      items.push({ slug, lastModified });
    }
    return items;
  } catch {
    return [];
  }
}

export interface ServerBlogSeoMeta {
  title: string;
  slug: string;
  summary: string;
  coverImage: string;
  tags: string[];
  publishedAt: string;
  updatedAt: string;
}

export async function fetchBlogSeoMetaFromFirestoreServer(
  slug: string
): Promise<ServerBlogSeoMeta | null> {
  const cleanSlug = slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .slice(0, 128);
  if (!cleanSlug) return null;

  try {
    const res = await fetch(`${getBaseFirestoreUrl()}/blogs/${encodeURIComponent(cleanSlug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const doc = (await res.json()) as FirestoreDocument;
    if (!doc.fields) return null;
    if (readString(doc.fields, 'status') !== 'published') return null;

    const title = readString(doc.fields, 'title');
    if (!title) return null;

    return {
      title,
      slug: readString(doc.fields, 'slug') || cleanSlug,
      summary: readString(doc.fields, 'summary'),
      coverImage: readString(doc.fields, 'coverImage') || '/images/hero-cinema.jpg',
      tags: readStringArray(doc.fields, 'tags'),
      publishedAt: readTimestamp(doc.fields, 'publishedAt') || doc.createTime || new Date().toISOString(),
      updatedAt: readTimestamp(doc.fields, 'updatedAt') || doc.updateTime || new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export async function fetchFullBlogBySlugFromFirestoreServer(
  slug: string
): Promise<BlogPost | null> {
  const cleanSlug = slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .slice(0, 128);
  if (!cleanSlug) return null;

  try {
    const res = await fetch(`${getBaseFirestoreUrl()}/blogs/${encodeURIComponent(cleanSlug)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const doc = (await res.json()) as FirestoreDocument;
    if (!doc.fields) return null;
    if (readString(doc.fields, 'status') !== 'published') return null;

    const decoded: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(doc.fields)) {
      decoded[key] = decodeFirestoreValue(val);
    }

    const title = String(decoded.title || '').trim();
    const content = String(decoded.content || '').trim();
    if (!title || !content) return null;

    const category = ALLOWED_CATEGORIES.includes(decoded.category as BlogCategory)
      ? (decoded.category as BlogCategory)
      : 'movies';

    return {
      _id: doc.name?.split('/').pop() || cleanSlug,
      title,
      slug: String(decoded.slug || cleanSlug),
      summary: String(decoded.summary || ''),
      content,
      category,
      subCategory: typeof decoded.subCategory === 'string' ? decoded.subCategory : undefined,
      coverImage: String(decoded.coverImage || '/images/hero-cinema.jpg'),
      galleryImages: Array.isArray(decoded.galleryImages)
        ? (decoded.galleryImages as BlogPost['galleryImages'])
        : undefined,
      castMembers: Array.isArray(decoded.castMembers)
        ? (decoded.castMembers as BlogPost['castMembers'])
        : undefined,
      tags: Array.isArray(decoded.tags) ? (decoded.tags as string[]) : [],
      relatedSlugs: Array.isArray(decoded.relatedSlugs)
        ? (decoded.relatedSlugs as string[])
        : undefined,
      rating: typeof decoded.rating === 'string' ? decoded.rating : undefined,
      releaseDate: typeof decoded.releaseDate === 'string' ? decoded.releaseDate : undefined,
      director: typeof decoded.director === 'string' ? decoded.director : undefined,
      production: typeof decoded.production === 'string' ? decoded.production : undefined,
      trailerUrl: typeof decoded.trailerUrl === 'string' ? decoded.trailerUrl : undefined,
      pros: Array.isArray(decoded.pros) ? (decoded.pros as string[]) : undefined,
      cons: Array.isArray(decoded.cons) ? (decoded.cons as string[]) : undefined,
      audienceReaction:
        typeof decoded.audienceReaction === 'string' ? decoded.audienceReaction : undefined,
      finalVerdict:
        typeof decoded.finalVerdict === 'string' ? decoded.finalVerdict : undefined,
      rumourStatus:
        typeof decoded.rumourStatus === 'string'
          ? (decoded.rumourStatus as BlogPost['rumourStatus'])
          : undefined,
      reviewerComparisons: Array.isArray(decoded.reviewerComparisons)
        ? (decoded.reviewerComparisons as BlogPost['reviewerComparisons'])
        : undefined,
      episodes: Array.isArray(decoded.episodes)
        ? (decoded.episodes as BlogPost['episodes'])
        : undefined,
      rumoursList: Array.isArray(decoded.rumoursList)
        ? (decoded.rumoursList as BlogPost['rumoursList'])
        : undefined,
      whereToWatch: Array.isArray(decoded.whereToWatch)
        ? (decoded.whereToWatch as BlogPost['whereToWatch'])
        : undefined,
      boxOffice:
        decoded.boxOffice && typeof decoded.boxOffice === 'object'
          ? (decoded.boxOffice as BlogPost['boxOffice'])
          : undefined,
      faqs: Array.isArray(decoded.faqs) ? (decoded.faqs as BlogPost['faqs']) : undefined,
      featured: Boolean(decoded.featured),
      status: 'published',
      publishedAt:
        readTimestamp(doc.fields, 'publishedAt') || doc.createTime || new Date().toISOString(),
      createdAt: doc.createTime || new Date().toISOString(),
      updatedAt:
        readTimestamp(doc.fields, 'updatedAt') || doc.updateTime || new Date().toISOString(),
      readTime: String(decoded.readTime || '6 min read'),
    };
  } catch {
    return null;
  }
}
