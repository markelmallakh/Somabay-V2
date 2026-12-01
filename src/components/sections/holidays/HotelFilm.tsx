"use client";

import { useRef } from "react";
import type { VideoAsset } from "@/types/media";
import { cn } from "@/lib/utils";
import { useIsomorphicLayoutEffect } from "@/hooks/useIsomorphicLayoutEffect";
import { prefersReducedMotion } from "@/hooks/useReducedMotion";
import { Video } from "@/components/media/Video";

/** The film's first height, as before: a band inside the page column (CSS, and px for a screen). */
const BAND = "min(40rem, 62svh)";
const band = (screen: number) => Math.min(640, screen * 0.62);
const RADIUS = 28;

/**
 * The hotel's film, playing on its own. It first shows as before, a rounded band inside the page
 * column (peeking in under the facilities while they slide across); as it scrolls up the screen
 * it opens out, taller and edge to edge, until it fills the screen with square corners. The
 * opening is a clip on a screen-tall frame, so nothing below it moves.
 */
export function HotelFilm({ film, className }: { film: VideoAsset; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const probe = useRef<HTMLDivElement>(null);

  useIsomorphicLayoutEffect(() => {
    const element = frame.current;
    if (!element) return;
    if (prefersReducedMotion()) {
      element.style.clipPath = "";
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const height = window.innerHeight;
      const top = element.getBoundingClientRect().top;
      // 0 while the frame's top is low on the screen, 1 once it reaches the top: by then the
      // film fills the screen edge to edge.
      const progress = Math.min(1, Math.max(0, (height * 0.8 - top) / (height * 0.8)));
      const eased = progress * progress * (3 - 2 * progress);
      const rest = 1 - eased;
      // The page column's left edge, measured from an invisible column-wide probe.
      const gutter = probe.current?.getBoundingClientRect().left ?? 0;
      const side = gutter * rest;
      const foot = (element.offsetHeight - band(height)) * rest;
      const radius = RADIUS * rest;
      element.style.clipPath = `inset(0px ${side.toFixed(1)}px ${foot.toFixed(1)}px round ${radius.toFixed(1)}px)`;
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <div
      ref={frame}
      className={cn(
        "relative h-svh overflow-hidden bg-deep [--film-gutter:max(var(--spacing-gutter),calc((100vw-var(--container-site))/2+var(--spacing-gutter)))]",
        className,
      )}
      // Server render: the band inside the page column (the effect then takes over).
      style={{
        clipPath: `inset(0px var(--film-gutter) calc(100% - ${BAND}) round ${RADIUS}px)`,
      }}
    >
      <div
        ref={probe}
        aria-hidden
        className="pointer-events-none invisible absolute inset-x-0 top-0 mx-auto h-0"
        style={{
          width: "calc(100% - 2 * var(--spacing-gutter))",
          maxWidth: "calc(var(--container-site) - 2 * var(--spacing-gutter))",
        }}
      />
      <Video
        asset={film}
        playback="in-view"
        showToggle
        toggleClassName="right-(--film-gutter) bottom-5 size-12 sm:bottom-6 sm:size-14 [&_svg]:size-5"
        className="size-full"
      />
    </div>
  );
}
