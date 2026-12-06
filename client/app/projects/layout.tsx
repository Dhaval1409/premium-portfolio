import type { Metadata } from 'next';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Engineering Projects – Full-Stack React & Next.js Portfolio',
  description:
    'Explore full-stack web engineering projects, responsive React and Next.js applications, and cloud-backed architectures.',
  alternates: {
    canonical: `${SITE_URL}/projects`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/projects`,
    title: 'Engineering Projects – Full-Stack React & Next.js Portfolio',
    description:
      'Explore full-stack web engineering projects built with React, Next.js, TypeScript, and cloud backends.',
  },
};

export default function ProjectsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
