import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getBlogBySlug, listBlogs } from '@/src/lib/store';
import {
  fetchFullBlogBySlugFromFirestoreServer,
  getSiteUrl,
} from '@/src/lib/firestorePublicServer';
import SingleArticleClient, {
  RecommendedArticleLink,
} from '@/src/components/blog/SingleArticleClient';
import { BlogPost } from '@/src/types';

export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

function toAbsoluteImageUrl(imagePath: string, baseUrl: string): string {
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${baseUrl}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;
}

function buildRecommendedArticles(
  currentBlog: BlogPost,
  allBlogs: BlogPost[]
): RecommendedArticleLink[] {
  const bySlug = new Map(allBlogs.map((b) => [b.slug, b]));
  const picked: RecommendedArticleLink[] = [];
  const seen = new Set<string>([currentBlog.slug]);

  const addBlog = (post: BlogPost | undefined) => {
    if (!post || seen.has(post.slug)) return;
    seen.add(post.slug);
    picked.push({
      slug: post.slug,
      title: post.title,
      label: post.subCategory || post.category,
      readTime: post.readTime || '6 min read',
    });
  };

  // 1. Editorial relatedSlugs first
  for (const relSlug of currentBlog.relatedSlugs || []) {
    addBlog(bySlug.get(relSlug));
  }

  // 2. Same-category articles next
  for (const candidate of allBlogs) {
    if (picked.length >= 4) break;
    if (candidate.category === currentBlog.category) {
      addBlog(candidate);
    }
  }

  // 3. Deterministic circular neighbors so EVERY article in the archive gets balanced inbound links
  const currentIdx = allBlogs.findIndex((b) => b.slug === currentBlog.slug);
  const startIdx = currentIdx >= 0 ? currentIdx : 0;
  for (let step = 1; step <= allBlogs.length && picked.length < 6; step++) {
    const nextPost = allBlogs[(startIdx + step) % allBlogs.length];
    addBlog(nextPost);
  }

  return picked.slice(0, 6);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const baseUrl = getSiteUrl();
  const [staticBlog, firestoreBlog] = await Promise.all([
    Promise.resolve(getBlogBySlug(slug)),
    fetchFullBlogBySlugFromFirestoreServer(slug),
  ]);

  const blog = firestoreBlog || staticBlog;
  if (!blog) {
    return {
      title: 'Article Not Found',
      robots: { index: false, follow: false },
    };
  }

  const title = blog.title;
  const description =
    blog.summary ||
    'Read original movie reviews, OTT streaming guides, K-drama trackers, and box office breakdowns on Cinema Desk.';
  const coverImage = toAbsoluteImageUrl(blog.coverImage || '/images/hero-cinema.jpg', baseUrl);
  const canonicalUrl = `${baseUrl}/blogs/${slug}`;
  const keywords = blog.tags || [];

  return {
    title,
    description,
    keywords,
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        'max-image-preview': 'large',
        'max-snippet': -1,
        'max-video-preview': -1,
      },
    },
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      siteName: 'Cinema Desk',
      title,
      description,
      images: [{ url: coverImage, width: 1200, height: 675, alt: title }],
      publishedTime: blog.publishedAt,
      modifiedTime: blog.updatedAt || blog.publishedAt,
      section: blog.subCategory || blog.category || 'Cinema',
      tags: keywords,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [coverImage],
    },
  };
}

export default async function SingleArticleReader({ params }: PageProps) {
  const resolvedParams = await params;
  const baseUrl = getSiteUrl();
  const [staticBlog, firestoreBlog] = await Promise.all([
    Promise.resolve(getBlogBySlug(resolvedParams.slug) || null),
    fetchFullBlogBySlugFromFirestoreServer(resolvedParams.slug),
  ]);

  const initialBlog: BlogPost | null = firestoreBlog
    ? {
        ...(staticBlog || {}),
        ...firestoreBlog,
        contentBlocks: firestoreBlog.contentBlocks ?? staticBlog?.contentBlocks,
      }
    : staticBlog;

  if (!initialBlog) {
    notFound();
  }

  const allBlogs = listBlogs();
  const recommendedArticles = buildRecommendedArticles(initialBlog, allBlogs);

  const seoTitle = initialBlog.title;
  const seoSummary = initialBlog.summary;
  const seoImage = toAbsoluteImageUrl(
    initialBlog.coverImage || '/images/hero-cinema.jpg',
    baseUrl
  );
  const canonicalUrl = `${baseUrl}/blogs/${resolvedParams.slug}`;
  const wordCount = initialBlog.content.split(/\s+/).filter(Boolean).length;

  const schemaGraph: Record<string, unknown>[] = [
    {
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      headline: seoTitle,
      description: seoSummary,
      image: [seoImage],
      datePublished: initialBlog.publishedAt,
      dateModified: initialBlog.updatedAt || initialBlog.publishedAt,
      wordCount,
      articleSection: initialBlog.subCategory || initialBlog.category || 'Cinema',
      keywords: (initialBlog.tags || []).join(', '),
      inLanguage: 'en-US',
      author: {
        '@type': 'Organization',
        name: 'Cinema Desk Editorial',
        url: `${baseUrl}/about`,
      },
      publisher: {
        '@type': 'Organization',
        name: 'Cinema Desk',
        url: `${baseUrl}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${baseUrl}/icons/icon-512.png`,
          width: 512,
          height: 512,
        },
      },
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': canonicalUrl,
      },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${baseUrl}/`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Blog',
          item: `${baseUrl}/blogs`,
        },
        {
          '@type': 'ListItem',
          position: 3,
          name: seoTitle,
          item: canonicalUrl,
        },
      ],
    },
  ];

  if (initialBlog.faqs && initialBlog.faqs.length > 0) {
    schemaGraph.push({
      '@type': 'FAQPage',
      mainEntity: initialBlog.faqs.map((faq) => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: faq.answer,
        },
      })),
    });
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@graph': schemaGraph,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SingleArticleClient
        slug={resolvedParams.slug}
        initialBlog={initialBlog}
        recommendedArticles={recommendedArticles}
      />
    </>
  );
}