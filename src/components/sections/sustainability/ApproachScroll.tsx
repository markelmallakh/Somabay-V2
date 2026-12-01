"use client";

import { useState } from "react";
import type { ImageAsset } from "@/types/media";
import { cn } from "@/lib/utils";
import { useGsap } from "@/hooks/useGsap";
import { gsap, ScrollTrigger, SplitText } from "@/lib/gsap";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Eyebrow } from "@/components/ui/Eyebrow";

type Pillar = {
  title: string;
  description: string;
  image: ImageAsset;
  /** A second photo, shown smaller in the opposite side column (desktop). */
  secondImage?: ImageAsset;
};

type ApproachScrollProps = {
  /** The small label over the statement (also the section's heading for screen readers). */
  title: string;
  intro: string;
  pillars: Pillar[];
  /** The section's id, for in-page links. */
  id?: string;
  /** The heading's id; defaults to "approach-title". */
  headingId?: string;
  /** A fuller heading for screen readers, when the label alone is too short. */
  heading?: string;
  /** The section's background (defaults to the pale turquoise). */
  className?: string;
  /** The shape of the smaller second photos: 4:5 `portrait` (default) or 1:1 `square`. */
  secondShape?: "portrait" | "square";
};

/**
 * "Our Approach" told as one scroll.
 *
 * First the title and its paragraph, centred, the words rising out of their lines; on large
 * screens they hold in place (sticky) until the pillars arrive beneath them, like the statement
 * on the About page.
 *
 * Then the pillars on a ruled three-column grid: the centre column holds the current pillar
 * (number, title, line) while a photo card for each pillar passes by in the side columns,
 * alternating right, left, right. As a card reaches the middle of the screen the centre text
 * changes to its pillar, rising in softly.
 *
 * Phones get the same story as a deck: each pillar is a tall photo card with its number, title
 * and line, and the cards stick under the header as the page scrolls, each new one sliding up
 * over the last, which eases back a little. Tablets keep a swipe row.
 */
export function ApproachScroll({
  title,
  intro,
  pillars,
  id,
  headingId = "approach-title",
  heading,
  className = "bg-turquoise-5",
  secondShape = "portrait",
}: ApproachScrollProps) {
  const [active, setActive] = useState(0);

  const ref = useGsap<HTMLElement>(
    ({ scope, reducedMotion }) => {
      const cleanups: (() => void)[] = [];
      if (!reducedMotion) {
        const statement = scope.querySelector<HTMLElement>("[data-approach-intro]");
        if (statement) {
          const split = SplitText.create(statement, {
            type: "lines,words",
            mask: "lines",
            autoSplit: true,
            onSplit(self) {
              return gsap.from(self.words, {
                yPercent: 110,
                // Quick, and as soon as it enters, so it is read before it moves on.
                duration: 0.9,
                stagger: 0.015,
                ease: "expo.out",
                scrollTrigger: { trigger: statement, start: "top 95%", once: true },
              });
            },
          });
          cleanups.push(() => split.revert());
        }
      }

      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px)", () => {
        const cards = gsap.utils.toArray<HTMLElement>("[data-approach-card]", scope);
        const triggers = cards.map((card, index) =>
          ScrollTrigger.create({
            trigger: card,
            start: "top 60%",
            end: "bottom 40%",
            onToggle: (self) => {
              if (self.isActive) setActive(index);
            },
          }),
        );
        if (!reducedMotion) {
          // A strong parallax: each photo panel travels faster than the page as it passes, and
          // the picture inside drifts the other way.
          cards.forEach((card) => {
            const row = card.parentElement;
            const scrub = { trigger: row, start: "top bottom", end: "bottom top", scrub: true };
            gsap.fromTo(
              card,
              { yPercent: 28 },
              { yPercent: -28, ease: "none", scrollTrigger: scrub },
            );
            // Entrance: the panel grows from a smaller, rounder frame to full size as it rises
            // to the middle of the screen.
            gsap.fromTo(
              card,
              { scale: 0.72, borderRadius: "2.5rem" },
              {
                scale: 1,
                borderRadius: "1.75rem",
                ease: "power2.out",
                scrollTrigger: {
                  trigger: row,
                  start: "top bottom",
                  end: "center 55%",
                  scrub: true,
                },
              },
            );
            const media = card.querySelector("[data-approach-media]");
            if (media) {
              gsap.fromTo(
                media,
                { yPercent: -16 },
                { yPercent: 16, ease: "none", scrollTrigger: { ...scrub } },
              );
            }
          });
        }
        if (!reducedMotion) {
          // The smaller second photos drift at their own, gentler pace.
          gsap.utils.toArray<HTMLElement>("[data-approach-second]", scope).forEach((card) => {
            gsap.fromTo(
              card,
              { yPercent: 40 },
              {
                yPercent: -40,
                ease: "none",
                scrollTrigger: {
                  trigger: card.parentElement,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: true,
                },
              },
            );
          });
        }
        return () => triggers.forEach((trigger) => trigger.kill());
      });
      // Phones: once the next card starts to cover a card, that card eases back into the deck.
      mm.add("(max-width: 639px)", () => {
        if (reducedMotion) return;
        const items = gsap.utils.toArray<HTMLElement>("[data-approach-stack]", scope);
        const stickyTop = (element: HTMLElement) => parseFloat(getComputedStyle(element).top) || 0;
        items.forEach((item, index) => {
          const card = item.firstElementChild as HTMLElement | null;
          const next = items[index + 1];
          if (!card || !next) return;
          gsap.fromTo(
            card,
            { scale: 1 },
            {
              scale: 0.94,
              ease: "none",
              scrollTrigger: {
                trigger: next,
                start: () => `top ${stickyTop(item) + card.offsetHeight}px`,
                end: () => `top ${stickyTop(next)}px`,
                scrub: true,
                invalidateOnRefresh: true,
              },
            },
          );
        });
      });
      cleanups.push(() => mm.revert());
      return () => cleanups.forEach((cleanup) => cleanup());
    },
    [pillars.length],
  );

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={headingId}
      data-no-motion=""
      className={cn("relative scroll-mt-(--header-height) text-ink", className)}
    >
      {/* The title and paragraph, centred; sticky until the pillars arrive. */}
      <div className="mx-auto max-w-site px-gutter pt-section text-center">
        <div className="lg:sticky lg:top-[calc(var(--header-height)+14vh)]">
          <Eyebrow className="mx-auto">{title}</Eyebrow>
          <h2 id={headingId} className="sr-only">
            {heading ?? title}
          </h2>
          <p
            data-approach-intro
            className="mx-auto mt-3 max-w-[58rem] text-[clamp(1.375rem,1.05rem+1.25vw,2.25rem)] leading-[1.35] text-pretty sm:mt-6"
          >
            {intro}
          </p>
        </div>
        <div aria-hidden className="hidden h-[42vh] lg:block" />
      </div>

      {/* Phones: the pillars as a deck of photo cards. Each card sticks a step lower than the one
          before, so a strip of every earlier card stays in view above the newest. */}
      <div className="px-gutter pt-8 pb-section sm:hidden">
        <ol aria-label={title} className="flex flex-col gap-5 [--stack-step:0.625rem]">
          {pillars.map((pillar, index) => (
            <li
              key={pillar.title}
              data-approach-stack
              className="sticky"
              style={{ top: `calc(var(--header-bar) + 0.75rem + ${index} * var(--stack-step))` }}
            >
              <article
                className="relative isolate flex origin-top flex-col justify-end overflow-hidden rounded-media bg-deep text-center text-white shadow-[0_-18px_40px_-24px_rgb(0_0_0/0.45)] will-change-transform"
                // Short enough that even the last card, sitting lowest, fits on the screen.
                style={{
                  height: `min(30rem, calc(100svh - var(--header-bar) - 2.5rem - ${pillars.length - 1} * var(--stack-step)))`,
                }}
              >
                <ResponsiveImage asset={pillar.image} sizes="100vw" fill className="-z-10" />
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.82)_0%,rgb(0_0_0/0.45)_32%,transparent_62%)]"
                />
                <div className="flex flex-col items-center gap-2 px-5 pb-6">
                  <p className="font-serif text-body-sm leading-none tabular-nums">
                    {String(index + 1).padStart(2, "0")}
                    <span className="text-white/50">
                      {" "}
                      / {String(pillars.length).padStart(2, "0")}
                    </span>
                  </p>
                  <h3 className="font-serif text-heading-3 text-balance">{pillar.title}</h3>
                  <p className="max-w-[19rem] text-body-sm text-white/85">{pillar.description}</p>
                </div>
              </article>
            </li>
          ))}
        </ol>
      </div>

      {/* Tablets: the pillars as a swipe row, the card in view centred with its neighbours peeking
          in at both sides. */}
      <div className="hidden px-gutter pt-8 pb-section sm:block lg:hidden">
        <ol aria-label={title} className="swipe-row md:[&>li]:w-[46vw]">
          {pillars.map((pillar) => (
            <li key={pillar.title} className="flex flex-col gap-3">
              <div className="relative aspect-[4/3] overflow-hidden rounded-md">
                <ResponsiveImage asset={pillar.image} sizes="(min-width: 768px) 46vw, 84vw" fill />
              </div>
              <h3 className="mt-1 font-serif text-heading-4">{pillar.title}</h3>
              <p className="text-body-md text-slate">{pillar.description}</p>
            </li>
          ))}
        </ol>
      </div>

      {/* Desktop: ruled grid, the pillar held in the centre, photo cards passing at the sides. */}
      <div className="relative mx-auto hidden max-w-site lg:block">
        <div className="relative grid grid-cols-[1.75fr_minmax(0,1.3fr)_1.75fr]">
          {/* The centre text: one pillar at a time. */}
          <div
            className="col-start-2"
            // Spans every card's row, so the text stays pinned for the whole run.
            style={{ gridRow: `1 / span ${pillars.length}` }}
          >
            <div className="sticky top-0 flex h-svh items-center justify-center px-12 text-center">
              <ol className="relative h-[16rem] w-full">
                {pillars.map((pillar, index) => (
                  <li
                    key={pillar.title}
                    aria-current={index === active ? "true" : undefined}
                    className={cn(
                      "absolute inset-0 flex flex-col items-center justify-center gap-5 transition-[opacity,translate,filter] duration-700 ease-out-expo",
                      index === active
                        ? "blur-0 translate-y-0 opacity-100"
                        : index < active
                          ? "pointer-events-none -translate-y-6 opacity-0 blur-sm"
                          : "pointer-events-none translate-y-6 opacity-0 blur-sm",
                    )}
                  >
                    <h3 className="max-w-[16ch] font-serif text-[clamp(2.25rem,1.5rem+2.4vw,4rem)] leading-[1.06] text-balance">
                      {pillar.title}
                    </h3>
                    <p className="max-w-md text-body-md text-slate">{pillar.description}</p>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* The photo cards: one per pillar, alternating right and left; a pillar's second photo
              sits smaller in the opposite column of the same row. */}
          {pillars.map((pillar, index) =>
            pillar.secondImage ? (
              <div
                key={`${pillar.title}-second`}
                aria-hidden
                className={cn(
                  "flex h-svh items-center px-gutter",
                  index % 2 === 0 ? "col-start-1 justify-end" : "col-start-3",
                  index === 0 && "mt-[10svh]",
                  index === pillars.length - 1 && "mb-[10svh]",
                )}
                style={{ gridRowStart: index + 1 }}
              >
                <div
                  data-approach-second
                  className={cn(
                    "relative w-[72%] overflow-hidden rounded-media will-change-transform",
                    secondShape === "square" ? "aspect-square" : "aspect-[4/5]",
                  )}
                >
                  <ResponsiveImage asset={pillar.secondImage} sizes="28vw" quality={85} fill />
                </div>
              </div>
            ) : null,
          )}
          {pillars.map((pillar, index) => (
            <div
              key={pillar.title}
              aria-hidden
              className={cn(
                "flex h-svh items-center px-gutter",
                index % 2 === 0 ? "col-start-3" : "col-start-1",
                index === 0 && "mt-[10svh]",
                index === pillars.length - 1 && "mb-[10svh]",
              )}
              style={{ gridRowStart: index + 1 }}
            >
              {/* A tall photo panel, as high as the screen allows below the header. */}
              <div
                data-approach-card
                className="relative h-[calc(100svh-var(--header-height)-4rem)] w-full overflow-hidden rounded-media will-change-transform"
              >
                <div data-approach-media className="absolute inset-x-0 -top-[18%] h-[136%]">
                  <ResponsiveImage asset={pillar.image} sizes="38vw" quality={85} fill />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
