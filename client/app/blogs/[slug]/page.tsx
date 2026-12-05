import React from 'react';
import type { Metadata } from 'next';
import { getBlogBySlug } from '@/src/lib/store';
import {
  fetchBlogSeoMetaFromFirestoreServer,
  getSiteUrl,
} from '@/src/lib/firestorePublicServer';
import SingleArticleClient from '@/src/components/blog/SingleArticleClient';

export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

function toAbsoluteImageUrl(imagePath: string, baseUrl: string): string {
  if (/^https?:\/\//i.test(imagePath)) return imagePath;
  return `${baseUrl}${imagePath.startsWith('/') ? imagePath : `/${imagePath}`}`;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const baseUrl = getSiteUrl();
  const [staticBlog, firestoreMeta] = await Promise.all([
    Promise.resolve(getBlogBySlug(slug)),
    fetchBlogSeoMetaFromFirestoreServer(slug),
  ]);

  const title = firestoreMeta?.title || staticBlog?.title || 'Editorial Feature';
  const description =
    firestoreMeta?.summary ||
    staticBlog?.summary ||
    'Read multi-perspective movie reviews, K-drama trackers, and viral entertainment breakdowns.';
  const coverImage = toAbsoluteImageUrl(
    firestoreMeta?.coverImage || staticBlog?.coverImage || '/images/hero-cinema.jpg',
    baseUrl
  );
  const canonicalUrl = `${baseUrl}/blogs/${slug}`;
  const keywords = firestoreMeta?.tags?.length
    ? firestoreMeta.tags
    : staticBlog?.tags || [];

  return {
    title: `${title} | Cinema Desk`,
    description,
    keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title,
      description,
      images: [{ url: coverImage, alt: title }],
      publishedTime: firestoreMeta?.publishedAt || staticBlog?.publishedAt,
      modifiedTime: firestoreMeta?.updatedAt || staticBlog?.updatedAt,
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
  const [initialBlog, firestoreMeta] = await Promise.all([
    Promise.resolve(getBlogBySlug(resolvedParams.slug) || null),
    fetchBlogSeoMetaFromFirestoreServer(resolvedParams.slug),
  ]);

  const seoTitle = firestoreMeta?.title || initialBlog?.title;
  const seoSummary = firestoreMeta?.summary || initialBlog?.summary;
  const seoImage = toAbsoluteImageUrl(
    firestoreMeta?.coverImage || initialBlog?.coverImage || '/images/hero-cinema.jpg',
    baseUrl
  );
  const jsonLd = seoTitle
    ? {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: seoTitle,
        description: seoSummary,
        image: [seoImage],
        datePublished: firestoreMeta?.publishedAt || initialBlog?.publishedAt,
        dateModified:
          firestoreMeta?.updatedAt ||
          initialBlog?.updatedAt ||
          initialBlog?.publishedAt,
        mainEntityOfPage: `${baseUrl}/blogs/${resolvedParams.slug}`,
      }
    : null;

  return (
    <>
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
      <SingleArticleClient slug={resolvedParams.slug} initialBlog={initialBlog} />
    </>
  );
}