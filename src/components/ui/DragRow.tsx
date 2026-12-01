"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { useDragScroll } from "@/hooks/useDragScroll";
import { cn } from "@/lib/utils";
import { Container } from "@/components/layout/Container";
import { CarouselArrows } from "./CarouselArrows";

/**
 * Horizontally scrolling, mouse-draggable list kept inside the page padding. Under it, the
 * homepage carousel's turquoise progress rail (the lit segment is the part of the row on screen)
 * and previous / next arrows that loop: past the last card they glide back to the first, and back
 * from the first to the end.
 */
export function DragRow({
  children,
  label,
  className,
  tone = "light",
  phoneCards = "full",
  bleed = false,
}: {
  children: ReactNode;
  label: string;
  className?: string;
  tone?: "light" | "dark";
  /** Phones: `full` centres one card with both neighbours peeking; `half` fits about one and a half. */
  phoneCards?: "full" | "half";
  /**
   * Tablets and up: the row runs out to the screen's edges instead of stopping at the page
   * padding; the first card still lines up with the headings and the last ends on the column.
   */
  bleed?: boolean;
}) {
  const ref = useRef<HTMLUListElement>(null);
  const rail = useRef<HTMLSpanElement>(null);
  useDragScroll(ref);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    // The lit segment follows the row frame by frame, written straight to the element (no
    // re-render, no easing), so it never trails behind a drag or a glide.
    const paint = () => {
      frame = 0;
      const total = element.scrollWidth || 1;
      const size = element.clientWidth / total;
      setOverflows(size < 0.999);
      const segment = rail.current;
      if (segment) {
        segment.style.left = `${(element.scrollLeft / total) * 100}%`;
        segment.style.width = `${size * 100}%`;
      }
    };
    const update = () => {
      if (!frame) frame = requestAnimationFrame(paint);
    };
    paint();
    element.addEventListener("scroll", update, { passive: true });
    const observer = new ResizeObserver(update);
    observer.observe(element);
    return () => {
      cancelAnimationFrame(frame);
      element.removeEventListener("scroll", update);
      observer.disconnect();
    };
  }, []);

  // The rail mounts only once the row overflows; paint it as soon as it does.
  useEffect(() => {
    if (overflows) ref.current?.dispatchEvent(new Event("scroll"));
  }, [overflows]);

  const page = (direction: 1 | -1) => {
    const element = ref.current;
    if (!element) return;
    const max = element.scrollWidth - element.clientWidth;
    const atEnd = element.scrollLeft >= max - 4;
    const atStart = element.scrollLeft <= 4;
    if (direction === 1 && atEnd) element.scrollTo({ left: 0, behavior: "smooth" });
    else if (direction === -1 && atStart) element.scrollTo({ left: max, behavior: "smooth" });
    else element.scrollBy({ left: direction * element.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <div>
      {/* The row sits inside the page padding, so the cards line up with the headings (or, with
          `bleed`, runs to the screen's edges with its ends padded to the same line). */}
      <div className={bleed ? "max-md:px-gutter" : "mx-auto max-w-site px-gutter"}>
        <ul
          ref={ref}
          aria-label={label}
          className={cn(
            // Phones: centred cards with both neighbours peeking (see `swipe-row`).
            // Snapping is off while the mouse drags, so the row follows the pointer without
            // being pulled back to a card; it settles on the nearest card on release.
            "scrollbar-none flex cursor-grab snap-x gap-4 overflow-x-auto data-[dragging=true]:cursor-grabbing data-[dragging=true]:snap-none",
            phoneCards === "half" ? "max-md:swipe-row-half" : "max-md:swipe-row",
            bleed && "md:scroll-ps-site md:ps-site md:pe-site",
            className,
          )}
        >
          {children}
        </ul>
      </div>
      {overflows ? (
        // Phones: no progress rail or arrows; the peeking cards show it scrolls.
        <Container className="mt-8 hidden items-center gap-8 md:flex">
          <div
            aria-hidden
            className={cn("relative h-0.5 flex-1", tone === "dark" ? "bg-white/20" : "bg-line")}
          >
            <span
              ref={rail}
              // On dark sections the lit part is turquoise; dark turquoise would vanish there.
              className={cn("absolute inset-y-0", tone === "dark" ? "bg-aqua" : "bg-deep")}
            />
          </div>
          <CarouselArrows
            canBack
            canForward
            onPage={page}
            label={label.toLowerCase()}
            tone={tone}
          />
        </Container>
      ) : null}
    </div>
  );
}
