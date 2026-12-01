"use client";

import { type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/media";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Button } from "@/components/ui/Button";

export type IndexShowcaseItem = {
  key: string;
  name: string;
  /** A short label shown as a badge in the photo's corner. */
  badge?: string;
  summary?: string;
  image: ImageAsset;
  /** The item's page; without one the photo shows no button. */
  href?: string;
  /** The page is on another site (opens in a new tab). */
  external?: boolean;
};

type IndexShowcaseProps = {
  items: IndexShowcaseItem[];
  /** The button label on the photo (items without a page show none). */
  ctaLabel?: string;
  /** Anything above the list in the left column (e.g. a segmented control). */
  above?: ReactNode;
  /** Which side the photo sits on from `lg`. */
  photoSide?: "left" | "right";
  className?: string;
};

/**
 * V2 index layout (the homepage neighborhoods pattern, shared): a list of names in large
 * condensed type divided by hairlines, beside one large photo of the chosen item with its badge,
 * story and CTA on it. Hovering, focusing or tapping a name cross-fades the photo. Ten or more
 * items still fit in one view, with no sideways scrolling. Phones show the photo above the list,
 * so a tapped name changes the photo in view.
 */
export function IndexShowcase({
  items,
  ctaLabel,
  above,
  photoSide = "right",
  className,
}: IndexShowcaseProps) {
  const [activeKey, setActiveKey] = useState(items[0]?.key);
  const [previousKey, setPreviousKey] = useState<string | null>(null);
  const active = items.find((item) => item.key === activeKey) ?? items[0];
  const previous = items.find((item) => item.key === previousKey);

  const choose = (key: string) => {
    if (key === active?.key) return;
    setPreviousKey(active?.key ?? null);
    setActiveKey(key);
  };

  if (!active) return null;
  const photoLeft = photoSide === "left";

  return (
    <div className={cn("grid gap-8 lg:grid-cols-12 lg:gap-10", className)}>
      <div className={cn("flex flex-col gap-6 lg:col-span-5", photoLeft && "lg:order-2")}>
        {above}
        <ul className="border-t border-line">
          {items.map((item) => {
            const current = item.key === active.key;
            return (
              <li key={item.key} className="border-b border-line">
                <button
                  type="button"
                  aria-pressed={current}
                  onClick={() => choose(item.key)}
                  onMouseEnter={() => choose(item.key)}
                  onFocus={() => choose(item.key)}
                  className="group/row flex w-full items-center justify-between gap-4 py-3 text-left sm:py-3.5"
                >
                  <span
                    className={cn(
                      "font-serif text-heading-5 leading-none transition-[color,translate] duration-500 ease-out-expo sm:text-heading-4",
                      current
                        ? "translate-x-2 text-ink"
                        : "text-ink/30 group-hover/row:text-ink/60",
                    )}
                  >
                    {item.name}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>

      {/* The chosen item: one large photo with its story on it. */}
      <div
        data-theme-surface="dark"
        className={cn(
          "relative isolate min-h-[24rem] overflow-hidden rounded-media bg-deep text-white max-lg:order-first sm:min-h-[28rem] lg:col-span-7 lg:min-h-[32rem]",
          photoLeft && "lg:order-1",
        )}
      >
        <div aria-hidden className="absolute inset-0 -z-20">
          {previous ? (
            <div key={previous.key} className="absolute inset-0">
              <ResponsiveImage
                asset={previous.image}
                sizes="(min-width: 1024px) 56vw, 100vw"
                fill
              />
            </div>
          ) : null}
          <div
            key={active.key}
            className="absolute inset-0 animate-[photo-fade_1.2s_var(--ease-in-out-quart)_both] motion-reduce:animate-none"
          >
            <ResponsiveImage asset={active.image} sizes="(min-width: 1024px) 56vw, 100vw" fill />
          </div>
        </div>
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(8_46_48/0.92)_0%,rgb(8_46_48/0.55)_35%,transparent_65%)]"
        />

        {active.badge ? (
          <span
            key={`badge-${active.key}`}
            className="absolute top-5 left-5 animate-rise rounded-full bg-deep/70 px-3 py-1.5 text-[0.6875rem] leading-none font-semibold tracking-[0.12em] uppercase backdrop-blur-md motion-reduce:animate-none sm:top-6 sm:left-6"
          >
            {active.badge}
          </span>
        ) : null}

        <div
          key={active.key}
          className="absolute inset-x-0 bottom-0 flex animate-rise flex-col gap-5 p-6 motion-reduce:animate-none sm:flex-row sm:items-end sm:justify-between sm:gap-8 sm:p-8"
        >
          <div className="flex max-w-md flex-col gap-2">
            <h3 className="text-heading-3 leading-[0.95]">{active.name}</h3>
            {active.summary ? <p className="text-body-sm text-white/85">{active.summary}</p> : null}
          </div>
          {active.href && ctaLabel ? (
            <Button
              href={active.href}
              external={active.external}
              variant="light"
              icon="arrow-up-right"
              className="shrink-0"
            >
              {ctaLabel}
              <span className="sr-only">: {active.name}</span>
            </Button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
