/**
 * Image loader for the GitHub Pages build, which has no image optimizer. The post-build step
 * (scripts/pages-postbuild.mjs) writes every photo under /images/ to /_img/<width>/images/…:
 * as AVIF at every width in `PAGES_AVIF_WIDTHS`, plus a WebP copy at the `PAGES_WEBP_WIDTHS` for
 * browsers without AVIF. `ResponsiveImage` offers the AVIF set in a <picture> source; this
 * loader gives the <img> its WebP fallback. Anything else (SVGs, other paths) is served as it is.
 */
export const PAGES_AVIF_WIDTHS = [256, 384, 640, 828, 1080, 1280, 1600, 1920, 2400] as const;
export const PAGES_WEBP_WIDTHS = [640, 1280, 1920] as const;

const base = process.env.NEXT_PUBLIC_PAGES_BASE_PATH ?? "";
const photo = /^\/images\/.+\.(webp|jpe?g|png)$/i;

/** The site path of a photo, without the base path the post-build step may have added. */
const sitePath = (src: string) =>
  base && src.startsWith(`${base}/`) ? src.slice(base.length) : src;

const variant = (path: string, width: number, ext: "webp" | "avif") =>
  `${base}/_img/${width}${path.replace(/\.(webp|jpe?g|png)$/i, `.${ext}`)}`;

/** True on the Pages build for photos that have resized copies. */
export function hasPagesVariants(src: string) {
  return Boolean(base) && photo.test(sitePath(src));
}

/** The AVIF srcset for a photo (every width written at build time). */
export function pagesAvifSrcSet(src: string) {
  const path = sitePath(src);
  return PAGES_AVIF_WIDTHS.map((width) => `${variant(path, width, "avif")} ${width}w`).join(", ");
}

export default function pagesImageLoader({ src, width }: { src: string; width: number }) {
  const path = sitePath(src);
  if (!photo.test(path)) {
    return path.startsWith("/") ? `${base}${path}` : path;
  }
  const size =
    PAGES_WEBP_WIDTHS.find((candidate) => candidate >= width) ??
    PAGES_WEBP_WIDTHS[PAGES_WEBP_WIDTHS.length - 1];
  return variant(path, size, "webp");
}
