"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { neighborhoodsIntro } from "@/content/home";
import type { MapPlace, Neighborhood, NeighborhoodStatus } from "@/types/content";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { Reveal } from "@/components/animations/Reveal";
import { SplitHeading } from "@/components/animations/SplitHeading";
import { getLenis } from "@/components/animations/SmoothScroll";
import { PlacesMap } from "@/components/map/PlacesMap";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PhotoTile } from "@/components/directory/VenueTile";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { neighborhoodImage } from "./neighborhoodImage";
import { PhoneSheet } from "./PhoneSheet";

type NeighborhoodGridProps = {
  neighborhoods: Neighborhood[];
  hrefs: Record<string, string>;
  /** Map position of each neighborhood that has one, by slug. */
  places: Record<string, Pick<MapPlace, "lat" | "lng">>;
  titleId: string;
  title: string;
  description?: string;
};

type Filter = "all" | NeighborhoodStatus;
type View = "grid" | "map";

const statusLabel: Record<NeighborhoodStatus, string> = {
  living: "Living Now",
  upcoming: "Coming Soon",
};

const filters: { id: Filter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "living", label: "Living Now" },
  { id: "upcoming", label: "Coming Next" },
];

/**
 * "Explore the Neighborhoods": the title on the left and its paragraph on the right, then the status
 * as a segmented control with counts (All, Living Now, Coming Next) and a Grid / Map switch. The
 * grid shows portrait photo cards in three columns on desktop; each card unveils with a soft wipe. The map pins every neighborhood; a pin opens its preview.
 * Once the controls under the heading scroll away, a floating copy holds the bottom centre of the
 * screen until the cards end.
 */
export function NeighborhoodGrid({
  neighborhoods,
  hrefs,
  places,
  titleId,
  title,
  description,
}: NeighborhoodGridProps) {
  const [filter, setFilter] = useState<Filter>("all");
  const [view, setView] = useState<View>("grid");
  const [selected, setSelected] = useState<string | null>(null);
  const [floating, setFloating] = useState(false);
  const items =
    filter === "all" ? neighborhoods : neighborhoods.filter((item) => item.status === filter);
  const top = useRef<HTMLDivElement>(null);
  const inline = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const grid = useGsap<HTMLUListElement>(
    ({ scope, reducedMotion }) => {
      if (reducedMotion) return;
      const cards = gsap.utils.toArray<HTMLElement>("[data-card]", scope);

      // Each card unveils from a slightly inset frame as it scrolls in.
      cards.forEach((card) => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              toggleActions: "play none none none",
            },
          })
          .fromTo(
            card,
            { clipPath: "inset(10% 6% 0% 6% round 16px)", autoAlpha: 0 },
            {
              clipPath: "inset(0% 0% 0% 0% round 16px)",
              autoAlpha: 1,
              duration: 1.4,
              ease: "expo.out",
            },
          );
      });

      // The list changed height: let every trigger below it re-measure.
      const frame = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => {
        cancelAnimationFrame(frame);
      };
    },
    [filter, view],
  );

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const anchor = inline.current?.getBoundingClientRect();
      const box = list.current?.getBoundingClientRect();
      // Only the long grid gets the floating controls; the map is short enough without them.
      setFloating(
        view === "grid" &&
          !!anchor &&
          !!box &&
          anchor.bottom < 0 &&
          box.bottom > window.innerHeight * 0.75,
      );
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [view]);

  // Changing the list deep in the section brings the visitor back to the top of the new one.
  const backToTop = () => {
    const element = top.current;
    if (!element || element.getBoundingClientRect().top >= 0) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(element, { offset: -120, duration: 1.2 });
    else element.scrollIntoView({ behavior: "smooth" });
  };
  const chooseFilter = (next: Filter) => {
    setFilter(next);
    setSelected(null);
    backToTop();
  };
  const chooseView = (next: View) => {
    setView(next);
    backToTop();
  };

  const pins: MapPlace[] = items.flatMap((item) => {
    const point = places[item.slug];
    return point
      ? [{ id: item.slug, name: item.name, subtitle: statusLabel[item.status], ...point }]
      : [];
  });
  const preview = items.find((item) => item.slug === selected);

  // Under the heading the chips sit left and the view switch right; the floating copy packs both
  // into one centred bar with a divider.
  const controls = (spread: boolean) => (
    <div
      className={cn(
        "flex flex-wrap items-center gap-x-6 gap-y-4",
        // Phones centre the chips and the switch under the centred heading.
        spread ? "justify-center sm:justify-between" : "justify-center",
      )}
    >
      {/* The status as one segmented control, as on the homepage: the chosen option a white pill
          on the pale track; floating over the photos it keeps that look and gains a soft shadow. */}
      <div
        role="radiogroup"
        aria-label="Neighborhood status"
        className={cn(
          "flex w-fit gap-1 rounded-full p-1",
          "bg-sand-100",
          !spread && "shadow-[0_12px_32px_-14px_rgb(8_46_48/0.4)]",
        )}
      >
        {filters.map((option) => {
          const checked = option.id === filter;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={checked}
              onClick={() => chooseFilter(option.id)}
              className={cn(
                "inline-flex min-h-9 items-center rounded-full px-4 text-body-xs font-semibold tracking-[0.06em] whitespace-nowrap uppercase transition-[background-color,color,box-shadow] duration-500",
                checked
                  ? "bg-white text-ink shadow-[0_2px_8px_-2px_rgb(29_31_34/0.15)]"
                  : "text-slate hover:text-ink",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
      {/* The floating bar carries the status chips only; the view switch stays up top. */}
      {spread ? (
        <SegmentedControl
          label="Neighborhood view"
          value={view}
          onChange={chooseView}
          options={[
            { id: "grid", label: "Grid", icon: "grid" },
            { id: "map", label: "Map", icon: "map" },
          ]}
        />
      ) : null}
    </div>
  );

  return (
    <>
      {/* The title on the left, its paragraph on the right (phones: centred, one under the other). */}
      <div
        ref={top}
        className="flex flex-col items-center gap-4 text-center sm:items-start sm:text-left lg:flex-row lg:items-end lg:justify-between lg:gap-12"
      >
        <SplitHeading
          id={titleId}
          // A step under the usual section title, as on the stays list (SectionHeading "h2-sm").
          className="max-w-3xl text-[clamp(1.75rem,1.3rem+2vw,3.125rem)] leading-[0.95] text-balance"
        >
          {title}
        </SplitHeading>
        {description ? (
          <Reveal delay={0.25}>
            <p className="max-w-md text-body-md text-slate lg:pb-1.5">{description}</p>
          </Reveal>
        ) : null}
      </div>
      <Reveal delay={0.35}>
        <div ref={inline} className="mt-6 sm:mt-8 lg:mt-10">
          {controls(true)}
        </div>
      </Reveal>

      <div ref={list}>
        {view === "grid" ? (
          <ul
            key={filter}
            ref={grid}
            // Three columns on desktop, two on tablets, one on phones: every neighborhood in a few
            // screens, whatever the number.
            className="mt-6 grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 lg:gap-5"
          >
            {items.map((item) => (
              <li key={item.slug} data-card>
                {/* The site's photo tile, as on the Marina and Dining. */}
                <PhotoTile
                  href={hrefs[item.slug]}
                  image={neighborhoodImage(item)}
                  sizes="(min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
                  badge={statusLabel[item.status]}
                  kicker={item.tagline}
                  title={item.name}
                  label={`${item.name}: ${neighborhoodsIntro.cardCta}`}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div className="relative mt-6">
            <PlacesMap
              key={filter}
              places={pins}
              selectedId={selected}
              onSelect={(id) => setSelected((current) => (current === id ? null : id))}
              label="Map of Somabay neighborhoods"
              className="aspect-[4/5] rounded-media sm:aspect-[21/9]"
            />
            {/* The chosen neighborhood's preview, pinned to the map's corner. */}
            {preview ? (
              <div className="relative z-[500] mx-8 -mt-16 hidden overflow-hidden rounded-card bg-white shadow-card md:block lg:absolute lg:top-6 lg:right-6 lg:mx-0 lg:mt-0 lg:w-80">
                <div className="relative aspect-[16/10]">
                  <ResponsiveImage asset={neighborhoodImage(preview)} sizes="20rem" fill />
                  <button
                    type="button"
                    onClick={() => setSelected(null)}
                    className="absolute top-3 right-3 grid size-8 place-items-center rounded-md bg-white/90 text-ink transition-colors hover:bg-white"
                  >
                    <Icon name="close" className="size-4" />
                    <span className="sr-only">Close preview</span>
                  </button>
                </div>
                <div className="p-5">
                  <p className="text-body-xs font-semibold tracking-label text-turquoise-160 uppercase">
                    {statusLabel[preview.status]}
                  </p>
                  <p className="mt-2 text-body-sm text-slate">{preview.tagline}</p>
                  <p className="mt-1 font-serif text-heading-5">{preview.name}</p>
                  <Link
                    href={hrefs[preview.slug]}
                    className="group mt-4 inline-flex items-center gap-2 text-body-sm font-semibold text-ink transition-colors hover:text-turquoise-160"
                  >
                    {neighborhoodsIntro.cardCta}
                    <Icon
                      name="arrow-right"
                      className="size-4 transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
                    />
                  </Link>
                </div>
              </div>
            ) : null}
            {/* Phones: the chosen neighborhood opens as a bottom sheet. */}
            <PhoneSheet
              open={Boolean(preview)}
              onClose={() => setSelected(null)}
              label={preview?.name ?? ""}
            >
              {preview ? (
                <>
                  <div className="relative mt-3 aspect-[16/10] overflow-hidden rounded-md">
                    <ResponsiveImage asset={neighborhoodImage(preview)} sizes="100vw" fill />
                  </div>
                  <p className="mt-4 text-body-xs font-semibold tracking-label text-turquoise-160 uppercase">
                    {statusLabel[preview.status]}
                  </p>
                  <p className="mt-2 font-serif text-heading-5">{preview.name}</p>
                  <p className="mt-1 text-body-sm text-slate">{preview.tagline}</p>
                  <Button
                    href={hrefs[preview.slug]}
                    variant="primary"
                    icon="arrow-right"
                    className="mt-5 w-full"
                  >
                    {neighborhoodsIntro.cardCta}
                  </Button>
                </>
              ) : null}
            </PhoneSheet>
          </div>
        )}
      </div>

      {/* The floating copy: slides up at the bottom centre while the cards scroll by. */}
      <div
        inert={!floating}
        className={cn(
          "fixed inset-x-0 bottom-6 z-20 flex justify-center px-4 transition-[opacity,translate] duration-500 ease-out-expo lg:bottom-8",
          floating ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-4 opacity-0",
        )}
      >
        <div>{controls(false)}</div>
      </div>
    </>
  );
}
