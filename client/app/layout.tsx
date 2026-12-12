import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
import "./globals.css";
import { FirebaseAuthProvider } from "@/src/components/auth/FirebaseAuthProvider";
import { ErrorBoundary } from "@/src/components/auth/ErrorBoundary";
import { ThemeProvider } from "@/src/components/layout/ThemeProvider";
import SiteHeader from "@/src/components/layout/SiteHeader";
import SiteFooter from "@/src/components/layout/SiteFooter";
import { getSiteUrl } from "@/src/lib/firestorePublicServer";

const sans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-sans",
});

const serif = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-serif",
});

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Cinema Desk",
  title: {
    default: "Cinema Desk – Movie Reviews, Box Office, OTT & Tech AI Radar",
    template: "%s | Cinema Desk",
  },
  description:
    "Cinema Desk is an independent digital publication for verified movie reviews, Indian & global box office trackers, OTT & K-Drama guides, and 2026 AI model benchmarks.",
  keywords: [
    "Cinema Desk",
    "Cinema Desk reviews",
    "Cinema Desk box office",
    "Cinema Desk Tech AI",
    "movie reviews",
    "OTT streaming guide",
    "box office collection",
    "K-Drama episode tracker",
    "AI model reviews 2026",
  ],
  authors: [{ name: "Dhaval — Cinema Desk Editorial", url: `${SITE_URL}/about` }],
  creator: "Cinema Desk",
  publisher: "Cinema Desk",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "48x48" },
      { url: "/icons/icon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon.svg", type: "image/svg+xml" },
    ],
    shortcut: [{ url: "/favicon.ico" }],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  alternates: {
    types: {
      "application/rss+xml": `${SITE_URL}/feed.xml`,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Cinema Desk",
    title: "Cinema Desk – Movie Reviews, Box Office, OTT & Tech AI Radar",
    description:
      "Cinema Desk publishes original movie reviews, verified box office trackers, OTT & K-Drama episode guides, interactive tools, and 2026 AI model reviews.",
    images: [
      {
        url: `${SITE_URL}/images/hero-cinema.jpg`,
        width: 1200,
        height: 630,
        alt: "Cinema Desk – Movie Reviews, Box Office, OTT & Tech AI Radar",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cinema Desk – Movie Reviews, Box Office, OTT & Tech AI Radar",
    description:
      "Independent movie reviews, Indian & global box office trackers, K-Drama guides, and 2026 AI model benchmarks.",
    images: [`${SITE_URL}/images/hero-cinema.jpg`],
  },
  verification: {
    google: "e7Bzvj6difCXNpUdLwp0ctE4nnzJYPaBCWTPy-o2b-o",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: "Cinema Desk",
        alternateName: [
          "Cinema Desk Publication",
          "Cinema Desk India",
          "Cinema Desk Reviews & Tech AI",
        ],
        description:
          "Cinema Desk is an independent digital publication covering original movie reviews, Indian and worldwide box office trackers, OTT and K-Drama episode guides, interactive cinema tools, and 2026 AI model benchmarks.",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        potentialAction: {
          "@type": "SearchAction",
          target: {
            "@type": "EntryPoint",
            urlTemplate: `${SITE_URL}/blogs?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
        inLanguage: "en-US",
      },
      {
        "@type": ["NewsMediaOrganization", "Organization"],
        "@id": `${SITE_URL}/#organization`,
        name: "Cinema Desk",
        alternateName: ["CinemaDesk", "Cinema Desk Editorial", "Cinema Desk Publication"],
        url: `${SITE_URL}/`,
        mainEntityOfPage: `${SITE_URL}/cinema-desk`,
        description:
          "Independent movie review, box office analysis, OTT streaming guide, and AI model review publication founded by Full-Stack Engineer Dhaval.",
        founder: {
          "@id": `${SITE_URL}/#founder`,
        },
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icons/icon-512.png`,
          width: 512,
          height: 512,
        },
        publishingPrinciples: `${SITE_URL}/about#editorial-standards`,
        correctionsPolicy: `${SITE_URL}/about#editorial-standards`,
        sameAs: ["https://github.com/Dhaval1409", `${SITE_URL}/cinema-desk`],
        knowsAbout: [
          "Movie Reviews",
          "Indian Box Office Collections",
          "Hollywood Blockbusters",
          "OTT Streaming Releases",
          "K-Drama Episode Guides",
          "AI Model Releases and Benchmarks",
          "Full-Stack Web Engineering",
        ],
        contactPoint: {
          "@type": "ContactPoint",
          contactType: "editorial",
          url: `${SITE_URL}/contact`,
          availableLanguage: ["English"],
        },
      },
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#founder`,
        name: "Dhaval",
        jobTitle: "Founder, Editor-in-Chief & Full-Stack Software Engineer",
        url: `${SITE_URL}/about`,
        sameAs: ["https://github.com/Dhaval1409"],
        worksFor: {
          "@id": `${SITE_URL}/#organization`,
        },
      },
    ],
  };

  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <body
        className={`${sans.variable} ${serif.variable} font-sans bg-white text-zinc-950 dark:bg-[#0A0A0A] dark:text-zinc-50 antialiased min-h-screen flex flex-col transition-colors duration-200`}
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(siteJsonLd) }}
        />
        <ThemeProvider>
          <FirebaseAuthProvider>
            <SiteHeader />

            <main className="flex-grow max-w-6xl w-full mx-auto px-6 py-12">
              <ErrorBoundary>{children}</ErrorBoundary>
            </main>

            <SiteFooter />
          </FirebaseAuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}