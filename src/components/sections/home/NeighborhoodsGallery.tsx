"use client";

import Link from "next/link";
import { type ReactNode, useRef, useState, useSyncExternalStore } from "react";
import { m, useScroll, useTransform } from "framer-motion";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import type { Neighborhood, NeighborhoodStatus } from "@/types/content";
import { easeOutExpo } from "@/components/animations/easing";
import { Container } from "@/components/layout/Container";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Icon } from "@/components/ui/Icon";

type NeighborhoodsGalleryProps = {
  neighborhoods: Neighborhood[];
  hrefs: Record<string, string>;
  tabLabels: Record<NeighborhoodStatus, string>;
  /** The centred eyebrow and title. */
  heading: ReactNode;
  /** Centred under the cards (the link to every neighborhood). */
  cta?: ReactNode;
};

const PANEL_ID = "neighborhoods-gallery";
const ORDER: NeighborhoodStatus[] = ["upcoming", "living"];

/**
 * Desktop (four columns): a last row of two moves to the middle two columns, so it sits centred
 * under the wall. Returns true for the first of that pair.
 */
const centredPair = (index: number, count: number) => count % 4 === 2 && index === count - 2;
/** Desktop: whether the card is in a lowered column (the second and fourth), after the move. */
const lowered = (index: number, count: number) => {
  const shifted = count % 4 === 2 && index >= count - 2;
  return ((index % 4) + (shifted ? 1 : 0)) % 2 === 1;
};

/** Live desktop check (four columns from `lg`); the server render assumes phones. */
const DESKTOP = "(min-width: 1024px)";
function useDesktop() {
  return useSyncExternalStore(
    (onChange) => {
      const mql = window.matchMedia(DESKTOP);
      mql.addEventListener("change", onChange);
      return () => mql.removeEventListener("change", onChange);
    },
    () => window.matchMedia(DESKTOP).matches,
    () => false,
  );
}

/**
 * Neighborhoods as a staggered wall of tall photo cards (the alternative to `NeighborhoodsIndex`
 * and `NeighborhoodsCarousel`): the centred heading, then the cards, four to a row on desktop and
 * two on phones, every second column set lower. Each card is the neighborhood's photo under a soft
 * shade with its name centred on it, like a brand wall; on hover the photo eases in, the shade
 * lifts and the tagline and an arrow come up. Each card links to the neighborhood's page. The
 * availability switch floats at the foot of the screen while the wall is in view and settles at
 * its end, over the link to them all. While the page scrolls the lowered columns drift faster
 * than the others (a gentle parallax), so the stagger opens and closes; reduced motion keeps them
 * still.
 */
export function NeighborhoodsGallery({
  neighborhoods,
  hrefs,
  tabLabels,
  heading,
  cta,
}: NeighborhoodsGalleryProps) {
  const [status, setStatus] = useState<NeighborhoodStatus>("upcoming");
  const items = neighborhoods.filter((item) => item.status === status);
  const wall = useRef<HTMLUListElement>(null);
  const desktop = useDesktop();
  const still = useReducedMotion();
  // From the wall's top entering the screen to its foot leaving it: the lowered columns travel
  // further than the others, so they seem to move at a different depth.
  const { scrollYProgress } = useScroll({ target: wall, offset: ["start end", "end start"] });
  const slow = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [30, -30]);
  const fast = useTransform(scrollYProgress, [0, 1], still ? [0, 0] : [110, -110]);

  return (
    <Container className="flex flex-col items-center">
      {heading}

      {/* The wall, with the availability switch pinned to the foot of the screen while the wall
          is in view; at the wall's end it settles there, just above the link to them all. */}
      <div className="mt-10 w-full sm:mt-14">
        {/* Every second card sits lower (a translate, so the rows keep their rhythm); the padding at
            the foot makes room for the lowered ones. */}
        <ul
          ref={wall}
          id={PANEL_ID}
          role="tabpanel"
          aria-labelledby={`${PANEL_ID}-tab-${status}`}
          className="grid w-full grid-cols-2 gap-x-3 gap-y-3 pb-10 sm:mt-14 sm:gap-x-5 sm:gap-y-5 sm:pb-16 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-6 lg:pb-20"
        >
          {items.map((item, index) => (
            <m.li
              // Keyed by the switch too, so the cards rise in again when it changes.
              key={`${status}-${item.slug}`}
              className={cn(
                index % 2 === 1 && "translate-y-10 sm:translate-y-16",
                lowered(index, items.length) ? "lg:translate-y-20" : "lg:translate-y-0",
                centredPair(index, items.length) && "lg:col-start-2",
              )}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 1, ease: easeOutExpo, delay: (index % 4) * 0.08 }}
            >
              {/* The parallax layer: each card drifts with its column's speed. */}
              <m.div
                style={{
                  y: (desktop ? lowered(index, items.length) : index % 2 === 1) ? fast : slow,
                }}
              >
                <Link
                  href={hrefs[item.slug]}
                  data-theme-surface="dark"
                  className="group relative isolate block aspect-[3/4] overflow-hidden rounded-[1.25rem] bg-deep text-white outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquoise sm:rounded-[1.5rem]"
                >
                  <ResponsiveImage
                    asset={item.image}
                    sizes="(min-width: 1024px) 23vw, 50vw"
                    fill
                    className="-z-20 transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.06]"
                  />
                  {/* An even shade so the name reads on any photo; it lifts on hover. */}
                  <span
                    aria-hidden
                    className="absolute inset-0 -z-10 bg-black/35 transition-colors duration-700 ease-out-expo group-hover:bg-black/20"
                  />
                  <span
                    aria-hidden
                    className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-[linear-gradient(to_top,rgb(0_0_0/0.45),transparent)] opacity-0 transition-opacity duration-700 ease-out-expo group-hover:opacity-100"
                  />

                  {/* The name, centred like a logo. */}
                  <span className="absolute inset-0 grid place-items-center p-4 text-center sm:p-6">
                    <span className="font-serif text-[1.25rem] leading-[0.95] tracking-[0.02em] text-balance uppercase sm:text-heading-5 sm:leading-[0.95] lg:text-[clamp(1.5rem,1rem+1vw,2rem)]">
                      {item.name}
                    </span>
                  </span>

                  {/* On hover: the tagline and an arrow come up at the foot. */}
                  <span className="absolute inset-x-0 bottom-0 flex translate-y-3 items-center justify-between gap-3 p-4 opacity-0 transition-[opacity,translate] duration-500 ease-out-expo group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 sm:p-5">
                    <span className="text-[0.625rem] leading-tight font-semibold tracking-[0.14em] text-white/85 uppercase">
                      {item.tagline}
                    </span>
                    <span
                      aria-hidden
                      className="grid size-9 shrink-0 place-items-center rounded-full bg-white text-ink"
                    >
                      <Icon name="arrow-up-right" className="size-4" />
                    </span>
                  </span>
                </Link>
              </m.div>
            </m.li>
          ))}
        </ul>
        <div className="sticky bottom-5 z-10 flex justify-center sm:bottom-8">
          <div
            role="tablist"
            aria-label="Neighborhood availability"
            className="flex w-fit gap-1 rounded-full bg-sand-100 p-1 shadow-[0_12px_32px_-14px_rgb(8_46_48/0.4)]"
          >
            {ORDER.map((key) => {
              const selected = key === status;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  id={`${PANEL_ID}-tab-${key}`}
                  aria-selected={selected}
                  aria-controls={PANEL_ID}
                  onClick={() => setStatus(key)}
                  className={cn(
                    "inline-flex min-h-9 items-center rounded-full px-4 text-body-xs font-semibold tracking-[0.06em] whitespace-nowrap uppercase transition-[background-color,color,box-shadow] duration-500",
                    selected
                      ? "bg-white text-ink shadow-[0_2px_8px_-2px_rgb(29_31_34/0.15)]"
                      : "text-slate hover:text-ink",
                  )}
                >
                  {tabLabels[key]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {cta ? <div className="mt-8 flex justify-center sm:mt-10">{cta}</div> : null}
    </Container>
  );
}
