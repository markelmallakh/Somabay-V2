"use client";

import { useState } from "react";
import type { HotelRoom } from "@/types/content";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";
import { PriceFrom } from "@/components/ui/PriceFrom";
import { PRICE_PLACEHOLDER } from "@/lib/price";
import { type FilterState, matchesFilters } from "@/components/ui/FilterPanel";
import { FilterBar } from "@/components/ui/FilterBar";
import { Icon, type IconName } from "@/components/ui/Icon";
import { AmenityIcon } from "@/components/ui/AmenityIcon";

const viewLabel: Record<HotelRoom["view"], string> = {
  sea: "Sea View",
  pool: "Pool View",
  garden: "Garden View",
  golf: "Golf View",
  marina: "Marina View",
};

const typeLabel: Record<HotelRoom["type"], string> = {
  room: "Room",
  suite: "Suite",
  apartment: "Apartment",
  townhouse: "Townhouse",
  cabana: "Cabana",
};

const viewOptions = [
  { value: "marina", label: "Marina view" },
  { value: "sea", label: "Sea view" },
  { value: "pool", label: "Pool view" },
  { value: "garden", label: "Garden view" },
  { value: "golf", label: "Golf view" },
];

/** Filters offer only the types and views this hotel (or rental) actually has. */
const filterGroups = (rooms: HotelRoom[]) => [
  {
    id: "type",
    label: "Type",
    options: (Object.keys(typeLabel) as HotelRoom["type"][])
      .filter((type) => rooms.some((room) => room.type === type))
      .map((type) => ({ value: type, label: typeLabel[type] })),
  },
  {
    id: "view",
    label: "View",
    options: viewOptions.filter((option) => rooms.some((room) => room.view === option.value)),
  },
];

/** Rentals: "1 Bedroom" / "Studio", and the floor area. */
const bedroomsLabel = (bedrooms: number) =>
  bedrooms === 0 ? "Studio" : `${bedrooms} ${bedrooms === 1 ? "Bedroom" : "Bedrooms"}`;

/** Guest label and icon: one guest is Single, two are 2 Persons, three or more are Family. */
const occupancy = (guests: number): { label: string; icon: IconName } =>
  guests <= 1
    ? { label: "Single", icon: "user" }
    : guests === 2
      ? { label: "2 Persons", icon: "users" }
      : { label: "Family", icon: "family" };

export function RoomsFinder({
  rooms,
  bookingHref,
  rental = false,
}: {
  rooms: HotelRoom[];
  bookingHref?: string;
  /** Home rentals: guest count as "Up to N guests", with bedrooms and floor area. */
  rental?: boolean;
}) {
  const [filters, setFilters] = useState<FilterState>({});
  const groups = filterGroups(rooms);
  const visible = rooms.filter((room) =>
    matchesFilters({ type: [room.type], view: [room.view] }, filters),
  );

  return (
    <div className="flex flex-col gap-5 sm:gap-6">
      {/* The filters in one row (phones: none, the rooms swipe and the booking bar holds the foot);
          the rooms take the full width under them. */}
      <FilterBar groups={groups} value={filters} onChange={setFilters} className="hidden md:flex" />
      {/* Phones: room cards in a swipe row, about one and a half to a screen; larger screens: two
          wide cards to a row. Each card opens with its photo edge to edge, the guests on it in a
          glass badge, then the name, the room's view and amenities in an even (borderless) table,
          and the price beside Book now at the foot. */}
      <ul
        className="flex max-sm:swipe-row-half sm:grid sm:grid-cols-2 sm:gap-4 md:gap-5"
        aria-live="polite"
      >
        {visible.map((room) => (
          <li key={room.name} className="max-sm:w-[78vw] max-sm:shrink-0 max-sm:snap-start">
            <article className="group flex h-full flex-col overflow-hidden rounded-media bg-white">
              <div className="relative aspect-[4/3] overflow-hidden sm:aspect-[16/10]">
                <ResponsiveImage
                  asset={room.image}
                  sizes="(min-width: 640px) 48vw, 78vw"
                  fill
                  className="transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.05]"
                />
                <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1.5 text-[0.6875rem] leading-none font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md sm:top-5 sm:left-5">
                  <Icon name={occupancy(room.guests).icon} className="size-3.5" />
                  {rental ? `Up to ${room.guests} guests` : occupancy(room.guests).label}
                </span>
              </div>
              <div className="flex flex-1 flex-col gap-4 p-4 sm:gap-6 sm:p-7">
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-serif text-heading-6 leading-tight sm:text-heading-4">
                    {room.name}
                  </h3>
                  {rental && (room.bedrooms !== undefined || room.size) ? (
                    <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-body-xs text-slate sm:text-body-sm">
                      {room.bedrooms !== undefined ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="bed-min" strokeWidth={1.5} className="size-4 text-ink" />
                          {bedroomsLabel(room.bedrooms)}
                        </span>
                      ) : null}
                      {room.size ? (
                        <span className="inline-flex items-center gap-1.5">
                          <Icon name="area-min" strokeWidth={1.5} className="size-4 text-ink" />
                          {room.size} m²
                        </span>
                      ) : null}
                    </p>
                  ) : null}
                </div>
                {/* The view first, then what's in the room, in equal columns (phones: the first
                    four). */}
                <ul className="grid grid-cols-2 gap-x-4 gap-y-3 sm:gap-x-6 sm:gap-y-4 lg:grid-cols-3">
                  {[viewLabel[room.view], ...room.amenities].map((amenity, index) => (
                    <li
                      key={amenity}
                      className={cn(
                        "flex min-w-0 items-center gap-2 text-body-xs leading-tight text-ink sm:gap-2.5 sm:text-body-sm",
                        index > 3 && "max-sm:hidden",
                      )}
                    >
                      <AmenityIcon amenity={amenity} tone="duo" className="size-5 sm:size-6" />
                      {amenity}
                    </li>
                  ))}
                </ul>
                {bookingHref ? (
                  // Phones: the cards are narrow (one and a half to a screen), so the price sits
                  // on one line over a full-width button instead of squeezing beside it.
                  <div className="mt-auto flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-end sm:justify-between sm:pt-6">
                    <PriceFrom
                      amount={room.priceFrom ?? PRICE_PLACEHOLDER}
                      size="line"
                      className="sm:hidden"
                    />
                    <PriceFrom
                      amount={room.priceFrom ?? PRICE_PLACEHOLDER}
                      size="stacked"
                      className="hidden sm:flex"
                    />
                    <Button
                      href={bookingHref}
                      external
                      variant="turquoise"
                      size="sm"
                      icon="arrow-up-right"
                      aria-label={`Book the ${room.name}`}
                      className="max-sm:w-full sm:self-auto"
                    >
                      Book now
                    </Button>
                  </div>
                ) : null}
              </div>
            </article>
          </li>
        ))}
        {visible.length === 0 ? (
          <li className="w-full shrink-0 rounded-media bg-white p-6 text-center text-slate sm:p-10">
            {rental ? "No homes match these filters." : "No rooms match these filters."}
          </li>
        ) : null}
      </ul>
    </div>
  );
}
