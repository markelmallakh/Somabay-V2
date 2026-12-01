"use client";

import { useEffect, useState } from "react";
import { amenityIcon } from "@/lib/amenity-icons";
import { cn } from "@/lib/utils";
import type { Cta } from "@/types/content";
import type { ImageAsset } from "@/types/media";
import { Container } from "@/components/layout/Container";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { StarChip } from "@/components/sections/holidays/StarChip";
import type { StayCardItem } from "@/components/sections/shared/StackingCards";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Icon } from "@/components/ui/Icon";
import { PriceFrom } from "@/components/ui/PriceFrom";

export type ShowcaseHotel = StayCardItem & {
  /** The hotel's photos; the first is the cover. */
  gallery: ImageAsset[];
};

type HotelsShowcaseProps = {
  hotels: ShowcaseHotel[];
  ctaLabel: string;
  eyebrow?: string;
  title: string;
  description?: string;
  cta: Cta;
  titleId: string;
};

/**
 * Stay spotlight (after the Meridian reference). A full-width photo of the chosen stay fills the
 * section; the section title sits top left and its paragraph and CTA top right; a card in the middle holds
 * a second photo beside the stay's details (badges, name, story, facilities, price, CTA), on
 * a black veil. Along the foot, every stay is a compact glass pill in a still,
 * centred row; bare arrows on each side step through them. Picking a stay cross-fades its photo
 * (slow ease-in-out) and lifts the card in. The section is one screen tall whatever the number
 * of stays.
 * (The earlier stacking deck is saved as `StackingCards`.)
 */
export function HotelsShowcase({
  hotels,
  ctaLabel,
  eyebrow,
  title,
  description,
  cta,
  titleId,
}: HotelsShowcaseProps) {
  const count = hotels.length;
  const [active, setActive] = useState(0);
  // The photos on show, oldest first: the newest fades in on top while every one under it stays
  // fully visible, so a quick run of switches never lets the dark ground show through. Once the
  // newest has fully faded in, the stack collapses to it.
  const [stack, setStack] = useState<number[]>([0]);
  // Shortly after load every stay's photos load in the background, so a switch never fades in
  // a photo that has not arrived yet (the old one used to show through, then the new one popped).
  const [warm, setWarm] = useState(false);
  const hotel = hotels[active];

  useEffect(() => {
    const timer = window.setTimeout(() => setWarm(true), 1200);
    return () => window.clearTimeout(timer);
  }, []);

  const choose = (index: number) => {
    const next = (index + count) % count;
    if (next === active) return;
    setStack((current) => [...current.filter((item) => item !== next), next]);
    setActive(next);
  };

  const cardPhoto = hotel.gallery[1] ?? hotel.image;
  const badges = hotel.tags.filter((tag, index, all) => all.indexOf(tag) === index);

  return (
    <div
      data-theme-surface="dark"
      className="relative isolate flex min-h-[50rem] flex-col overflow-hidden bg-deep text-white lg:h-[max(46rem,min(100svh,58rem))] lg:min-h-0"
    >
      {/* Background: every stay's photo stays layered in place (all loaded shortly after the
          page opens); the chosen one fades in over the last with a slow ease-in-out, the rest
          wait unseen. Nothing is re-mounted on a switch, so there is no flash or delay. */}
      <div aria-hidden className="absolute inset-0 -z-20">
        {hotels.map((item, index) => {
          const depth = stack.indexOf(index);
          const on = index === active;
          if (!warm && depth === -1) return null;
          return (
            <div
              key={item.slug}
              style={{ zIndex: depth + 1 }}
              onTransitionEnd={
                on ? (event) => event.propertyName === "opacity" && setStack([index]) : undefined
              }
              className={cn(
                "absolute inset-0",
                depth === -1
                  ? "opacity-0"
                  : on
                    ? "opacity-100 transition-opacity duration-[1400ms] ease-(--ease-in-out-quart) motion-reduce:transition-none"
                    : "opacity-100",
              )}
            >
              <ResponsiveImage asset={item.image} sizes="100vw" fill />
            </div>
          );
        })}
        {/* The other stays' card photos, loaded unseen too. */}
        {warm ? (
          <div className="absolute size-px overflow-hidden opacity-0">
            {hotels.map((item) => (
              <div key={item.slug} className="relative size-px">
                <ResponsiveImage
                  asset={item.gallery[1] ?? item.image}
                  sizes="(min-width: 768px) 304px, 100vw"
                  fill
                />
              </div>
            ))}
          </div>
        ) : null}
      </div>
      {/* A black veil over the whole photo keeps the text and the glass card high in contrast. */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-black/40" />
      {/* Shade: the top band and its left corner for the title row, the foot for the stay pills. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(8_46_48/0.85)_0%,rgb(8_46_48/0.3)_22%,transparent_45%),radial-gradient(85%_80%_at_0%_0%,rgb(8_46_48/0.92),rgb(8_46_48/0.5)_45%,transparent_78%),linear-gradient(to_right,rgb(8_46_48/0.7),rgb(8_46_48/0.25)_40%,transparent_60%),linear-gradient(to_bottom,rgb(8_46_48/0.6),rgb(8_46_48/0.2)_30%,transparent_45%)] max-lg:bg-deep/50"
      />

      <Container className="flex flex-1 flex-col justify-between gap-8 pt-[calc(var(--header-bar)+2rem)] pb-6 lg:pt-[calc(var(--header-bar)+2.5rem)]">
        {/* Top row: the title on the left; the paragraph and the section CTA on the right.
            Phones centre it all, like every other section heading. */}
        <div className="flex flex-col items-center gap-5 text-center sm:items-start sm:text-left lg:flex-row lg:items-end lg:justify-between lg:gap-12">
          <div className="flex flex-col items-center gap-3 sm:items-start sm:gap-4">
            {eyebrow ? <Eyebrow>{eyebrow}</Eyebrow> : null}
            <h2 id={titleId} className="text-heading-1">
              {title}
            </h2>
          </div>
          <div className="flex max-w-sm flex-col items-center gap-4 sm:items-start sm:gap-5 lg:pb-1">
            {description ? <p className="text-body-md text-white/80">{description}</p> : null}
            <Button href={cta.href} variant="light" icon="arrow-up-right">
              {cta.label}
            </Button>
          </div>
        </div>

        {/* The card and the stay chips sit together at the foot of the photo. */}
        <div className="flex flex-col gap-10 sm:gap-14">
          {/* The chosen stay: a white card, photo beside its details, with a tooltip caret under it
              pointing down to the stay chips; one height for every stay from tablets up. Bare
              arrows on each side step through the stays (phones tap or swipe the chips). */}
          <div className="flex items-center justify-center gap-3 lg:gap-6">
            <button
              type="button"
              onClick={() => choose(active - 1)}
              aria-label="Previous stay"
              className="hidden size-12 shrink-0 place-items-center text-white/85 transition-colors duration-500 hover:text-aqua md:grid"
            >
              <Icon name="chevron-left" className="size-9" />
            </button>
            <article
              key={hotel.slug}
              aria-labelledby={`spot-${hotel.slug}`}
              className="relative grid w-full max-w-[52rem] min-w-0 animate-rise gap-2 rounded-[1.75rem] bg-white p-2 text-ink shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] motion-reduce:animate-none md:h-[25rem] md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] lg:h-[23rem]"
            >
              <span
                aria-hidden
                className="absolute -bottom-2 left-1/2 size-5 -translate-x-1/2 rotate-45 rounded-br-[0.3rem] bg-white"
              />
              <div className="relative aspect-[4/3] overflow-hidden rounded-[1.25rem] md:aspect-auto md:h-full">
                <ResponsiveImage asset={cardPhoto} sizes="(min-width: 768px) 304px, 100vw" fill />
              </div>
              <div className="flex min-w-0 flex-col gap-5 px-3 pt-2 pb-3 md:overflow-hidden md:px-5 md:py-4">
                <div className="flex flex-col gap-3">
                  {/* The name with its star rating beside it: the sun-yellow "5 ★" StarChip. */}
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 id={`spot-${hotel.slug}`} className="text-heading-4 leading-[0.95]">
                      {hotel.name}
                    </h3>
                    {hotel.stars ? <StarChip count={hotel.stars} /> : null}
                  </div>
                  {/* The tag badges under the name, on the light grey-blue. */}
                  <ul className="flex flex-wrap gap-1.5">
                    {badges.map((badge) => (
                      <li key={badge}>
                        <span className="inline-flex items-center rounded-full bg-sand-100 px-2.5 py-1 text-[0.6875rem] leading-none font-semibold tracking-[0.1em] text-ink uppercase">
                          {badge}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <p className="line-clamp-3 text-body-sm text-slate lg:line-clamp-4">
                    {hotel.description}
                  </p>
                </div>
                {hotel.amenities.length ? (
                  <ul
                    aria-label={`${hotel.name} amenities`}
                    // A hairline and a clear gap keep the facilities apart from a longer story.
                    className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-line pt-4"
                  >
                    {hotel.amenities.slice(0, 4).map((amenity) => (
                      <li key={amenity} className="flex min-w-0 items-center gap-2 text-body-xs">
                        <Icon
                          name={amenityIcon(amenity)}
                          strokeWidth={1.5}
                          className="size-4 shrink-0 text-deep"
                        />
                        <span className="truncate">{amenity}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <div className="mt-auto flex flex-wrap items-center justify-between gap-3">
                  {hotel.price ? <PriceFrom amount={hotel.price} /> : null}
                  <Button href={hotel.href} variant="turquoise" size="sm" icon="arrow-up-right">
                    {ctaLabel}
                    <span className="sr-only">: {hotel.name}</span>
                  </Button>
                </div>
              </div>
            </article>
            <button
              type="button"
              onClick={() => choose(active + 1)}
              aria-label="Next stay"
              className="hidden size-12 shrink-0 place-items-center text-white/85 transition-colors duration-500 hover:text-aqua md:grid"
            >
              <Icon name="chevron-right" className="size-9" />
            </button>
          </div>

          {/* Every stay as a compact glass pill, the row centred and still. */}
          <div className="flex justify-center">
            <ul
              aria-label="Choose a stay"
              // Phones: one row that swipes; larger screens: a centred row that wraps if it must.
              className="scrollbar-none flex min-w-0 gap-2 overflow-x-auto sm:flex-wrap sm:justify-center sm:overflow-visible"
            >
              {hotels.map((item, index) => {
                const current = index === active;
                return (
                  <li key={item.slug} className="shrink-0">
                    <button
                      type="button"
                      aria-pressed={current}
                      onClick={() => choose(index)}
                      className={cn(
                        "flex items-center gap-2 rounded-full border py-1 pr-4 pl-1 text-body-sm whitespace-nowrap backdrop-blur-md transition-colors duration-500",
                        current
                          ? "border-white bg-white text-ink"
                          : "border-transparent bg-white/10 text-white/85 hover:bg-white/20 hover:text-white",
                      )}
                    >
                      <span className="relative size-8 shrink-0 overflow-hidden rounded-full">
                        <ResponsiveImage asset={item.image} sizes="32px" fill />
                      </span>
                      <span className="font-medium">{item.name}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>
      <p aria-live="polite" className="sr-only">
        Showing {hotel.name}, {active + 1} of {count}
      </p>
    </div>
  );
}
