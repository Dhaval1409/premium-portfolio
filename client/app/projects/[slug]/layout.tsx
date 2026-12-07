import type { Metadata } from 'next';
import { findPortfolioProjectBySlug } from '@/src/lib/portfolioProjects';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

interface ProjectLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const siteUrl = getSiteUrl();
  const project = findPortfolioProjectBySlug(slug);
  const canonicalUrl = `${siteUrl}/projects/${slug}`;

  const title = project ? project.title : 'Engineering Project Case Study';
  const description = project
    ? project.description
    : 'Full-stack engineering case study, architecture overview, and live demo built by Dhaval.';
  const imageUrl = project?.thumbnail
    ? project.thumbnail.startsWith('http')
      ? project.thumbnail
      : `${siteUrl}${project.thumbnail}`
    : `${siteUrl}/images/hero-cinema.jpg`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      title,
      description,
      images: [{ url: imageUrl, width: 1200, height: 675, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default function ProjectSlugLayout({ children }: ProjectLayoutProps) {
  return children;
}
