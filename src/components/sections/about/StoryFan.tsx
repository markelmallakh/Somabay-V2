"use client";

import type { ReactNode } from "react";
import type { ImageAsset } from "@/types/media";
import { useGsap } from "@/hooks/useGsap";
import { gsap, SplitText } from "@/lib/gsap";
import { cn } from "@/lib/utils";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";

type StoryFanProps = {
  title: string;
  /** Shown under the statement; the statement stays put until this reaches it. */
  children?: ReactNode;
  paragraph: string;
  /** The photos, left to right. */
  photos: ImageAsset[];
};

/**
 * About story: the "Somabay Story" headline, three photos that fan out from a small deck in the
 * middle to stand side by side as the row scrolls into view, then the statement set large and centred, its words rising out of each line
 * in a wave; it then holds in place while the figures under it rise to meet it.
 */
export function StoryFan({ title, paragraph, photos, children }: StoryFanProps) {
  const scope = useGsap<HTMLDivElement>(({ scope, reducedMotion }) => {
    if (reducedMotion) return;

    // The title sits right under the hero, so it rises in as the page opens rather than waiting
    // for a scroll (which left a blank band under the hero).
    gsap.from("[data-story-title]", {
      y: 40,
      opacity: 0,
      duration: 1.2,
      delay: 0.35,
      ease: "expo.out",
    });

    // The photos fan out: they start as one small deck in the middle, the side photos tucked
    // behind the centre one and tilted, then spread to their places, growing and straightening
    // as the row scrolls up into view (tied to the scroll, so it plays both ways).
    const [left, middle, right] = gsap.utils.toArray<HTMLElement>("[data-story-photo]", scope);
    if (left && middle && right) {
      const fan = gsap.timeline({
        defaults: { ease: "power3.out" },
        scrollTrigger: {
          trigger: "[data-story-photos]",
          start: "top 92%",
          end: "center 58%",
          scrub: 0.8,
        },
      });
      fan
        .fromTo(
          middle,
          { yPercent: 18, scale: 0.78, borderRadius: "2.75rem" },
          { yPercent: 0, scale: 1, borderRadius: "1rem" },
          0,
        )
        .fromTo(
          left,
          {
            xPercent: 92,
            yPercent: 24,
            rotate: -9,
            scale: 0.7,
            borderRadius: "2.75rem",
          },
          { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, borderRadius: "1rem" },
          0,
        )
        .fromTo(
          right,
          {
            xPercent: -92,
            yPercent: 24,
            rotate: 9,
            scale: 0.7,
            borderRadius: "2.75rem",
          },
          { xPercent: 0, yPercent: 0, rotate: 0, scale: 1, borderRadius: "1rem" },
          0,
        )
        // The side photos fade in over the first part of the move, so the deck reads as one card.
        .fromTo([left, right], { opacity: 0 }, { opacity: 1, duration: 0.2, ease: "none" }, 0.02);
    }

    // The statement: every word rises out of its line's mask, in a quick wave.
    const split = SplitText.create("[data-story-paragraph]", {
      type: "lines,words",
      mask: "lines",
      autoSplit: true,
      onSplit(self) {
        return gsap.from(self.words, {
          yPercent: 110,
          // Quick, and as soon as it enters the screen, so it is read well before it leaves.
          duration: 0.9,
          stagger: 0.015,
          ease: "expo.out",
          scrollTrigger: { trigger: "[data-story-paragraph]", start: "top 95%", once: true },
        });
      },
    });
    return () => split.revert();
  });

  return (
    <div ref={scope} className="flex flex-col items-center gap-8 text-center sm:gap-14 lg:gap-20">
      <h2 id="story-title" data-story-title className="font-serif text-heading-2 text-ink">
        {title}
      </h2>

      {/* The photos, standing side by side. */}
      <ul data-story-photos className="grid w-full grid-cols-3 gap-2 md:gap-4">
        {photos.map((photo, index) => (
          <li
            key={photo.src}
            data-story-photo
            className={cn(
              "relative aspect-[3/4] overflow-hidden rounded-md bg-turquoise-10 will-change-transform",
              // The centre photo sits on top while the side ones are tucked behind it.
              index === 1 && "z-10",
            )}
          >
            <ResponsiveImage
              asset={photo}
              sizes="(min-width: 1512px) 464px, 33vw"
              quality={85}
              fill
            />
          </li>
        ))}
      </ul>

      {/* The statement holds in place (sticky) while the figures below rise up to meet it, then
          both leave together. */}
      <div className="w-full">
        {/* The sticky area ends exactly where the figures begin, so they meet without overlap. */}
        <div>
          <p
            data-story-paragraph
            className="mx-auto max-w-[58rem] py-8 text-[clamp(1.375rem,1.05rem+1.25vw,2.25rem)] leading-[1.35] text-ink sm:py-12 md:py-16 lg:sticky lg:top-[calc(var(--header-height)+14vh)] lg:py-0"
          >
            {paragraph}
          </p>
          {/* Room for the statement to hold (sticky can't travel into padding). */}
          <div aria-hidden className="hidden h-[40vh] lg:block" />
        </div>
        {children ? <div className="text-left lg:mt-16">{children}</div> : null}
      </div>
    </div>
  );
}
