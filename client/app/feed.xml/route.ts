import { listBlogs } from '@/src/lib/store';
import {
  fetchPublishedBlogSlugsFromFirestoreServer,
  getSiteUrl,
} from '@/src/lib/firestorePublicServer';

export const dynamic = 'force-dynamic';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET() {
  const baseUrl = getSiteUrl();
  const staticBlogs = listBlogs();
  const firestoreSlugs = await fetchPublishedBlogSlugsFromFirestoreServer();

  const seen = new Set<string>();
  const items: Array<{
    title: string;
    slug: string;
    description: string;
    pubDate: string;
    category: string;
  }> = [];

  for (const blog of staticBlogs) {
    seen.add(blog.slug);
    items.push({
      title: blog.title,
      slug: blog.slug,
      description: blog.summary || blog.title,
      pubDate: new Date(blog.publishedAt || Date.now()).toUTCString(),
      category: blog.subCategory || blog.category || 'Cinema',
    });
  }

  for (const fb of firestoreSlugs) {
    if (!seen.has(fb.slug)) {
      seen.add(fb.slug);
      items.push({
        title: fb.slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
        slug: fb.slug,
        description: 'Read the latest article on Cinema Desk.',
        pubDate: new Date(fb.lastModified || Date.now()).toUTCString(),
        category: 'Cinema Desk',
      });
    }
  }

  const xmlItems = items
    .map(
      (item) => `    <item>
      <title>${escapeXml(item.title)}</title>
      <link>${escapeXml(`${baseUrl}/blogs/${item.slug}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${baseUrl}/blogs/${item.slug}`)}</guid>
      <description>${escapeXml(item.description)}</description>
      <category>${escapeXml(item.category)}</category>
      <pubDate>${escapeXml(item.pubDate)}</pubDate>
    </item>`
    )
    .join('\n');

  const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Premium Portfolio &amp; Cinema Desk</title>
    <link>${escapeXml(baseUrl)}</link>
    <description>Original movie reviews, OTT streaming guides, box office breakdowns, and K-Drama trackers.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${escapeXml(`${baseUrl}/feed.xml`)}" rel="self" type="application/rss+xml" />
${xmlItems}
  </channel>
</rss>`;

  return new Response(rss, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=1800, s-maxage=1800',
    },
  });
}
