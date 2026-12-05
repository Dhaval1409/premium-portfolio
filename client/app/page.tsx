import React from 'react';
import Link from 'next/link';
import FeaturedProjectsSection from '@/src/components/portfolio/FeaturedProjectsSection';

export const revalidate = 0;

export default function HomePage() {
  return (
    <div className="space-y-24">
      <section className="relative min-h-[420px] md:min-h-[650px] overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white shadow-sm">
        {/* Desktop Background */}
        <img
          src="/bg/bg-2.png"
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover hidden md:block"
        />

        {/* Mobile Background */}
        <img
          src="/bg/bg-4.jpg"
          alt="Hero"
          className="absolute inset-0 w-full h-full object-cover block md:hidden"
        />

        {/* Content */}
        <div className="relative z-10 flex items-center h-full">
          <div className="px-6 md:px-12 lg:px-20 py-12 max-w-xl">
            <h1 className="font-serif text-3xl sm:text-4xl md:text-7xl font-medium leading-[0.95] tracking-tight text-zinc-950">
              Crafting high-performance
              <br />
              web experiences.
            </h1>

            <p className="mt-4 text-sm sm:text-base md:text-xl leading-relaxed text-zinc-700 max-w-xs sm:max-w-md">
              Full-Stack Engineer specialized in developing clean,
              responsive architectures using React, Next.js, and
              specialized backend ecosystems.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mt-6 items-start">
              <Link
                href="/projects"
                className="px-4 py-2.5 bg-zinc-950 text-white hover:bg-zinc-800 transition-colors rounded-lg text-sm font-semibold w-fit shadow-md"
              >
                View My Work
              </Link>

              <Link
                href="/contact"
                className="px-4 py-2.5 border border-zinc-300 bg-white/90 text-zinc-900 hover:bg-zinc-100 transition-colors rounded-lg text-sm font-semibold w-fit backdrop-blur-sm"
              >
                Get In Touch
              </Link>
            </div>
          </div>
        </div>
      </section>

      <FeaturedProjectsSection />
    </div>
  );
}