import { Button } from "@/components/ui/Button";
import { PriceFrom } from "@/components/ui/PriceFrom";
import { StarChip } from "./StarChip";

type BookingCardProps = {
  id: string;
  name: string;
  stars?: number;
  labels: string[];
  price: string;
  href?: string;
};

/**
 * The hotel page's booking card: the name with its stars, the labels, the price and Book now.
 * Desktop: it floats over the foot of the opening slider (running past the bottom of the first
 * screen) and stays sticky on the left until the overview and amenities end. Phones and
 * tablets: one compact row, the price beside Book now.
 */
export function BookingCard({ id, name, stars, labels, price, href }: BookingCardProps) {
  return (
    <div
      id={id}
      className="flex items-center justify-between gap-4 rounded-media bg-sand-100 p-4 lg:sticky lg:top-[calc(var(--header-height)+2rem)] lg:flex-col lg:items-stretch lg:gap-6 lg:p-8 lg:shadow-[0_8px_24px_-16px_rgb(0_0_0/0.14)]"
    >
      <div className="hidden flex-col gap-4 border-b border-ink/10 pb-6 lg:flex">
        {/* The stars beside the name's first line, however it wraps. */}
        <div className="flex items-start justify-between gap-4">
          <p className="font-serif text-heading-3 leading-[0.92]">{name}</p>
          {stars ? <StarChip count={stars} className="mt-1" /> : null}
        </div>
        <ul className="flex flex-wrap gap-1.5">
          {labels.map((label) => (
            <li key={label}>
              <span className="inline-flex items-center rounded-full bg-white px-2.5 py-1 text-[0.6875rem] leading-none font-semibold tracking-[0.1em] text-ink uppercase">
                {label}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <PriceFrom amount={price} size="compact" className="lg:hidden" />
      <PriceFrom amount={price} size="stacked" className="hidden lg:flex" />
      {href ? (
        <Button
          href={href}
          external
          variant="turquoise"
          icon="arrow-up-right"
          className="self-auto lg:w-full"
        >
          Book now
        </Button>
      ) : null}
    </div>
  );
}
