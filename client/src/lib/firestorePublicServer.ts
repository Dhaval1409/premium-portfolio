import firebaseConfig from '../../../firebase-applet-config.json';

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
  timestampValue?: string;
  booleanValue?: boolean;
  arrayValue?: { values?: FirestoreValue[] };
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
