import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: [
          'Googlebot',
          'Google-Extended',
          'Mediapartners-Google',
          'OAI-SearchBot',
          'PerplexityBot',
          'ClaudeBot',
        ],
        allow: ['/'],
        disallow: ['/admin', '/admin/', '/blogs/create', '/api/'],
      },
      {
        userAgent: '*',
        allow: [
          '/',
          '/blogs/',
          '/tech',
          '/tools',
          '/projects/',
          '/about',
          '/contact',
          '/privacy-policy',
          '/disclaimer',
          '/feed.xml',
          '/llms.txt',
        ],
        disallow: ['/admin', '/admin/', '/blogs/create', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}