'use client';

import Image from 'next/image';
import { useCallback, useEffect, useState } from 'react';
import { Mark } from './marks';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import {
  Dialog, DialogContent, DialogDescription, DialogTitle,
} from './ui/dialog';

export interface GalleryItemView {
  id: string;
  url: string;
  caption: string;
  mediaType: 'image' | 'video';
  category?: string;
}

/**
 * Photo/video grid where every tile actually opens — shadcn Dialog
 * lightbox with prev/next, keyboard arrows, swipe, caption and counter.
 */
export default function GalleryGrid({
  items,
  columnsClass = 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  tileClass = 'h-52',
}: {
  items: GalleryItemView[];
  columnsClass?: string;
  tileClass?: string;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const current = openIndex !== null ? items[openIndex] : null;

  const step = useCallback(
    (dir: 1 | -1) => {
      setOpenIndex((i) =>
        i === null ? i : (i + dir + items.length) % items.length
      );
    },
    [items.length]
  );

  useEffect(() => {
    if (openIndex === null) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'ArrowRight') step(1);
      if (e.key === 'ArrowLeft') step(-1);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [openIndex, step]);

  let touchX: number | null = null;

  return (
    <>
      <div className={`grid ${columnsClass} gap-4 sm:gap-5`}>
        {items.map((g, i) => (
          <button
            key={g.id}
            type="button"
            onClick={() => setOpenIndex(i)}
            aria-label={g.caption ? `View: ${g.caption}` : 'View photo'}
            className="group relative block w-full overflow-hidden bg-navy-950 text-left shadow-card ring-1 ring-navy-100 transition hover:shadow-lift focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron [clip-path:polygon(0_0,calc(100%-14px)_0,100%_14px,100%_100%,0_100%)]"
          >
            {g.mediaType === 'video' ? (
              <>
                <video src={g.url} preload="metadata" muted playsInline
                  className={`w-full ${tileClass} object-cover opacity-90`} />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex h-14 w-14 items-center justify-center rounded-full bg-saffron text-navy-950 shadow-lift transition group-hover:scale-110">
                    <Mark name="play" className="w-6 h-6 translate-x-0.5" />
                  </span>
                </span>
              </>
            ) : (
              <Image src={g.url} alt={g.caption} width={700} height={520} sizes="(max-width:640px) 50vw, (max-width:1024px) 33vw, 400px"
                className={`w-full ${tileClass} object-cover transition-transform duration-700 group-hover:scale-105`} />
            )}
            <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-navy-950/55 text-white opacity-0 backdrop-blur transition group-hover:opacity-100 group-focus-visible:opacity-100">
              <Mark name="expand" className="w-4 h-4" />
            </span>
            {g.caption && (
              <span className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent px-4 pb-3.5 pt-10 text-sm font-semibold text-white">
                {g.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      <Dialog open={openIndex !== null} onOpenChange={(o) => !o && setOpenIndex(null)}>
        <DialogContent
          hideClose={false}
          className="max-w-4xl bg-navy-950 p-0 ring-navy-800 [&>button]:border-white/25 [&>button]:bg-navy-950/70 [&>button]:text-white [&>button]:hover:bg-navy-800"
          onTouchStart={(e) => { touchX = e.touches[0].clientX; }}
          onTouchEnd={(e) => {
            if (touchX === null) return;
            const dx = e.changedTouches[0].clientX - touchX;
            if (Math.abs(dx) > 48) step(dx < 0 ? 1 : -1);
            touchX = null;
          }}
        >
          {current && (
            <figure>
              <DialogTitle className="sr-only">{current.caption || 'Gallery photo'}</DialogTitle>
              <DialogDescription className="sr-only">
                Photo {(openIndex ?? 0) + 1} of {items.length}. Use arrow keys to browse.
              </DialogDescription>
              {current.mediaType === 'video' ? (
                <video key={current.id} src={current.url} controls autoPlay playsInline
                  className="max-h-[76vh] w-full bg-black object-contain" />
              ) : (
                <Image key={current.id} src={current.url} alt={current.caption}
                  width={1600} height={1100} sizes="100vw"
                  className="max-h-[76vh] w-full bg-black object-contain" />
              )}
              <figcaption className="flex items-center gap-3 px-4 py-3.5 sm:px-5">
                <Button type="button" variant="glass" size="icon" aria-label="Previous"
                  onClick={() => step(-1)} disabled={items.length < 2}>
                  <Mark name="chevLeft" className="w-5 h-5" />
                </Button>
                <div className="min-w-0 flex-1 text-center">
                  {current.caption && (
                    <p className="truncate font-display font-bold text-white">{current.caption}</p>
                  )}
                  <p className="mt-0.5 flex items-center justify-center gap-2 text-xs font-semibold text-white/80">
                    {(openIndex ?? 0) + 1} / {items.length}
                    {current.category && <Badge variant="saffron">{current.category}</Badge>}
                  </p>
                </div>
                <Button type="button" variant="glass" size="icon" aria-label="Next"
                  onClick={() => step(1)} disabled={items.length < 2}>
                  <Mark name="chevRight" className="w-5 h-5" />
                </Button>
              </figcaption>
            </figure>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
