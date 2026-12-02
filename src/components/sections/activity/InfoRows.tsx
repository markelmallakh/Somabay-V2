import type { ReactNode } from "react";
import type { ImageAsset } from "@/types/media";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { PhoneEndCta } from "@/components/layout/HeadingRow";
import { Reveal } from "@/components/animations/Reveal";
import { IndexShowcase } from "@/components/sections/shared/IndexShowcase";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { Button } from "@/components/ui/Button";
import { DragRow } from "@/components/ui/DragRow";
import { Eyebrow } from "@/components/ui/Eyebrow";

type InfoRowsProps = {
  id: string;
  eyebrow: string;
  title: string;
  items: {
    title: string;
    description: string;
    image: ImageAsset;
    /** An outside page for the item (opens in a new tab). */
    href?: string;
  }[];
  /** Beside the heading on the right (e.g. a brochure button). */
  aside?: ReactNode;
};

/**
 * Information items (first built for the Spa treatments), in the V2 index layout: the heading with
 * its action, then every item's name in large condensed type beside one large photo of the chosen
 * one with its description (and, for an item with its own site, a Visit button). Phones and
 * tablets get the items as a swipe carousel of photo cards instead, each with its name, line and
 * Visit button over the photo.
 */
export function InfoRows({ id, eyebrow, title, items, aside }: InfoRowsProps) {
  return (
    <Section tone="white" aria-labelledby={id} className="bg-sand-100">
      <Container>
        <div className="flex flex-col gap-5 sm:gap-6 md:flex-row md:items-end md:justify-between">
          <Reveal className="flex flex-col gap-2 lg:gap-3">
            <Eyebrow>{eyebrow}</Eyebrow>
            <h2 id={id} className="text-heading-2">
              {title}
            </h2>
          </Reveal>
          {/* Phones: the call to action moves under the list. */}
          {aside ? (
            <Reveal delay={0.1} className="hidden sm:block">
              {aside}
            </Reveal>
          ) : null}
        </div>

        <Reveal className="mt-12 hidden lg:block">
          <IndexShowcase
            photoSide="left"
            ctaLabel="Visit"
            items={items.map((item) => ({
              key: item.title,
              name: item.title,
              summary: item.description,
              image: item.image,
              href: item.href,
              external: Boolean(item.href),
            }))}
          />
        </Reveal>
      </Container>

      {/* Phones and tablets: a swipe carousel of photo cards (one centred with its neighbours
          peeking on phones; arrows and a progress line on tablets). */}
      <Reveal className="mt-6 sm:mt-10 lg:hidden">
        <DragRow label={title}>
          {items.map((item, index) => (
            <li
              key={item.title}
              className="relative isolate flex aspect-[4/5] flex-col justify-end overflow-hidden rounded-md bg-deep text-white md:w-[min(46vw,24rem)] md:shrink-0 md:snap-start"
            >
              <ResponsiveImage
                asset={item.image}
                sizes="(min-width: 768px) 46vw, 84vw"
                fill
                className="-z-10"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(0_0_0/0.82)_0%,rgb(0_0_0/0.45)_38%,transparent_68%)]"
              />
              <div className="flex flex-col items-center gap-2 p-5 text-center sm:p-6">
                <p className="font-serif text-body-sm leading-none tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                  <span className="text-white/50"> / {String(items.length).padStart(2, "0")}</span>
                </p>
                <h3 className="font-serif text-heading-4 text-balance">{item.title}</h3>
                <p className="line-clamp-4 max-w-[22rem] text-body-sm text-white/85">
                  {item.description}
                </p>
                {item.href ? (
                  <Button
                    href={item.href}
                    external
                    variant="light"
                    size="sm"
                    icon="arrow-up-right"
                    className="mt-2"
                    aria-label={`Visit ${item.title}`}
                  >
                    Visit
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </DragRow>
      </Reveal>

      {aside ? (
        <Container>
          <PhoneEndCta className="mt-6">{aside}</PhoneEndCta>
        </Container>
      ) : null}
    </Section>
  );
}
