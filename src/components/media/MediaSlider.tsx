"use client";

import { AnimatePresence, m } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/media";
import { easeOutExpo } from "@/components/animations/easing";
import { Icon } from "@/components/ui/Icon";
import { ResponsiveImage } from "./ResponsiveImage";

type MediaSliderProps = {
  images: ImageAsset[];
  sizes: string;
  /** Accessible name for the slider region. */
  label: string;
  className?: string;
  /** Visual size of the arrow buttons. */
  controls?: "sm" | "md";
  /**
   * Steps through the photos as the page scrolls past the slider (small, important carousels).
   * The arrows still work and shift the sequence.
   */
  scrollAdvance?: boolean;
  /** Bullets along the foot, one per photo (galleries in drawers). */
  dots?: boolean;
};

/** Crossfading image slider with previous/next controls (cards, drawers). */
export function MediaSlider({
  images,
  sizes,
  label,
  className,
  controls = "md",
  scrollAdvance = false,
  dots = false,
}: MediaSliderProps) {
  const frame = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const [scrollStep, setScrollStep] = useState(0);
  const count = images.length;
  const index = (((scrollStep + offset) % count) + count) % count;
  const go = (step: 1 | -1) => setOffset((current) => current + step);

  useEffect(() => {
    const element = frame.current;
    if (!scrollAdvance || !element || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const trigger = ScrollTrigger.create({
      trigger: element,
      start: "top 85%",
      end: "bottom 15%",
      onUpdate: ({ progress }) => setScrollStep(Math.min(count - 1, Math.floor(progress * count))),
    });
    return () => trigger.kill();
  }, [scrollAdvance, count]);
  const button = cn(
    // White-bordered arrows over the photo, filling white on hover.
    "absolute top-1/2 z-10 grid -translate-y-1/2 place-items-center rounded-md border border-white/85 bg-black/10 text-white backdrop-blur-[2px] transition-colors duration-500 hover:bg-white hover:text-ink focus-visible:bg-white focus-visible:text-ink",
    controls === "sm" ? "size-8" : "size-10",
  );

  return (
    <div
      ref={frame}
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className={cn("relative overflow-hidden bg-sand-200", className)}
    >
      <AnimatePresence initial={false}>
        <m.div
          key={index}
          className="absolute inset-0"
          initial={{ opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.1, ease: easeOutExpo }}
        >
          <ResponsiveImage asset={images[index]} sizes={sizes} fill />
        </m.div>
      </AnimatePresence>
      {count > 1 ? (
        <>
          <button
            type="button"
            className={cn(button, controls === "sm" ? "left-3" : "left-6")}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              go(-1);
            }}
            aria-label="Previous image"
          >
            <Icon name="chevron-left" className="size-4" />
          </button>
          <button
            type="button"
            className={cn(button, controls === "sm" ? "right-3" : "right-6")}
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              go(1);
            }}
            aria-label="Next image"
          >
            <Icon name="chevron-right" className="size-4" />
          </button>
          {dots ? (
            <>
              <div
                aria-hidden
                className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-[linear-gradient(to_top,rgb(0_0_0/0.35),transparent)]"
              />
              <ul className="absolute inset-x-0 bottom-4 z-10 flex justify-center gap-1.5">
                {images.map((image, dot) => (
                  <li key={image.src}>
                    <button
                      type="button"
                      onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        setOffset((current) => current + (dot - index));
                      }}
                      aria-label={`Show image ${dot + 1} of ${count}`}
                      aria-current={dot === index ? "true" : undefined}
                      className="grid h-5 place-items-center"
                    >
                      <span
                        className={cn(
                          "block h-1.5 rounded-full transition-[width,background-color] duration-500 ease-out-expo",
                          dot === index ? "w-6 bg-white" : "w-1.5 bg-white/50 hover:bg-white/80",
                        )}
                      />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <p className="sr-only" aria-live="polite">
            Image {index + 1} of {count}
          </p>
        </>
      ) : null}
    </div>
  );
}
