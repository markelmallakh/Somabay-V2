import Image from "next/image";
import { preload } from "react-dom";
import { hasPagesVariants, pagesAvifSrcSet } from "@/lib/pages-image-loader";
import { cn } from "@/lib/utils";
import type { ImageAsset } from "@/types/media";

export type ResponsiveImageProps = {
  asset: ImageAsset;
  /** Responsive `sizes` hint — always describe the rendered width to avoid oversized downloads. */
  sizes: string;
  /** Fill the nearest positioned parent (cover) instead of using intrinsic dimensions. */
  fill?: boolean;
  /** Above-the-fold critical image: loads eagerly with high fetch priority. */
  priority?: boolean;
  quality?: 60 | 75 | 85;
  className?: string;
  alt?: string;
};

export function ResponsiveImage({
  asset,
  sizes,
  fill = false,
  priority = false,
  quality = 75,
  className,
  alt,
}: ResponsiveImageProps) {
  const altText = alt ?? asset.alt;
  const shared = {
    src: asset.src,
    sizes,
    quality,
    placeholder: asset.blurDataURL ? ("blur" as const) : ("empty" as const),
    blurDataURL: asset.blurDataURL,
    loading: priority ? ("eager" as const) : ("lazy" as const),
    fetchPriority: priority ? ("high" as const) : undefined,
    style: asset.position ? { objectPosition: asset.position } : undefined,
  };

  const image = fill ? (
    <Image {...shared} alt={altText} fill className={cn("object-cover", className)} />
  ) : (
    <Image
      {...shared}
      alt={altText}
      width={asset.width}
      height={asset.height}
      className={cn("h-auto w-full", className)}
    />
  );

  // Pages build: offer the AVIF copies first (about a third smaller at the same look); the <img>
  // keeps its WebP set for browsers without AVIF. The <picture> takes no box of its own, so the
  // photo lays out exactly as before. A hero photo is preloaded as AVIF (React skips its own
  // preload for photos inside a <picture>, which would otherwise fetch the WebP as well).
  if (!hasPagesVariants(asset.src)) return image;
  const avif = pagesAvifSrcSet(asset.src);
  if (priority) {
    preload(asset.src, {
      as: "image",
      imageSrcSet: avif,
      imageSizes: sizes,
      fetchPriority: "high",
      type: "image/avif",
    });
  }
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={avif} sizes={sizes} />
      {image}
    </picture>
  );
}
