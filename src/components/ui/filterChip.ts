import { cn } from "@/lib/utils";

/**
 * The one filter chip used across the site (dining, resale and events filters, neighborhood
 * status): a fully rounded pill. At rest a white pill with a hairline; on hover the hairline
 * darkens; once chosen a solid deep-turquoise pill with white text (and, where the chip shows one,
 * a check).
 */
export function filterChipClass(checked: boolean, className?: string) {
  return cn(
    // Phones: a compact 36px pill (still easy to tap) with a smaller label; the full size from
    // `sm` up.
    "inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs leading-none font-medium transition-[background-color,border-color,color] duration-500 ease-out-expo sm:min-h-10 sm:px-4.5 sm:text-[0.8125rem]",
    checked
      ? "border-deep bg-deep text-white"
      : // Solid white (not a see-through wash), so the label stays readable over photos too.
        "border-line bg-white text-ink hover:border-ink/30",
    className,
  );
}
