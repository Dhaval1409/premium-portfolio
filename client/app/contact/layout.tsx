import type { Metadata } from 'next';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Contact Us – Editorial Desk, Collaborations & DMCA Inquiries',
  description:
    'Contact our editorial and engineering desk for web projects, movie review requests, corrections, partnerships, or copyright inquiries.',
  alternates: {
    canonical: `${SITE_URL}/contact`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/contact`,
    title: 'Contact Us – Editorial Desk & Engineering Inquiries',
    description:
      'Reach out for web engineering inquiries, movie review requests, corrections, or copyright/DMCA notices.',
  },
};

export default function ContactLayout({ children }: { children: React.ReactNode }) {
  return children;
}
