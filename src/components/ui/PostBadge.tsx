import { cn } from "@/lib/utils";

/**
 * Each journal category in the turquoise family (V2): news in turquoise, blog posts in aqua;
 * anything else deep turquoise.
 */
export const postCategoryFill = (category: string) =>
  /news/i.test(category)
    ? "bg-dusk-purple"
    : /blog/i.test(category)
      ? "bg-deep-orange"
      : "bg-turquoise-160";

/**
 * A post's category as a small filled badge, set over the top-left corner of its photo on every
 * journal widget (homepage, journal listing, related stories).
 */
export function PostBadge({ category, className }: { category: string; className?: string }) {
  return (
    <span
      className={cn(
        "absolute top-3 left-3 z-10 inline-flex items-center rounded-full px-2 py-1 text-[0.625rem] leading-none font-semibold tracking-[0.12em] whitespace-nowrap text-white uppercase sm:top-4 sm:left-4 sm:px-2.5 sm:py-[0.3125rem] sm:text-[0.6875rem]",
        postCategoryFill(category),
        className,
      )}
    >
      {category}
    </span>
  );
}
