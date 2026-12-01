import Link from "next/link";
import type { ReactNode } from "react";
import type { DirectoryItem } from "@/types/content";
import type { ImageAsset } from "@/types/media";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Icon } from "@/components/ui/Icon";

/**
 * Width of one tile in the centred venue rows (`VENUE_ROW`): two to a row on phones, three from
 * tablets up, so a short last row sits in the middle.
 */
export const VENUE_TILE_WIDTH =
  "w-[calc((100%-0.625rem)/2)] sm:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-2.5rem)/3)]";
/** The row the tiles wrap in, centred, with the gaps `VENUE_TILE_WIDTH` allows for. */
export const VENUE_ROW = "flex flex-wrap justify-center gap-2.5 sm:gap-4 lg:gap-5";

type PhotoTileProps = {
  image?: ImageAsset;
  /** Small capitals over the name (a category or a tagline). */
  kicker?: string;
  title: string;
  /** A glass tag in the top corner (e.g. a neighborhood's availability). */
  badge?: string;
  /** Shown in place of the photo when there is none (e.g. a person's initials). */
  placeholder?: ReactNode;
  sizes?: string;
  /** A link (`href`) or a button (`onClick`, e.g. to open a drawer). */
  href?: string;
  onClick?: () => void;
  label: string;
};

/**
 * The site's photo tile (the Marina shops, Dining, the neighborhoods), kept simple: a tall photo
 * with rounded corners, a line in small capitals and the name over a soft shade at its foot, an
 * optional glass tag in the corner. On hover the photo eases in and a white arrow slides in from
 * the other corner. It is a link or a button.
 */
export function PhotoTile({
  image,
  kicker,
  title,
  badge,
  placeholder,
  sizes = "(min-width: 640px) 31vw, 50vw",
  href,
  onClick,
  label,
}: PhotoTileProps) {
  const body = (
    <span className="relative block aspect-[4/5] w-full overflow-hidden rounded-md bg-sand-200 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-turquoise">
      {image ? (
        <ResponsiveImage
          asset={image}
          sizes={sizes}
          fill
          className="transition-transform duration-[1600ms] ease-out-expo group-hover:scale-[1.06]"
        />
      ) : (
        placeholder
      )}
      {badge ? (
        <span className="absolute top-3 left-3 rounded-full bg-black/35 px-2.5 py-1.5 text-[0.625rem] leading-none font-semibold tracking-[0.12em] text-white uppercase backdrop-blur-md sm:top-4 sm:left-4">
          {badge}
        </span>
      ) : null}
      {/* The arrow slides in from the corner on hover. */}
      <span
        aria-hidden
        className="absolute top-3 right-3 hidden size-10 translate-x-2 -translate-y-2 place-items-center rounded-full bg-white text-ink opacity-0 transition-[opacity,translate] duration-500 ease-out-expo group-hover:translate-0 group-hover:opacity-100 sm:grid"
      >
        <Icon name="arrow-up-right" className="size-4" />
      </span>
      {/* The line and the name over a soft shade at the photo's foot. */}
      <span
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(to_top,rgb(0_0_0/0.6),rgb(0_0_0/0.25)_50%,transparent)]"
      />
      <span className="absolute inset-x-0 bottom-0 flex flex-col gap-1.5 p-3 sm:p-5">
        {kicker ? (
          <span className="text-[0.625rem] leading-[1.25] font-semibold tracking-[0.14em] text-white/75 uppercase">
            {kicker}
          </span>
        ) : null}
        <span className="font-serif text-[1.125rem] leading-[0.95] text-white uppercase sm:text-[clamp(1.25rem,1rem+0.9vw,1.625rem)]">
          {title}
        </span>
      </span>
    </span>
  );
  const className = "group flex w-full text-left outline-none";
  return href ? (
    <Link href={href} aria-label={label} className={className}>
      {body}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} className={className}>
      {body}
    </button>
  );
}

/** A shop, restaurant or café as a photo tile; it opens the venue's detail drawer. */
export function VenueTile({ item, onOpen }: { item: DirectoryItem; onOpen: () => void }) {
  return (
    <PhotoTile
      image={item.images[0]}
      kicker={item.chip}
      title={item.title}
      onClick={onOpen}
      label={`${item.title}: details`}
    />
  );
}
