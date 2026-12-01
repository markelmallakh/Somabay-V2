"use client";

import { useState } from "react";
import type { Venue } from "@/content/dining";
import { cn } from "@/lib/utils";
import { filterChipClass } from "@/components/ui/filterChip";
import { m } from "framer-motion";
import { easeOutExpo } from "@/components/animations/easing";
import { DetailDrawer } from "@/components/directory/DetailDrawer";
import { VENUE_ROW, VENUE_TILE_WIDTH, VenueTile } from "@/components/directory/VenueTile";
import { Icon } from "@/components/ui/Icon";

type DiningFinderProps = {
  venues: Venue[];
  categories: readonly { value: string; label: string }[];
};

/**
 * Venue directory: rounded category toggles (each with its accent dot) and a pill search, over a
 * grid of rounded white cards. A card opens the shared detail drawer.
 */
export function DiningFinder({ venues, categories }: DiningFinderProps) {
  const [selected, setSelected] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<number | null>(null);

  const needle = query.trim().toLowerCase();
  const filterKey = `${selected.join(",")}|${needle}`;
  const visible = venues.filter(
    (venue) =>
      (selected.length === 0 || selected.includes(venue.category)) &&
      (!needle ||
        `${venue.title} ${venue.chip ?? ""} ${venue.location ?? ""}`
          .toLowerCase()
          .includes(needle)),
  );

  const toggle = (value: string) =>
    setSelected((current) =>
      current.includes(value) ? current.filter((item) => item !== value) : [...current, value],
    );
  const countFor = (value?: string) =>
    value ? venues.filter((venue) => venue.category === value).length : venues.length;

  return (
    <>
      <div className="flex flex-col gap-4 sm:gap-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Phones: the categories run in one swipeable line instead of wrapping into a block. */}
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap justify-center gap-1.5 sm:justify-start sm:gap-2 [&>button]:whitespace-nowrap"
        >
          <button
            type="button"
            aria-pressed={selected.length === 0}
            onClick={() => setSelected([])}
            className={filterChipClass(selected.length === 0)}
          >
            All
            <span className="ml-1.5 tabular-nums opacity-60">{countFor()}</span>
          </button>
          {categories.map((category) => {
            const active = selected.includes(category.value);
            return (
              <button
                key={category.value}
                type="button"
                aria-pressed={active}
                onClick={() => toggle(category.value)}
                className={filterChipClass(active)}
              >
                <span
                  aria-hidden
                  className={cn(
                    "grid overflow-hidden transition-[width,margin,opacity] duration-500 ease-out-expo",
                    active ? "mr-1.5 w-3.5 opacity-100" : "w-0 opacity-0",
                  )}
                >
                  <Icon name="check" className="size-3.5" />
                </span>
                {category.label}
                <span className="ml-1.5 tabular-nums opacity-60">{countFor(category.value)}</span>
              </button>
            );
          })}
        </div>
        {/* The search as a white pill matching the filters: a turquoise ring when it has focus,
            and a round clear button once something is typed. */}
        <label className="relative flex h-10 items-center gap-2.5 rounded-full border border-line bg-white pr-1.5 pl-4 transition-[border-color,box-shadow] duration-500 ease-out-expo focus-within:border-aqua focus-within:shadow-[0_0_0_4px_rgb(0_178_186/0.14)] hover:border-ink/30 lg:w-80">
          <Icon name="search" className="size-4 text-slate" />
          <span className="sr-only">Search restaurants</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name or cuisine"
            className="h-full w-full min-w-0 bg-transparent text-[0.8125rem] text-ink outline-none placeholder:text-slate/70 [&::-webkit-search-cancel-button]:hidden"
          />
          <button
            type="button"
            onClick={() => setQuery("")}
            aria-label="Clear search"
            tabIndex={query ? undefined : -1}
            aria-hidden={query ? undefined : true}
            className={cn(
              "grid size-7 shrink-0 place-items-center rounded-full bg-sand-100 text-ink transition-[opacity,scale,background-color] duration-300 ease-out-expo hover:bg-sand-200",
              query ? "scale-100 opacity-100" : "pointer-events-none scale-75 opacity-0",
            )}
          >
            <Icon name="close" className="size-3.5" />
          </button>
        </label>
      </div>
      {/* The Marina's venue tiles: two to a row on phones, three from tablets up, with
          a short last row centred. */}
      <ul className={cn("mt-6 sm:mt-8", VENUE_ROW)}>
        {visible.map((venue, index) => (
          // Every card rises in whenever the results change, so a filter or search never shows
          // an empty grid waiting for a scroll.
          <m.li
            key={`${filterKey}-${venue.id}`}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: easeOutExpo, delay: Math.min(index, 6) * 0.06 }}
            className={cn("flex", VENUE_TILE_WIDTH)}
          >
            <VenueTile item={venue} onOpen={() => setOpen(venues.indexOf(venue))} />
          </m.li>
        ))}
      </ul>
      {visible.length === 0 ? (
        <p className="mt-6 rounded-md bg-white p-6 text-center text-slate sm:mt-10 sm:p-10">
          No venues match your search.
        </p>
      ) : null}
      <DetailDrawer
        items={venues}
        index={open}
        onClose={() => setOpen(null)}
        onNavigate={setOpen}
      />
    </>
  );
}
