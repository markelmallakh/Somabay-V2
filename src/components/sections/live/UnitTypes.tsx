"use client";

import { image } from "@/lib/media";
import type { ImageAsset } from "@/types/media";
import { Container } from "@/components/layout/Container";
import { HeadingRow } from "@/components/layout/HeadingRow";
import { ResponsiveImage } from "@/components/media/ResponsiveImage";
import { useGsap } from "@/hooks/useGsap";
import { gsap } from "@/lib/gsap";
import { Icon } from "@/components/ui/Icon";

type UnitType = {
  title: string;
  brief: string;
  image: ImageAsset;
  bedrooms: number;
  bathrooms: number;
  /** Built-up area in square metres. */
  size: number;
};

// DUMMY CONTENT: the residence types shown on the masterplan, with placeholder briefs, bedroom
// and bathroom counts and sizes, until the client supplies the real unit types and specifications.
const unitTypes: UnitType[] = [
  {
    title: "Cliffside Villas",
    bedrooms: 4,
    bathrooms: 4,
    size: 320,
    brief:
      "Detached homes along the upper ridge, with open-plan living opening onto terraces that face the sea.",
    image: image(
      "/images/library/residences/wadi-jebal-extension/2026-02-04-at-2-21-55-pm-2.webp",
      "Villas along the cliff above the sea",
    ),
  },
  {
    title: "Garden Villas",
    bedrooms: 3,
    bathrooms: 3,
    size: 220,
    brief:
      "Single-storey villas wrapped around private gardens, made for easy indoor and outdoor living.",
    image: image(
      "/images/library/residences/patio-212/2026-02-04-at-2-06-06-pm.webp",
      "A garden villa terrace",
    ),
  },
  {
    title: "Townhouses",
    bedrooms: 3,
    bathrooms: 2,
    size: 180,
    brief:
      "Terraced homes in short rows, each with its own entrance, roof terrace and views down the slope.",
    image: image(
      "/images/library/residences/reeftown/2025-05-15-at-5-25-59-pm-2.webp",
      "A townhouse terrace under arched columns",
    ),
  },
  {
    title: "Beachfront Villas",
    bedrooms: 4,
    bathrooms: 5,
    size: 380,
    brief: "The row closest to the shore, with the beach a few steps from the garden gate.",
    image: image(
      "/images/library/residences/somabreeze/2025-05-19-at-6-02-36-pm.webp",
      "A villa pool looking out to the sea",
    ),
  },
  {
    title: "Twin Villas",
    bedrooms: 3,
    bathrooms: 3,
    size: 240,
    brief: "Pairs of villas sharing a garden wall, each with its own pool and entrance.",
    image: image(
      "/images/library/residences/patio-212/2026-02-04-at-2-06-44-pm-1.webp",
      "A twin villa garden",
    ),
  },
  {
    title: "Garden Apartments",
    bedrooms: 2,
    bathrooms: 2,
    size: 140,
    brief: "Ground-floor apartments opening straight onto shared, landscaped gardens.",
    image: image(
      "/images/library/residences/reeftown/2025-05-15-at-5-26-04-pm-3.webp",
      "A garden with a view to the sea",
    ),
  },
  {
    title: "Penthouses",
    bedrooms: 3,
    bathrooms: 3,
    size: 210,
    brief: "Top-floor homes with wide roof terraces and open views over the bay.",
    image: image(
      "/images/library/residences/villa-103/2025-05-15-at-5-22-35-pm-1.webp",
      "A bright, open living space",
    ),
  },
];

/**
 * The neighborhood's unit types after its masterplan, held in view while the page's scroll slides
 * the row sideways: a photo card per type with its name and compact specs, in the sports card
 * style (`UnitCard`), each leading to the register-interest form. (The briefs are kept in the data
 * for the detail to come.)
 */
export function UnitTypes({ name }: { name: string }) {
  // Desktop: the section fills the screen and holds still while the page's scroll slides
  // the cards sideways through the whole row; once the last card is in, the page moves on.
  const sectionRef = useGsap<HTMLElement>(({ scope, reducedMotion }) => {
    if (reducedMotion) return;
    const row = scope.querySelector<HTMLElement>("[data-row]");
    const frame = scope.querySelector<HTMLElement>("[data-frame]");
    if (!row || !frame) return;
    const distance = () => Math.max(0, row.scrollWidth - frame.clientWidth);
    const mm = gsap.matchMedia();
    mm.add("(min-width: 1024px)", () => {
      gsap.to(row, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: scope,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.8,
          invalidateOnRefresh: true,
        },
      });
    });
    return () => mm.revert();
  }, []);

  return (
    // Continues the masterplan section above it: the same ground, and closer to it.
    <section
      ref={sectionRef}
      aria-labelledby="unit-types-title"
      className="bg-sand-100 pt-6 pb-section text-ink lg:flex lg:min-h-svh lg:flex-col lg:justify-start lg:pt-[calc(var(--header-bar)+3rem)] lg:pb-16"
    >
      <Container>
        <HeadingRow
          id="unit-types-title"
          eyebrow="Unit Types"
          title={`Homes in ${name}`}
          description="Choose from detached villas, garden homes and townhouses, each placed to make the most of the views."
        />
      </Container>

      {/* One row of cards; on desktop the page's scroll slides it while the section is held.
          Below desktop (and without motion) it is a row you swipe, each card snapping in. */}
      <div
        data-frame
        className="mt-6 max-md:px-gutter sm:mt-10 md:scrollbar-none md:snap-x md:snap-mandatory md:scroll-ps-site md:overflow-x-auto lg:mt-12 lg:snap-none lg:overflow-hidden lg:motion-reduce:overflow-x-auto"
      >
        {/* Phones: the card centred with its neighbours peeking at both edges. */}
        <ul data-row className="max-md:swipe-row md:flex md:w-max md:gap-4 md:ps-site md:pe-gutter">
          {unitTypes.map((unit) => (
            <li key={unit.title} className="md:w-[min(78vw,21rem)] md:shrink-0 md:snap-start">
              <UnitCard unit={unit} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

const ease = "duration-700 ease-out-expo";

/** The bedrooms, bathrooms and area, on the photo (white) or on the hover panel (slate). */
function Specs({ unit, className }: { unit: UnitType; className?: string }) {
  return (
    <span className={`flex flex-wrap items-center gap-x-3 gap-y-1 sm:gap-x-4 ${className ?? ""}`}>
      <span className="flex items-center gap-1.5">
        <Icon name="bed-min" className="size-4" />
        {unit.bedrooms} Beds
      </span>
      <span className="flex items-center gap-1.5">
        <Icon name="bath-min" className="size-4" />
        {unit.bathrooms} Baths
      </span>
      <span className="flex items-center gap-1.5">
        <Icon name="area-min" className="size-4" />
        {unit.size} sqm
      </span>
    </span>
  );
}

/**
 * One unit type, in the Things To Do sports card style: at rest the name and specs sit on the
 * photo's shaded foot; on hover the rounded photo pulls up and a white panel beneath it shows the
 * name, the specs and an arrow. The card leads to the register-interest form.
 */
function UnitCard({ unit }: { unit: UnitType }) {
  return (
    <a
      href="#register-interest"
      aria-label={`${unit.title}: request interest`}
      // Phones have no hover: the name and specs stay on the photo.
      data-no-touch-hover
      className="group relative block aspect-[3/4] w-full overflow-hidden rounded-md bg-white text-left outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-turquoise"
    >
      {/* The photo keeps its rounded corners on hover, pulled up above the panel. */}
      <span
        className={`absolute inset-0 overflow-hidden transition-[clip-path] [clip-path:inset(0_0_0_0_round_0.25rem)] ${ease} group-hover:[clip-path:inset(0_0_30%_0_round_0.25rem_0.25rem_0_0)] group-focus-visible:[clip-path:inset(0_0_30%_0_round_0.25rem_0.25rem_0_0)]`}
      >
        <span
          className={`absolute inset-0 transition-transform ${ease} group-hover:-translate-y-[12%] group-focus-visible:-translate-y-[12%]`}
        >
          <ResponsiveImage asset={unit.image} sizes="(min-width: 768px) 21rem, 84vw" fill />
        </span>
        <span
          aria-hidden
          className={`absolute inset-0 bg-[linear-gradient(to_bottom,rgb(0_0_0/0)_45%,rgb(0_0_0/0.75)_100%)] transition-opacity sm:bg-[linear-gradient(to_bottom,rgb(0_0_0/0)_50%,rgb(0_0_0/0.6)_100%)] ${ease} group-hover:opacity-0 group-focus-visible:opacity-0`}
        />
      </span>

      {/* At rest: the name and specs on the photo. */}
      <span
        aria-hidden
        className={`absolute inset-x-4 bottom-4 flex flex-col gap-2 text-white transition-[opacity,translate] sm:inset-x-5 sm:bottom-5 ${ease} group-hover:translate-y-3 group-hover:opacity-0 group-focus-visible:translate-y-3 group-focus-visible:opacity-0`}
      >
        <span className="font-serif text-heading-5 leading-[1.05]">{unit.title}</span>
        <Specs unit={unit} className="text-body-sm text-white/85" />
      </span>

      {/* On hover: the white panel. */}
      <span
        className={`absolute inset-x-0 bottom-0 flex h-[30%] translate-y-4 items-center justify-between gap-4 px-5 opacity-0 transition-[opacity,translate] max-sm:hidden ${ease} group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100`}
      >
        <span className="flex flex-col gap-2">
          <span className="font-serif text-heading-5 leading-[1.05] text-ink">{unit.title}</span>
          <Specs unit={unit} className="text-body-xs text-slate" />
        </span>
        <span
          aria-hidden
          className="grid size-10 shrink-0 place-items-center rounded-full bg-deep text-white"
        >
          <Icon name="arrow-up-right" className="size-4.5" />
        </span>
      </span>
    </a>
  );
}
