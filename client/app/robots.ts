import { MetadataRoute } from 'next';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

export const dynamic = 'force-dynamic';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: [
      {
        userAgent: 'Mediapartners-Google',
        allow: ['/'],
      },
      {
        userAgent: '*',
        allow: [
          '/',
          '/blogs/',
          '/projects/',
          '/about',
          '/contact',
          '/privacy-policy',
          '/disclaimer',
          '/feed.xml',
        ],
        disallow: ['/admin', '/admin/', '/blogs/create', '/api/'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}