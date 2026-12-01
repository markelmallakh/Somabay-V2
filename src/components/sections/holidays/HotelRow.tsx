import Link from "next/link";
import type { Hotel } from "@/types/content";
import { amenityIcon } from "@/lib/amenity-icons";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { PriceFrom } from "@/components/ui/PriceFrom";
import { hotelPrice } from "@/lib/price";
import { StarChip } from "./StarChip";

type HotelRowProps = {
  hotel: Hotel;
  href: string;
  themeLabels: string[];
};

/**
 * One stay in the All Stays list, in the homepage spotlight card's language: a white card with a
 * large photo inset on the left, and on the right the name with its star rating, light badges
 * under it, the story, the hotel's facilities under a hairline, and the price with both actions.
 * The whole card opens the hotel page; the buttons sit above that link.
 */
export function HotelRow({ hotel, href, themeLabels }: HotelRowProps) {
  const cover = hotel.cover ?? hotel.gallery[0] ?? hotel.images[0];
  const badges = [hotel.tagline, ...themeLabels].filter(
    (badge, index, all) => all.indexOf(badge) === index,
  );
  const amenities = (hotel.amenities ?? []).slice(0, 4);

  return (
    <article className="group relative isolate grid gap-2 rounded-media bg-white p-2 transition-shadow duration-700 ease-out-expo hover:shadow-[0_30px_60px_-30px_rgb(8_46_48/0.35)] md:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      {/* The whole card opens the hotel page. */}
      <Link
        href={href}
        aria-label={`Explore ${hotel.name}`}
        className="absolute inset-0 z-0 rounded-media focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-turquoise"
      />

      {/* The photo, inset with a concentric corner; it eases in slowly on hover. */}
      <div className="pointer-events-none relative aspect-[4/3] overflow-hidden rounded-[1.25rem] md:aspect-auto md:min-h-[24rem]">
        <ResponsiveImage
          asset={cover}
          sizes="(min-width: 1024px) 42vw, (min-width: 768px) 45vw, 100vw"
          fill
          className="transition-transform duration-[1600ms] ease-out-expo group-focus-within:scale-[1.04] group-hover:scale-[1.04]"
        />
      </div>

      <div className="pointer-events-none flex min-w-0 flex-col gap-5 px-3 pt-3 pb-3 sm:px-5 md:px-6 md:py-6 lg:px-8">
        <div className="flex flex-col gap-3">
          {/* The name with its star rating beside it. */}
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="text-heading-3 leading-[0.95]">{hotel.name}</h3>
            {hotel.stars ? <StarChip count={hotel.stars} /> : null}
          </div>
          {/* Light badges under the name: the tagline and the themes. */}
          {badges.length ? (
            <ul className="flex flex-wrap gap-1.5">
              {badges.map((badge) => (
                <li key={badge}>
                  <span className="inline-flex items-center rounded-full bg-sand-100 px-2.5 py-1 text-[0.6875rem] leading-none font-semibold tracking-[0.1em] text-ink uppercase">
                    {badge}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
          <p className="line-clamp-3 max-w-xl text-body-md text-slate">{hotel.description}</p>
        </div>

        {amenities.length ? (
          <ul
            aria-label={`${hotel.name} amenities`}
            className="grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-line pt-5"
          >
            {amenities.map((amenity) => (
              <li key={amenity} className="flex min-w-0 items-center gap-2 text-body-sm">
                <Icon
                  name={amenityIcon(amenity)}
                  strokeWidth={1.5}
                  className="size-4.5 shrink-0 text-deep"
                />
                <span className="truncate">{amenity}</span>
              </li>
            ))}
          </ul>
        ) : null}

        <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
          <PriceFrom amount={hotelPrice(hotel)} />
          {/* Phones: the two actions share the row in equal halves. */}
          <div className="pointer-events-auto relative z-10 grid w-full grid-cols-2 gap-2 has-[>:only-child]:grid-cols-1 sm:flex sm:w-auto sm:flex-wrap sm:gap-3">
            {hotel.website ? (
              <Button
                href={hotel.website}
                external
                variant="primary"
                size="sm"
                icon={null}
                aria-label={`Book now at ${hotel.name}`}
              >
                Book now
              </Button>
            ) : null}
            <Button
              href={href}
              variant="turquoise"
              size="sm"
              icon="arrow-up-right"
              aria-label={`Explore ${hotel.name}`}
              tabIndex={-1}
            >
              {hotel.kind === "rental" ? "Explore rentals" : "Explore"}
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}
