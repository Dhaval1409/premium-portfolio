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
    'Read original movie reviews, OTT streaming guides, K-drama trackers, and box office breakdowns.';
  const coverImage = toAbsoluteImageUrl(
    firestoreMeta?.coverImage || staticBlog?.coverImage || '/images/hero-cinema.jpg',
    baseUrl
  );
  const canonicalUrl = `${baseUrl}/blogs/${slug}`;
  const keywords = firestoreMeta?.tags?.length
    ? firestoreMeta.tags
    : staticBlog?.tags || [];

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
      publishedTime: firestoreMeta?.publishedAt || staticBlog?.publishedAt,
      modifiedTime:
        firestoreMeta?.updatedAt ||
        staticBlog?.updatedAt ||
        staticBlog?.publishedAt,
      section: staticBlog?.subCategory || staticBlog?.category || 'Cinema',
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
  const canonicalUrl = `${baseUrl}/blogs/${resolvedParams.slug}`;

  const schemaGraph: Record<string, unknown>[] = [];

  if (seoTitle) {
    schemaGraph.push({
      '@type': 'BlogPosting',
      '@id': `${canonicalUrl}#article`,
      headline: seoTitle,
      description: seoSummary,
      image: [seoImage],
      datePublished: firestoreMeta?.publishedAt || initialBlog?.publishedAt,
      dateModified:
        firestoreMeta?.updatedAt ||
        initialBlog?.updatedAt ||
        initialBlog?.publishedAt,
      articleSection: initialBlog?.subCategory || initialBlog?.category || 'Cinema',
      keywords: (firestoreMeta?.tags?.length ? firestoreMeta.tags : initialBlog?.tags || []).join(
        ', '
      ),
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
    });

    schemaGraph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: baseUrl,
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
    });
  }

  if (initialBlog?.faqs && initialBlog.faqs.length > 0) {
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

  const jsonLd =
    schemaGraph.length > 0
      ? {
          '@context': 'https://schema.org',
          '@graph': schemaGraph,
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