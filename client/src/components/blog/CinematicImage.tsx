'use client';

import React, { useState } from 'react';

interface CinematicImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export default function CinematicImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
}: CinematicImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-zinc-900 via-zinc-950 to-red-950/30 flex flex-col items-center justify-center p-6 text-center select-none">
        <svg
          className="w-8 h-8 text-zinc-600 mb-2"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          aria-hidden="true"
        >
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="M2 8h20M2 16h20M7 4v16M17 4v16" />
        </svg>
        <span className="font-serif text-sm text-zinc-400 line-clamp-2 max-w-xs">
          {fallbackLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
