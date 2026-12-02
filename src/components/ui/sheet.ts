/**
 * The one look for every phone bottom sheet (the drawer Dialog, PhoneSheet and the events
 * preview): the grab bar floats over the top edge, so a sheet that starts with a photo shows it
 * edge to edge, and the close button is the same small white circle in the top-right corner.
 */

/** The grab area along the top edge (the bar sits inside it). */
export const SHEET_HANDLE =
  "absolute inset-x-0 top-0 z-30 flex h-7 cursor-grab touch-none items-center justify-center";

/** The grab bar: dark with a light rim, so it reads on a photo and on white alike. */
export const SHEET_HANDLE_BAR = "h-1 w-10 rounded-full bg-black/30 ring-1 ring-white/70";

/** The close button: a 36px white circle, 16px in from the top-right corner. */
export const SHEET_CLOSE =
  "absolute top-4 right-4 z-40 grid size-9 place-items-center rounded-full bg-white text-ink shadow-[0_4px_14px_rgb(15_30_53/0.18)] transition-colors duration-300 active:bg-sand-100";

/** The close icon inside it. */
export const SHEET_CLOSE_ICON = "size-4";
