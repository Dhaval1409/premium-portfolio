'use client';

import React, { useState } from 'react';
import { EpisodeEntry, GalleryImage } from '@/src/types';
import CinematicImage from './CinematicImage';

export function EpisodeTracker({ episodes }: { episodes: EpisodeEntry[] }) {
  const [openEp, setOpenEp] = useState<number>(episodes[0]?.episodeNumber ?? 1);
  const [revealedSpoilers, setRevealedSpoilers] = useState<Record<number, boolean>>({});

  if (!episodes.length) return null;

  return (
    <section className="space-y-6 pt-10 border-t border-zinc-200 dark:border-zinc-800">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-sans tracking-widest uppercase text-[#DC2626] dark:text-red-500 font-semibold">
            Episode-by-Episode Tracker
          </p>
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
            Weekly Episode Reviews &amp; Ratings
          </h2>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
          {episodes.length} Episodes Logged
        </p>
      </div>

      <div className="divide-y divide-zinc-200 dark:divide-zinc-800/80 border-y border-zinc-200 dark:border-zinc-800">
        {episodes.map((ep) => {
          const isOpen = openEp === ep.episodeNumber;
          const isSpoilerHidden = Boolean(ep.spoilerWarning) && !revealedSpoilers[ep.episodeNumber];

          return (
            <div key={ep.episodeNumber} className="bg-zinc-50/70 dark:bg-zinc-950/60">
              <button
                type="button"
                onClick={() => setOpenEp(isOpen ? -1 : ep.episodeNumber)}
                className="w-full py-4 px-4 sm:px-5 flex items-center justify-between gap-4 text-left hover:bg-zinc-100 dark:hover:bg-zinc-900/60 transition-colors cursor-pointer"
              >
                <div className="flex items-baseline gap-4 min-w-0">
                  <span className="font-mono text-xs text-[#DC2626] dark:text-red-500 tabular-nums shrink-0">
                    EP {String(ep.episodeNumber).padStart(2, '0')}
                  </span>
                  <span className="font-serif text-lg text-zinc-950 dark:text-zinc-100 truncate">
                    {ep.title}
                  </span>
                </div>
                <div className="flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-400 shrink-0 tabular-nums">
                  {ep.airDate && <span className="hidden sm:inline">{ep.airDate}</span>}
                  {ep.rating && (
                    <span className="text-zinc-950 dark:text-zinc-100 font-semibold">
                      {ep.rating}
                    </span>
                  )}
                  <span className="text-zinc-500 font-mono">
                    {isOpen ? '−' : '+'}
                  </span>
                </div>
              </button>

              {isOpen && (
                <div className="px-4 sm:px-5 pb-6 pt-3 space-y-4 border-t border-zinc-200 dark:border-zinc-900 bg-white dark:bg-transparent">
                  {isSpoilerHidden ? (
                    <div className="p-4 bg-zinc-100 dark:bg-zinc-900/80 border border-zinc-200 dark:border-zinc-800 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <p className="text-sm text-zinc-700 dark:text-zinc-300">
                        Spoiler warning: This recap discusses key plot developments from Episode {ep.episodeNumber}.
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedSpoilers((prev) => ({
                            ...prev,
                            [ep.episodeNumber]: true,
                          }))
                        }
                        className="px-4 py-2 bg-[#DC2626] hover:bg-red-700 text-white text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Reveal Episode Review
                      </button>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm md:text-base text-zinc-700 dark:text-zinc-300 leading-relaxed">
                        {ep.summary}
                      </p>
                      {(ep.whatWorked || ep.whatDidntWork) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                          {ep.whatWorked && (
                            <div className="space-y-1">
                              <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
                                What Worked
                              </p>
                              <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed">
                                {ep.whatWorked}
                              </p>
                            </div>
                          )}
                          {ep.whatDidntWork && (
                            <div className="space-y-1">
                              <p className="text-xs font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                                What Could Be Tighter
                              </p>
                              <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                                {ep.whatDidntWork}
                              </p>
                            </div>
                          )}
                        </div>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function GalleryLightbox({ images }: { images: GalleryImage[] }) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  if (!images.length) return null;

  return (
    <section className="space-y-5 pt-10 border-t border-zinc-200 dark:border-zinc-800">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-xs font-sans tracking-widest uppercase text-[#DC2626] dark:text-red-500 font-semibold">
            Visual Archive
          </p>
          <h2 className="font-serif text-2xl md:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 mt-1">
            Stills, Posters &amp; Set Photography
          </h2>
        </div>
        <span className="text-xs text-zinc-500 dark:text-zinc-400 tabular-nums">
          {images.length} {images.length === 1 ? 'Frame' : 'Frames'}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {images.map((img, idx) => (
          <figure key={`${img.url}-${idx}`} className="group space-y-2">
            <button
              type="button"
              onClick={() => setSelectedIndex(idx)}
              className="block w-full aspect-[16/10] overflow-hidden rounded-lg bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 cursor-pointer focus-visible:outline-2 focus-visible:outline-red-500"
            >
              <CinematicImage
                src={img.url}
                alt={img.caption || `Gallery frame ${idx + 1}`}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
              />
            </button>
            {img.caption && (
              <figcaption className="text-xs font-serif italic text-zinc-600 dark:text-zinc-400">
                {img.caption}
              </figcaption>
            )}
          </figure>
        ))}
      </div>

      {selectedIndex !== null && images[selectedIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          onClick={() => setSelectedIndex(null)}
        >
          <div
            className="max-w-5xl w-full space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex justify-between items-center text-xs text-zinc-400">
              <span className="tabular-nums">
                Frame {selectedIndex + 1} of {images.length}
              </span>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                className="px-3 py-1.5 text-zinc-200 hover:text-white border border-zinc-700 rounded-md cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="w-full max-h-[75vh] overflow-hidden rounded-lg border border-zinc-800 bg-zinc-950">
              <CinematicImage
                src={images[selectedIndex].url}
                alt={images[selectedIndex].caption || 'Expanded frame'}
                className="w-full max-h-[75vh] object-contain"
              />
            </div>
            {images[selectedIndex].caption && (
              <p className="text-sm font-serif italic text-zinc-300 text-center">
                {images[selectedIndex].caption}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
