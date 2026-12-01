"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";
import type { ImageAsset, VideoAsset } from "@/types/media";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { Video } from "@/components/media/Video";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Icon } from "@/components/ui/Icon";
import { StarChip } from "./StarChip";

type HotelHeroProps = {
  name: string;
  stars?: number;
  /** The hotel's film, shown as the first slide. */
  film?: VideoAsset;
  images: ImageAsset[];
  /** How one slide gives way to the next (see `photoMotion`). */
  transition?: PhotoTransition;
};

type Slide = { key: string; film?: VideoAsset; image?: ImageAsset };

const RADIUS = 28;

const EXPO = [0.16, 1, 0.3, 1] as const;
const QUART = [0.76, 0, 0.24, 1] as const;
/** Quick to start and to settle: the overlapping slide. */
const SNAP = [0.7, 0, 0.2, 1] as const;

type PhotoTransition = "cover" | "stack" | "wipe";

/**
 * How one photo gives way to the next, `direction` 1 moving on and -1 going back:
 * - `cover` (default): the new photo slides in over the old one, casting a soft shadow on it,
 *   while the old one drifts a little the same way and dims underneath (0.8 s).
 * - `stack`: the new photo slides in over the old one, which sinks back smaller and dimmer.
 * - `wipe`: the new photo is uncovered from its side, settling from a gentle zoom (slower).
 */
function photoMotion(transition: PhotoTransition, direction: number) {
  if (transition === "stack") {
    const timing = { duration: 0.75, ease: EXPO };
    return {
      leave: {
        animate: {
          x: `${-direction * 6}%`,
          scale: 0.9,
          filter: "brightness(0.45)",
          borderRadius: RADIUS,
        },
        transition: timing,
      },
      enter: { initial: { x: `${direction * 100}%` }, animate: { x: "0%" }, transition: timing },
      photo: { initial: { scale: 1, x: `${-direction * 25}%` }, transition: timing },
    };
  }
  if (transition === "wipe") {
    const timing = { duration: 1.2, ease: QUART };
    return {
      leave: {
        animate: { x: `${-direction * 18}%`, filter: "brightness(0.55)" },
        transition: timing,
      },
      enter: {
        initial: { clipPath: direction > 0 ? "inset(0% 0% 0% 100%)" : "inset(0% 100% 0% 0%)" },
        animate: { clipPath: "inset(0% 0% 0% 0%)" },
        transition: timing,
      },
      photo: {
        initial: { scale: 1.18, x: `${direction * 12}%` },
        transition: { duration: 1.6, ease: EXPO },
      },
    };
  }
  const timing = { duration: 0.8, ease: SNAP };
  return {
    leave: {
      animate: { x: `${-direction * 30}%`, filter: "brightness(0.55)" },
      transition: timing,
    },
    enter: {
      initial: {
        x: `${direction * 100}%`,
        boxShadow: `${-direction * 40}px 0 80px rgb(0 0 0 / 0.45)`,
      },
      animate: { x: "0%", boxShadow: "0px 0 80px rgb(0 0 0 / 0)" },
      transition: timing,
    },
    photo: { initial: { scale: 1.06, x: "0%" }, transition: { duration: 1, ease: EXPO } },
  };
}

/**
 * The hotel page's opening: a full-screen slider, the hotel's film first and then its photos,
 * with arrows and bullets. The name and stars live in the booking card, which starts over this
 * slider's foot (desktop); phones show them over the slider.
 */
export function HotelHero({ name, stars, film, images, transition = "cover" }: HotelHeroProps) {
  const slides: Slide[] = [
    ...(film ? [{ key: "film", film }] : []),
    ...images.map((image) => ({ key: image.src, image })),
  ];
  const [active, setActive] = useState(0);
  const [previous, setPrevious] = useState<number | null>(null);
  // 1: moving on to the next slide (it comes in from the right); -1: back (from the left).
  const [direction, setDirection] = useState(1);
  // Shortly after load the rest of the photos load in the background, so a slide never comes
  // in before it has arrived.
  const [warm, setWarm] = useState(false);
  const reducedMotion = useReducedMotion();
  const count = slides.length;

  useEffect(() => {
    const timer = window.setTimeout(() => setWarm(true), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const motion = photoMotion(transition, direction);

  const go = (index: number, towards = index > active ? 1 : -1) => {
    const next = (index + count) % count;
    if (next === active) return;
    setDirection(towards);
    setPrevious(active);
    setActive(next);
  };

  const render = (slide: Slide, priority = false) =>
    slide.film ? (
      <Video asset={slide.film} playback="autoplay" className="size-full" />
    ) : slide.image ? (
      <ResponsiveImage asset={slide.image} sizes="100vw" fill priority={priority} />
    ) : null;

  const arrow =
    "absolute top-1/2 grid size-12 -translate-y-1/2 place-items-center rounded-md bg-black/18 text-white shadow-[0_6px_18px_-10px_rgb(0_0_0/0.3),inset_0_0_0_1px_rgb(255_255_255/0.25)] backdrop-blur-xl transition-colors duration-500 hover:bg-white hover:text-navy focus-visible:bg-white focus-visible:text-navy sm:size-16 sm:rounded-[1.25rem] lg:size-[4.5rem]";

  return (
    <section
      aria-labelledby="page-title"
      data-no-motion
      data-theme-surface="dark"
      className="relative isolate h-hero-half overflow-hidden bg-deep text-white"
    >
      <div aria-hidden className="absolute inset-0 -z-10">
        {warm ? (
          <div className="absolute inset-0 opacity-0">
            {slides.map((slide, index) =>
              !slide.image || index === active || index === previous ? null : (
                <div key={slide.key} className="absolute inset-0">
                  {render(slide)}
                </div>
              ),
            )}
          </div>
        ) : null}
        {previous !== null && slides[previous] ? (
          <m.div
            key={`previous-${slides[previous].key}`}
            className="absolute inset-0 overflow-hidden"
            initial={{ x: "0%", scale: 1, filter: "brightness(1)", borderRadius: 0 }}
            animate={reducedMotion ? undefined : motion.leave.animate}
            transition={motion.leave.transition}
          >
            {render(slides[previous])}
          </m.div>
        ) : null}
        {slides[active] ? (
          <m.div
            key={slides[active].key}
            className="absolute inset-0 overflow-hidden"
            initial={previous === null || reducedMotion ? false : motion.enter.initial}
            animate={motion.enter.animate}
            transition={motion.enter.transition}
          >
            <m.div
              className="absolute inset-0"
              initial={previous === null || reducedMotion ? false : motion.photo.initial}
              animate={{ scale: 1, x: "0%" }}
              transition={motion.photo.transition}
            >
              {render(slides[active], active === 0)}
            </m.div>
          </m.div>
        ) : null}
        <div className="absolute inset-x-0 bottom-0 h-56 bg-[linear-gradient(to_top,rgb(0_0_0/0.45),transparent)]" />
      </div>

      {/* The name: over the slider on phones and tablets; from desktop the booking card shows it
          (the heading stays here for screen readers). */}
      <div className="absolute inset-x-0 bottom-16 px-gutter sm:bottom-20 lg:sr-only">
        <h1 id="page-title" className="text-heading-2 leading-[0.95]">
          {name}
        </h1>
        {stars ? <StarChip count={stars} className="mt-3" /> : null}
      </div>

      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={() => go(active - 1, -1)}
            aria-label="Previous slide"
            className={cn(arrow, "left-3 sm:left-6 lg:left-10")}
          >
            <Icon name="chevron-left" strokeWidth={2} className="size-6 sm:size-8" />
          </button>
          <button
            type="button"
            onClick={() => go(active + 1, 1)}
            aria-label="Next slide"
            className={cn(arrow, "right-3 sm:right-6 lg:right-10")}
          >
            <Icon name="chevron-right" strokeWidth={2} className="size-6 sm:size-8" />
          </button>
          <ul
            aria-label={`${name} film and photos`}
            className="absolute inset-x-0 bottom-6 flex justify-center gap-2 sm:bottom-8"
          >
            {slides.map((slide, index) => (
              <li key={slide.key}>
                <button
                  type="button"
                  onClick={() => go(index)}
                  aria-label={slide.film ? "Show the film" : `Show photo ${index + (film ? 0 : 1)}`}
                  aria-current={index === active ? "true" : undefined}
                  // Taller and wider than the dot itself, so a thumb lands on it.
                  className="relative grid h-6 place-items-center before:absolute before:-inset-x-1.5 before:-inset-y-2.5"
                >
                  <span
                    className={cn(
                      "block h-2 rounded-full transition-[width,background-color] duration-500 ease-out-expo",
                      index === active ? "w-7 bg-white" : "w-2 bg-white/45 hover:bg-white/80",
                    )}
                  />
                </button>
              </li>
            ))}
          </ul>
        </>
      ) : null}
    </section>
  );
}
