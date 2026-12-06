// import type { Metadata } from "next";
// import { Plus_Jakarta_Sans, Playfair_Display } from "next/font/google";
// import "./globals.css"; // Ensure this path matches where your global css sits

// // Premium Sans font for UI elements and Body text
// const sans = Plus_Jakarta_Sans({ 
//   subsets: ["latin"],
//   variable: "--font-sans" 
// });

// // Premium Serif font for striking headings & blog titles
// const serif = Playfair_Display({ 
//   subsets: ["latin"],
//   variable: "--font-serif" 
// });

// export const metadata: Metadata = {
//   title: "Premium Portfolio & Blog",
//   description: "A digital space showcasing high-end engineering, full-stack projects, and deep-dive technical articles.",
// };

// export default function RootLayout({
//   children,
// }: Readonly<{
//   children: React.ReactNode;
// }>) {
//   return (
//     <html lang="en" className="scroll-smooth">
//       <body className={`${sans.variable} ${serif.variable} font-sans bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-50 antialiased min-h-screen flex flex-col`}>
//         {/* Navigation placeholder */}
//         <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 dark:bg-zinc-950/70 border-b border-zinc-200 dark:border-zinc-800 transition-colors">
//           <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
         
//             <span className="font-serif text-xl font-bold tracking-tight" >Portfolio</span>
//             <nav className="flex gap-6 text-sm font-medium">
//               <a href="/" className="hover:text-blue-500 transition">Home</a>
//               <a href="/projects" className="hover:text-blue-500 transition">Projects</a>
//               <a href="/blogs" className="hover:text-blue-500 transition">Blog</a>
//               <a href="/contact" className="hover:text-blue-500 transition">Contact</a>
//             </nav>
//           </div>
//         </header>

//         {/* Main Content Area */}
//         <main className="flex-grow max-w-6xl w-full mx-auto px-6 py-12">
//           {children}
//         </main>

//         {/* Footer placeholder */}
//         <footer className="border-t border-zinc-200 dark:border-zinc-800 py-8 mt-12 bg-white dark:bg-zinc-950 text-center text-xs text-zinc-500">
//           <div className="max-w-6xl mx-auto px-6">
//             © {new Date().getFullYear()} Premium Portfolio. Built with Next.js & Node.js
//           </div>
//         </footer>
//       </body>
//     </html>
//   );
// }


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
  variable: "--font-sans" 
});

const serif = Playfair_Display({ 
  subsets: ["latin"],
  variable: "--font-serif" 
});

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  applicationName: "Cinema Desk",
  title: {
    default: "Cinema Desk – Movie Reviews, OTT Guides & Box Office",
    template: "%s | Cinema Desk",
  },
  description:
    "Original movie reviews, OTT streaming guides, box office breakdowns, K-Drama trackers, and full-stack web engineering projects.",
  keywords: [
    "Cinema Desk",
    "movie reviews",
    "OTT streaming guide",
    "box office collection",
    "Bollywood movie reviews",
    "Hollywood movie news",
    "K-Drama episode tracker",
    "C-Drama watch guide",
    "trailer breakdown",
  ],
  authors: [{ name: "Cinema Desk Editorial" }],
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
    canonical: SITE_URL,
    types: {
      "application/rss+xml": `${SITE_URL}/feed.xml`,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Cinema Desk",
    title: "Cinema Desk – Movie Reviews, OTT Guides & Box Office",
    description:
      "Original movie reviews, OTT streaming guides, box office breakdowns, K-Drama trackers, and full-stack engineering projects.",
    images: [
      {
        url: `${SITE_URL}/images/hero-cinema.jpg`,
        width: 1200,
        height: 630,
        alt: "Cinema Desk – Movie Reviews, OTT Guides & Box Office",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cinema Desk – Movie Reviews, OTT Guides & Box Office",
    description:
      "Original movie reviews, OTT streaming guides, box office breakdowns, and K-Drama trackers.",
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
        alternateName: ["Cinema Desk India", "Cinema Desk Reviews"],
        description:
          "Independent movie reviews, OTT guides, box office analysis, Asian drama trackers, and full-stack engineering projects.",
        publisher: {
          "@id": `${SITE_URL}/#organization`,
        },
        inLanguage: "en-US",
      },
      {
        "@type": "Organization",
        "@id": `${SITE_URL}/#organization`,
        name: "Cinema Desk",
        url: `${SITE_URL}/`,
        logo: {
          "@type": "ImageObject",
          url: `${SITE_URL}/icons/icon-512.png`,
          width: 512,
          height: 512,
        },
      },
    ],
  };

  return (
    <html lang="en" className="dark scroll-smooth" suppressHydrationWarning>
      <body className={`${sans.variable} ${serif.variable} font-sans bg-white text-zinc-950 dark:bg-[#0A0A0A] dark:text-zinc-50 antialiased min-h-screen flex flex-col transition-colors duration-200`}>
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