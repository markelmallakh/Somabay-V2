import { getImageProps } from "next/image";
import type { ImageAsset } from "@/types/media";

/**
 * A video poster's URL at a sensible width, through the same image pipeline as every other photo
 * (the optimizer, or the resized copies on the static Pages build), instead of the full-size
 * original.
 */
export function posterSrc(poster: ImageAsset, width = 1600): string {
  const ratio = poster.height / poster.width || 9 / 16;
  return getImageProps({
    src: poster.src,
    alt: "",
    width,
    height: Math.round(width * ratio),
    quality: 75,
  }).props.src;
}
