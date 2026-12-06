import type { Metadata } from 'next';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Cinema Desk – Movie Reviews, OTT Guides, Box Office & Drama Trackers',
  description:
    'Read original movie reviews, Netflix and Prime Video OTT guides, box office collection analysis, K-Drama episode trackers, and verified trailer breakdowns.',
  alternates: {
    canonical: `${SITE_URL}/blogs`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/blogs`,
    title: 'Cinema Desk – Movie Reviews, OTT Guides, Box Office & Drama Trackers',
    description:
      'Original movie reviews, OTT guides, box office collection analysis, and Asian drama trackers.',
    images: [
      {
        url: `${SITE_URL}/images/hero-cinema.jpg`,
        width: 1200,
        height: 630,
        alt: 'Cinema Desk Editorial Archive',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Cinema Desk – Movie Reviews, OTT Guides & Box Office',
    description:
      'Original movie reviews, OTT streaming guides, box office analysis, and drama trackers.',
    images: [`${SITE_URL}/images/hero-cinema.jpg`],
  },
};

export default function BlogsLayout({ children }: { children: React.ReactNode }) {
  return children;
}
