"use client";

import { useState } from "react";
import { AnimatePresence, m, useMotionValue } from "framer-motion";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/media";
import { easeOutExpo } from "@/components/animations/easing";
import { PhotoLightbox } from "./PhotoLightbox";
import { ResponsiveImage } from "./ResponsiveImage";

type GalleryGridProps = {
  images: ImageAsset[];
  label: string;
  className?: string;
};

const BIG = "col-span-2 row-span-2";
const TALL = "row-span-2";
const WIDE = "col-span-2";
const SMALL = "";

/**
 * Each photo's size, by how many photos there are (one to seven): large squares, tall photos,
 * wide photos and small squares, arranged so they always close into a whole rectangle, four
 * columns on tablets and up and two on phones (`grid-flow-dense` fills the gaps). Longer
 * galleries run in blocks of seven, the remainder last.
 */
const LAYOUTS: Record<number, string[]> = {
  1: ["col-span-2 row-span-2 sm:col-span-4"],
  2: [BIG, BIG],
  3: [BIG, TALL, TALL],
  4: [BIG, TALL, SMALL, SMALL],
  5: [TALL, WIDE, TALL, SMALL, SMALL],
  6: [BIG, TALL, TALL, TALL, BIG, TALL],
  // The large square on the left in the first half, on the right in the second.
  7: [BIG, SMALL, TALL, SMALL, TALL, TALL, BIG],
};

function spansFor(count: number) {
  const spans: string[] = [];
  for (let left = count; left > 0; left -= 7) spans.push(...LAYOUTS[Math.min(left, 7)]);
  return spans;
}

/**
 * A photo grid of mixed sizes that looks loosely arranged. The photos come in one after another
 * as the grid scrolls into view. Any photo opens the full-screen viewer, with every photo as a
 * thumbnail. Over a photo (with a mouse) the pointer is a small hand with the finger up
 * (`cursor-hand`), with a white "Open gallery" tag riding just beside it.
 */
export function GalleryGrid({ images, label, className }: GalleryGridProps) {
  const [open, setOpen] = useState<number | null>(null);
  const count = images.length;
  const spans = spansFor(count);
  // The tag beside the pointer: shown while a mouse is over a photo, kept right at the pointer.
  const [pointing, setPointing] = useState(false);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const follow = (event: React.PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    x.set(event.clientX);
    y.set(event.clientY);
  };

  return (
    <div className={className}>
      <ul
        aria-label={label}
        className="grid grid-flow-dense auto-rows-[38vw] grid-cols-2 gap-2 sm:auto-rows-[clamp(9rem,15vw,15rem)] sm:grid-cols-4 sm:gap-3"
      >
        {images.map((image, index) => (
          <m.li
            key={image.src}
            className={cn("relative overflow-hidden rounded-md bg-sand-200", spans[index])}
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 1, ease: easeOutExpo, delay: (index % 4) * 0.08 }}
          >
            <button
              type="button"
              onClick={() => setOpen(index)}
              onPointerEnter={(event) => {
                if (event.pointerType !== "mouse") return;
                follow(event);
                setPointing(true);
              }}
              onPointerMove={follow}
              onPointerLeave={() => setPointing(false)}
              aria-label={`Open photo ${index + 1} of ${count}: ${image.alt}`}
              className="group absolute inset-0 cursor-hand outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-turquoise"
            >
              <ResponsiveImage
                asset={image}
                sizes="(min-width: 640px) 50vw, 100vw"
                fill
                className="transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.05]"
              />
            </button>
          </m.li>
        ))}
      </ul>

      {/* The "Open gallery" tag, just below and right of the hand's fingertip. */}
      <AnimatePresence>
        {pointing && open === null ? (
          <m.div
            aria-hidden
            className="pointer-events-none fixed top-0 left-0 z-50"
            style={{ x, y }}
          >
            <m.span
              className="mt-6 ml-4 block rounded-full bg-white px-2.5 py-1.5 text-[0.625rem] leading-none font-bold tracking-[0.12em] whitespace-nowrap text-ink uppercase shadow-[0_6px_16px_-6px_rgb(8_46_48/0.35)]"
              initial={{ opacity: 0, scale: 0.8, x: -6 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.8, x: -6 }}
              transition={{ duration: 0.3, ease: easeOutExpo }}
            >
              Open gallery
            </m.span>
          </m.div>
        ) : null}
      </AnimatePresence>

      <PhotoLightbox
        images={images}
        label={label}
        open={open}
        onChange={setOpen}
        onClose={() => setOpen(null)}
      />
    </div>
  );
}
