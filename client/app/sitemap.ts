import { MetadataRoute } from 'next';
import { listBlogs } from '@/src/lib/store';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://premium-portfolio-d9z7.vercel.app';
  const blogs = listBlogs();

  const blogEntries = blogs.map((blog) => ({
    url: `${baseUrl}/blogs/${blog.slug}`,
    lastModified: new Date(blog.updatedAt || blog.publishedAt || new Date()),
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }));

  const staticRoutes = ['', '/projects', '/blogs', '/contact'].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: route === '' ? 1.0 : 0.8,
  }));

  return [...staticRoutes, ...blogEntries];
}