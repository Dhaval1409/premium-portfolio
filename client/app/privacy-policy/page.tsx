import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteUrl } from '@/src/lib/firestorePublicServer';

const SITE_URL = getSiteUrl();

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Privacy Policy explaining how Cinema Desk handles visitor information, cookies, Google AdSense advertising cookies, Firebase authentication, and user privacy rights.',
  alternates: {
    canonical: `${SITE_URL}/privacy-policy`,
  },
  openGraph: {
    type: 'website',
    url: `${SITE_URL}/privacy-policy`,
    title: 'Privacy Policy | Cinema Desk',
    description:
      'How Cinema Desk handles visitor information, cookies, advertising preferences, and privacy rights.',
  },
};

export default function PrivacyPolicyPage() {
  return (
    <article className="max-w-4xl mx-auto space-y-10 text-zinc-800 dark:text-zinc-200">
      <header className="space-y-4 border-b border-zinc-200 dark:border-zinc-800 pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#DC2626]">
          Legal &amp; Data Protection
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl font-bold tracking-tight text-zinc-950 dark:text-white leading-tight">
          Privacy Policy
        </h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Last Updated: December 5, 2026
        </p>
        <p className="text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
          At Premium Portfolio &amp; Cinema Desk, accessible from our web platform, protecting the
          privacy of our visitors is a core priority. This Privacy Policy document outlines the
          types of information that are collected and recorded by our site and how we use it.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          1. Consent
        </h2>
        <p className="leading-relaxed">
          By using our website, you hereby consent to our Privacy Policy and agree to its terms. If
          you have additional questions or require more information about our Privacy Policy, please
          reach out through our{' '}
          <Link href="/contact" className="text-[#DC2626] underline underline-offset-4">
            Contact Us
          </Link>{' '}
          page.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          2. Information We Collect
        </h2>
        <p className="leading-relaxed">
          We collect only the minimum information necessary to deliver a safe, interactive reading
          and communication experience:
        </p>
        <ul className="list-disc pl-5 space-y-2 leading-relaxed">
          <li>
            <strong className="text-zinc-950 dark:text-white">Contact Form Submissions:</strong> When
            you submit a message via our Contact page, we collect your name, email address, subject,
            and message content strictly so we can respond to your inquiry.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">
              Optional Account Sign-In &amp; Reader Discussions:
            </strong>{' '}
            If you choose to sign in using Google Authentication (powered by Firebase) to join
            article discussions, we receive your basic public profile display name, email address,
            and profile avatar URL solely to identify your comments and prevent spam or abuse.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Theme &amp; Interface Preferences:</strong>{' '}
            We store your Light/Dark appearance preference locally in your browser&apos;s{' '}
            <code className="text-xs px-1.5 py-0.5 bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
              localStorage
            </code>{' '}
            so the site remembers your reading mode between visits.
          </li>
          <li>
            <strong className="text-zinc-950 dark:text-white">Standard Server Log Files:</strong>{' '}
            Like most standard websites, our hosting infrastructure automatically records basic
            access logs (such as anonymized IP addresses, browser type, Internet Service Provider,
            date/time stamps, and referring pages) for security, performance diagnostics, and fraud
            prevention. This data is not linked to personally identifiable information.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          3. Cookies, Web Beacons &amp; Google AdSense
        </h2>
        <p className="leading-relaxed">
          Our website uses cookies to enhance user experience, remember preferences, maintain
          authenticated sessions, and support advertising partners such as Google AdSense.
        </p>
        <div className="p-5 border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#141416] space-y-3 text-sm leading-relaxed">
          <h3 className="font-semibold uppercase tracking-[0.14em] text-xs text-zinc-950 dark:text-white">
            Google DoubleClick DART Cookie &amp; Personalized Advertising Disclosure
          </h3>
          <p>
            Google is a third-party vendor on our site. Google uses cookies—known as DART cookies—to
            serve ads to our site visitors based upon their prior visits to our website and other
            websites across the internet.
          </p>
          <p>
            Visitors may choose to opt out of personalized advertising at any time by visiting{' '}
            <a
              href="https://adssettings.google.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#DC2626] underline underline-offset-4"
            >
              Google Ad Settings
            </a>{' '}
            or by reviewing the{' '}
            <a
              href="https://policies.google.com/technologies/ads"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#DC2626] underline underline-offset-4"
            >
              Google Advertising Privacy &amp; Terms
            </a>
            . You can also opt out of third-party vendor cookie usage for personalized ads via{' '}
            <a
              href="https://www.aboutads.info/choices/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#DC2626] underline underline-offset-4"
            >
              www.aboutads.info
            </a>
            .
          </p>
        </div>
        <p className="leading-relaxed">
          Third-party ad servers or ad networks may use technologies like cookies, JavaScript, or
          web beacons in their respective advertisements and links that appear on this site. They
          automatically receive your IP address when this occurs to measure advertising
          effectiveness and personalize ad content. Premium Portfolio &amp; Cinema Desk has no access
          to or control over cookies set directly by third-party advertisers.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          4. Embedded Official Media (YouTube)
        </h2>
        <p className="leading-relaxed">
          Selected movie reviews and trailer breakdowns include official YouTube video embeds from
          verified studio channels. Interacting with an embedded YouTube player is subject to
          Google&apos;s and YouTube&apos;s Privacy Policy, and YouTube may set cookies or collect
          playback telemetry in accordance with your Google account settings.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          5. How We Use Collected Information
        </h2>
        <ul className="list-disc pl-5 space-y-2 leading-relaxed">
          <li>Operate, maintain, and improve website readability and performance.</li>
          <li>Respond to reader questions, editorial feedback, or copyright notices sent via Contact Us.</li>
          <li>Moderate community comments and prevent spam, impersonation, or abusive behavior.</li>
          <li>Detect and prevent technical security issues or unauthorized access attempts.</li>
        </ul>
        <p className="leading-relaxed">
          We never sell, rent, or trade your personal email address or contact submissions to third
          parties.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          6. Your Privacy Rights (GDPR &amp; CCPA)
        </h2>
        <p className="leading-relaxed">
          Depending on your jurisdiction—including residents of the European Economic Area (GDPR) and
          California (CCPA)—you have the right to:
        </p>
        <ul className="list-disc pl-5 space-y-2 leading-relaxed">
          <li>Request access to any personal data we hold about you.</li>
          <li>Request correction of inaccurate information or deletion of your comments/messages.</li>
          <li>Withdraw consent or disable cookies through your browser settings at any time.</li>
          <li>Opt out of personalized advertising via Google Ad Settings.</li>
        </ul>
        <p className="leading-relaxed">
          To exercise any of these rights, please contact us using our{' '}
          <Link href="/contact" className="text-[#DC2626] underline underline-offset-4">
            Contact Us
          </Link>{' '}
          form, and we will respond within 30 days.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          7. Children&apos;s Information (COPPA Compliance)
        </h2>
        <p className="leading-relaxed">
          Protecting children online is especially important to us. Premium Portfolio &amp; Cinema
          Desk does not knowingly collect any Personally Identifiable Information from children
          under the age of 13. If you believe that a child has provided personal information through
          our contact form or reader comments, please notify us immediately so we can promptly
          remove such records.
        </p>
      </section>

      <section className="space-y-3">
        <h2 className="font-serif text-2xl font-bold text-zinc-950 dark:text-white">
          8. Updates to This Policy
        </h2>
        <p className="leading-relaxed">
          We may update this Privacy Policy periodically to reflect legal, operational, or
          advertising compliance updates. Any revisions will be posted directly on this page with an
          updated &ldquo;Last Updated&rdquo; date.
        </p>
      </section>
    </article>
  );
}
