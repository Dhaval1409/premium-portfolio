import { MetadataRoute } from 'next';
import { listBlogs, listProjects } from '@/src/lib/store';
import {
  fetchPublishedBlogSlugsFromFirestoreServer,
  fetchPublishedProjectSlugsFromFirestoreServer,
  getSiteUrl,
} from '@/src/lib/firestorePublicServer';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getSiteUrl();
  const staticBlogs = listBlogs();
  const staticProjects = listProjects();

  const [firestoreBlogs, firestoreProjects] = await Promise.all([
    fetchPublishedBlogSlugsFromFirestoreServer(),
    fetchPublishedProjectSlugsFromFirestoreServer(),
  ]);

  // Merge built-in flagship blogs + every newly published Firestore blog (deduped by slug)
  const blogMap = new Map<string, Date>();
  for (const blog of staticBlogs) {
    blogMap.set(blog.slug, new Date(blog.updatedAt || blog.publishedAt || new Date()));
  }
  for (const fb of firestoreBlogs) {
    blogMap.set(fb.slug, new Date(fb.lastModified || new Date()));
  }

  const blogEntries: MetadataRoute.Sitemap = Array.from(blogMap.entries()).map(
    ([slug, lastModified]) => ({
      url: `${baseUrl}/blogs/${slug}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.9,
    })
  );

  // Merge built-in GitHub portfolio projects + Firestore projects (deduped by slug)
  const projectMap = new Map<string, Date>();
  for (const proj of staticProjects) {
    projectMap.set(proj.slug, new Date(proj.createdAt || new Date()));
  }
  for (const proj of firestoreProjects) {
    projectMap.set(proj.slug, new Date(proj.lastModified || new Date()));
  }

  const projectEntries: MetadataRoute.Sitemap = Array.from(projectMap.entries()).map(
    ([slug, lastModified]) => ({
      url: `${baseUrl}/projects/${slug}`,
      lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    })
  );

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/doomsday-tracker`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.96,
    },
    {
      url: `${baseUrl}/cinema-desk`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/blogs`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.95,
    },
    {
      url: `${baseUrl}/tech`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.92,
    },
    {
      url: `${baseUrl}/tools`,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/projects`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.75,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/disclaimer`,
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  return [...staticRoutes, ...blogEntries, ...projectEntries];
}