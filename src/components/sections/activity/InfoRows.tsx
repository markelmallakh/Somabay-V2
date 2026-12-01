import type { ReactNode } from "react";
import type { ImageAsset } from "@/types/media";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { PhoneEndCta } from "@/components/layout/HeadingRow";
import { Reveal } from "@/components/animations/Reveal";
import { IndexShowcase } from "@/components/sections/shared/IndexShowcase";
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
 * one with its description (and, for an item with its own site, a Visit button).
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

        <Reveal className="mt-6 sm:mt-10 lg:mt-12">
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
        {aside ? <PhoneEndCta className="mt-6">{aside}</PhoneEndCta> : null}
      </Container>
    </Section>
  );
}
