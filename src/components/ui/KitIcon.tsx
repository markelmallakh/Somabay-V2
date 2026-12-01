import { cn } from "@/lib/utils";

/**
 * Simple solid glyphs (24 × 24, filled, even-odd for the cut-outs), bold enough to read at 14–18px
 * on a photo: The Marina's category chips.
 */
const paths = {
  // A shopping bag with its loop handle.
  handbag: [
    "M8 8V6.5a4 4 0 0 1 8 0V8h-2V6.5a2 2 0 0 0-4 0V8H8Z",
    "M4.6 8h14.8l1.3 12.1A1.7 1.7 0 0 1 19 22H5a1.7 1.7 0 0 1-1.7-1.9L4.6 8Z",
  ],
  // A shopping cart: the basket, its handle and two wheels.
  cart: [
    "M1.5 2.5h3.1a1 1 0 0 1 .97.75L6.1 5.3H4.2l-.3-.8H1.5v-2Z",
    "M5.4 6H21a1 1 0 0 1 .96 1.27l-2 7a2 2 0 0 1-1.92 1.45H9a2 2 0 0 1-1.93-1.47L5.4 6Z",
    "M9.2 17.6a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm8.3 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4Z",
  ],
  // Two four-point sparkles.
  sparkles: [
    "M10 2.5Q11 8 16.5 9.5 11 11 10 16.5 9 11 3.5 9.5 9 8 10 2.5Z",
    "M18 13.5Q18.6 16.4 21.5 17 18.6 17.6 18 20.5 17.4 17.6 14.5 17 17.4 16.4 18 13.5Z",
  ],
  // A rounded square with a cross cut out of it.
  medicine: [
    "M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3Zm4.5 4v3.5H7v3h3.5V17h3v-3.5H17v-3h-3.5V7h-3Z",
  ],
  // A fork and a knife.
  restaurant: [
    "M4.5 2h1.6v5h1.4V2h1.6v5h1.4V2h1.6v6.2a3 3 0 0 1-2.3 2.92V21a1.3 1.3 0 0 1-2.6 0v-9.88A3 3 0 0 1 4.5 8.2V2Z",
    "M17.3 2c2 .9 3.2 3.6 3.2 7.2V14h-2.2v7a1.4 1.4 0 0 1-2.8 0V3.3c0-.95.95-1.7 1.8-1.3Z",
  ],
  // A classical bank: the pediment, three columns and the base.
  bank: [
    "M12 2 21.5 7v2.5h-19V7L12 2Z",
    "M4.5 11h3v6.5h-3V11Zm6 0h3v6.5h-3V11Zm6 0h3v6.5h-3V11Z",
    "M2.5 19h19v3h-19v-3Z",
  ],
  // A bus from the front, with its windscreen and lights cut out.
  bus: [
    "M6 2h12a3 3 0 0 1 3 3v12a2 2 0 0 1-1 1.73v1.77a1.5 1.5 0 0 1-3 0V19H7v1.5a1.5 1.5 0 0 1-3 0v-1.77A2 2 0 0 1 3 17V5a3 3 0 0 1 3-3Zm-.5 4v5h13V6h-13Zm2 8a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Zm9 0a1.25 1.25 0 1 0 0 2.5 1.25 1.25 0 0 0 0-2.5Z",
  ],
} as const;

export type KitIconName = keyof typeof paths;

export function KitIcon({ name, className }: { name: KitIconName; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      fillRule="evenodd"
      aria-hidden
      focusable="false"
      className={cn("shrink-0", className)}
    >
      {paths[name].map((d) => (
        <path key={d.slice(0, 16)} d={d} />
      ))}
    </svg>
  );
}
