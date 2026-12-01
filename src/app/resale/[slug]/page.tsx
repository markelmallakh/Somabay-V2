import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Reveal, RevealGroup, RevealItem } from "@/components/animations/Reveal";
import { PhotoSlider } from "@/components/media/PhotoSlider";
import { BookingPanel } from "@/components/sections/activity/BookingPanel";
import { HeadingRow } from "@/components/sections/live/HeadingRow";
import { PhoneEndCta } from "@/components/layout/HeadingRow";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { UnitCard } from "@/components/sections/live/UnitCard";
import { PageHero } from "@/components/sections/shared/PageHero";
import { Button } from "@/components/ui/Button";
import { Icon, type IconName } from "@/components/ui/Icon";
import { routes } from "@/config/routes";
import { getUnit, units } from "@/content/resale";
import { image } from "@/lib/media";
import { formDefinitions } from "@/lib/forms";
import { pageMetadata } from "@/lib/metadata";

const amenityIcons: Record<string, IconName> = {
  "Beach Front": "umbrella-solid",
  "Wi-Fi": "wifi-solid",
  "Fully Finished": "key-solid",
  "Gym Access": "dumbbell-solid",
  "Medical Center": "medical-solid",
  "Golf Course": "flag-solid",
  "Tennis Court": "sparkle-solid",
  Bazar: "shop-solid",
};

/** The photo beside the reserve form: a sea-view suite. */
const reserveImage = image(
  "/images/resale/reserve-sea-view.webp",
  "A sea-view suite opening onto a terrace over the Red Sea",
);

export function generateStaticParams() {
  return units.map((unit) => ({ slug: unit.slug }));
}

export async function generateMetadata({ params }: PageProps<"/resale/[slug]">): Promise<Metadata> {
  const unit = getUnit((await params).slug);
  if (!unit) return {};
  return pageMetadata({
    title: `${unit.title} in ${unit.neighborhood}`,
    description: `${unit.title} for resale in ${unit.neighborhood}, Somabay — ${unit.bedrooms} bedrooms, ${unit.bathrooms} bathrooms.`,
    path: routes.unit(unit.slug),
    image: unit.images[0],
  });
}

async function UnitContent({ params }: { params: PageProps<"/resale/[slug]">["params"] }) {
  const unit = getUnit((await params).slug);
  if (!unit) notFound();
  const related = units.filter((other) => other.slug !== unit.slug).slice(0, 3);
  const facts: { icon: IconName; label: string }[] = [
    { icon: "bed-min", label: `${unit.bedrooms} ${unit.bedrooms === 1 ? "Bedroom" : "Bedrooms"}` },
    {
      icon: "bath-min",
      label: `${unit.bathrooms} ${unit.bathrooms === 1 ? "Bathroom" : "Bathrooms"}`,
    },
    ...(unit.size ? [{ icon: "area-min" as const, label: `${unit.size} sqm` }] : []),
    { icon: "pin-min", label: unit.neighborhood },
  ];
  // DRAFT COPY: a description built from the unit's details.
  const overview = `A ${unit.bedrooms}-bedroom ${unit.type.toLowerCase()} in ${unit.neighborhood}, Somabay, with ${unit.bathrooms} ${unit.bathrooms === 1 ? "bathroom" : "bathrooms"}${unit.size ? ` and ${unit.size} sqm of living space` : ""}. Bright, open rooms lead out to the light and air of the Red Sea, with the beach, the marina, golf and everyday services all close at hand, ready for holidays or for living at the bay year round.`;
  const specs: { icon: IconName; label: string; value: string }[] = [
    { icon: "bed", label: "Bedrooms", value: String(unit.bedrooms) },
    { icon: "bath", label: "Bathrooms", value: String(unit.bathrooms) },
    { icon: "home", label: "Type", value: unit.type },
    { icon: "pin", label: "Neighborhood", value: unit.neighborhood },
  ];

  const relatedCta = (
    <Button href={routes.resale} variant="outline" icon="arrow-up-right">
      Explore all units
    </Button>
  );
  return (
    <>
      {/* Full-width hero: the home's lead photo, its type and neighborhood, name and key facts. */}
      <PageHero
        variant="split"
        media={unit.images[0]}
        breadcrumbs={[
          { label: "Live in Somabay", href: routes.resale },
          { label: unit.title, href: routes.unit(unit.slug) },
        ]}
        eyebrow={`${unit.type} · ${unit.neighborhood}`}
        title={unit.title}
        description={
          <span className="flex flex-wrap justify-center gap-x-6 gap-y-2 sm:justify-start">
            {facts.map((fact) => (
              <span key={fact.label} className="inline-flex items-center gap-2">
                <Icon name={fact.icon} strokeWidth={1.5} className="size-5 text-aqua" />
                {fact.label}
              </span>
            ))}
          </span>
        }
        actions={
          <Button href="#booking" variant="light" icon="arrow-up-right">
            Request a call
          </Button>
        }
      />

      {/* Overview and amenities beside a sticky summary card; the photos run across under them. */}
      <Section tone="white" aria-label="Overview">
        <Container className="grid gap-10 sm:gap-12 lg:grid-cols-12 lg:gap-6">
          <div className="flex flex-col gap-10 sm:gap-12 lg:col-span-7">
            {/* Overview. DRAFT COPY: written from the unit's details until each listing has its
                own description. */}
            <Reveal className="flex flex-col gap-4">
              <Eyebrow>Overview</Eyebrow>
              <h2 className="text-heading-3">{`Your ${unit.type.toLowerCase()} in ${unit.neighborhood}`}</h2>
              <p className="text-body-lg text-ink">{overview}</p>
            </Reveal>

            {/* Amenities: each on a pale tile, its icon above its name. */}
            <Reveal className="flex flex-col gap-5">
              <h2 className="text-heading-5">What comes with it</h2>
              <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
                {unit.amenities.map((amenity) => (
                  <li
                    key={amenity}
                    className="flex flex-col items-start gap-3 rounded-card bg-sand-100 p-4 text-body-sm text-ink"
                  >
                    <Icon
                      name={amenityIcons[amenity] ?? "check-solid"}
                      className="size-5 shrink-0 text-turquoise"
                    />
                    {amenity}
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <aside className="lg:col-span-4 lg:col-start-9">
            <div className="flex flex-col gap-5 rounded-media bg-sand-100 p-5 sm:p-6 md:p-8 lg:sticky lg:top-[calc(var(--header-height)+2rem)]">
              <div className="flex flex-col gap-2">
                <span className="w-fit rounded-full bg-white px-2.5 py-1 text-[0.6875rem] leading-none font-semibold tracking-[0.1em] text-ink uppercase">
                  For resale
                </span>
                <p className="font-serif text-heading-4 leading-[0.95]">{unit.title}</p>
              </div>
              <dl className="divide-y divide-ink/10 border-y border-ink/10">
                {specs.map((spec) => (
                  <div key={spec.label} className="flex items-center justify-between gap-4 py-3">
                    <dt className="flex items-center gap-2 text-body-sm text-slate">
                      <Icon name={spec.icon} className="size-4.5 text-turquoise" />
                      {spec.label}
                    </dt>
                    <dd className="text-body-sm font-semibold">{spec.value}</dd>
                  </div>
                ))}
              </dl>
              <Button href="#booking" variant="turquoise" icon="arrow-up-right" className="w-full">
                Request a call
              </Button>
            </div>
          </aside>
        </Container>
        {/* The gallery: a wide slider with thumbnails; a photo opens the full-screen viewer. */}
        <Container className="mt-10 sm:mt-14">
          <PhotoSlider images={unit.images} label={unit.title} />
        </Container>
      </Section>

      {/* The enquiry, in the site's booking layout: the home's photo with the form beside it. */}
      <BookingPanel
        eyebrow="Request a call"
        title="Reserve Your Home"
        description="Connect with our team and take the next step towards living in Somabay."
        image={reserveImage}
        definition={formDefinitions.unit}
        context={`${unit.title} — ${unit.neighborhood}`}
      />

      <Section aria-labelledby="related-title" className="bg-sand-100">
        <Container>
          <HeadingRow
            id="related-title"
            title="You May Also Like"
            aside={<div className="flex lg:w-full lg:justify-end">{relatedCta}</div>}
          />
          {/* Phones: a swipe row, the card centred with its neighbours peeking. */}
          <RevealGroup
            as="ul"
            className="mt-6 max-md:swipe-row sm:mt-10 md:grid md:grid-cols-2 md:gap-5 lg:mt-12 lg:grid-cols-3"
          >
            {related.map((other) => (
              <RevealItem as="li" key={other.slug}>
                <UnitCard unit={other} href={routes.unit(other.slug)} />
              </RevealItem>
            ))}
          </RevealGroup>
          <PhoneEndCta>{relatedCta}</PhoneEndCta>
        </Container>
      </Section>
    </>
  );
}

export default function UnitPage({ params }: PageProps<"/resale/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <UnitContent params={params} />
    </Suspense>
  );
}
