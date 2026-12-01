import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/PageSkeleton";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { ImageReveal } from "@/components/animations/ImageReveal";
import { Reveal } from "@/components/animations/Reveal";
import { Video } from "@/components/media/Video";
import { GuestReviews } from "@/components/sections/holidays/GuestReviews";
import { HotelCard } from "@/components/sections/holidays/HotelCard";
import { DragRow } from "@/components/ui/DragRow";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { HotelFacilities } from "@/components/sections/holidays/HotelFacilities";
import { HotelLocation } from "@/components/sections/holidays/HotelLocation";
import { RoomsFinder } from "@/components/sections/holidays/RoomsFinder";
import { BookingBar } from "@/components/sections/holidays/BookingBar";
import { HotelHero } from "@/components/sections/holidays/HotelHero";
import { BookingCard } from "@/components/sections/holidays/BookingCard";
import { HotelFilm } from "@/components/sections/holidays/HotelFilm";
import { Breadcrumbs } from "@/components/navigation/Breadcrumbs";
import { ContactCta } from "@/components/sections/shared/ContactCta";
import { Button } from "@/components/ui/Button";
import { AmenityIcon } from "@/components/ui/AmenityIcon";
import { routes } from "@/config/routes";
import { getHotel, hotelPrice, hotels, placeholderReviews, stayLabels } from "@/content/hotels";
import { hotelPlaces } from "@/content/places";
import { pageMetadata } from "@/lib/metadata";

export function generateStaticParams() {
  return hotels.map((hotel) => ({ slug: hotel.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/holidays/[slug]">): Promise<Metadata> {
  const hotel = getHotel((await params).slug);
  if (!hotel) return {};
  return pageMetadata({
    title: hotel.name,
    description: hotel.description,
    path: routes.hotel(hotel.slug),
    image: hotel.images[0],
  });
}

async function HotelContent({ params }: { params: PageProps<"/holidays/[slug]">["params"] }) {
  const hotel = getHotel((await params).slug);
  if (!hotel) notFound();

  return (
    <>
      {/* A full-screen slider: the hotel's film, then its photos. */}
      <HotelHero
        name={hotel.name}
        stars={hotel.stars}
        film={hotel.film}
        images={hotel.gallery.length ? hotel.gallery : hotel.images}
      />

      {/* The booking card on the left, the overview and amenities on the right. */}
      <Section tone="white" aria-label="Overview">
        <Container className="grid gap-8 sm:gap-10 lg:grid-cols-12 lg:gap-6">
          {/* Desktop: the full booking card floats over the slider's foot (running past the first
              screen) and stays sticky on the left until the overview and amenities end. */}
          <aside className="relative z-10 lg:col-span-4 lg:-mt-[calc(var(--spacing-section)+10rem)]">
            <BookingCard
              id="booking-box"
              name={hotel.name}
              stars={hotel.stars}
              labels={stayLabels(hotel)}
              price={hotelPrice(hotel)}
              href={hotel.website}
            />
            <BookingBar
              targetId="booking-box"
              name={hotel.name}
              stars={hotel.stars}
              badges={stayLabels(hotel)}
              price={hotelPrice(hotel)}
              href={hotel.website}
            />
          </aside>
          <Reveal className="flex flex-col gap-10 lg:col-span-7 lg:col-start-6">
            {/* Where the page sits, at the head of the content under the photos. */}
            <Breadcrumbs
              items={[
                { label: "Book Stay", href: routes.holidays },
                { label: hotel.name, href: routes.hotel(hotel.slug) },
              ]}
              className="-mb-4 sm:-mb-2"
            />
            {hotel.overview ? (
              <div className="flex flex-col gap-4">
                <Eyebrow>Overview</Eyebrow>
                <p className="text-body-lg text-ink">{hotel.overview}</p>
              </div>
            ) : null}
            {hotel.amenities?.length ? (
              // Every amenity in one pale panel: a two-tone icon beside its name, in an even grid
              // of rows divided by hairlines.
              <div className="rounded-media bg-sand-100 p-5 sm:p-8">
                <h2 className="text-heading-5">
                  {hotel.kind === "rental" ? "Services & Amenities" : "Hotel Amenities"}
                </h2>
                <ul className="mt-4 grid gap-x-8 sm:mt-6 sm:grid-cols-2 xl:grid-cols-3">
                  {hotel.amenities.map((amenity) => (
                    <li
                      key={amenity}
                      className="flex items-center gap-3.5 border-t border-ink/10 py-3.5 text-body-sm text-ink sm:py-4"
                    >
                      <AmenityIcon amenity={amenity} tone="duo" className="size-8" />
                      {amenity}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </Reveal>
        </Container>
      </Section>

      {hotel.facilities ? (
        <HotelFacilities
          items={hotel.facilities}
          label={`${hotel.name} ${hotel.kind === "rental" ? "services" : "facilities"}`}
          title={hotel.kind === "rental" ? `${hotel.name} Services` : undefined}
          after={hotel.film ? <HotelFilm film={hotel.film} /> : undefined}
        />
      ) : null}

      {/* Hotels without facilities: the film on its own. */}
      {hotel.film && !hotel.facilities ? (
        <Section tone="white" spacing="none" className="pb-section">
          <Container>
            <ImageReveal
              parallax={0}
              className="relative aspect-[4/3] overflow-hidden rounded-media sm:aspect-auto sm:h-[min(40rem,62svh)]"
            >
              <div className="absolute inset-0">
                <Video
                  asset={hotel.film}
                  playback="in-view"
                  showToggle
                  toggleClassName="bottom-4 left-4 sm:bottom-6 sm:left-6"
                  className="size-full"
                />
              </div>
            </ImageReveal>
          </Container>
        </Section>
      ) : null}

      {/* Where the hotel sits on the peninsula, among the landmarks, with Google Maps under it. */}
      {hotelPlaces[hotel.slug] ? (
        <HotelLocation slug={hotel.slug} name={hotel.name} {...hotelPlaces[hotel.slug]} />
      ) : null}

      {hotel.rooms ? (
        <Section tone="white" aria-labelledby="rooms-title" className="bg-sand-100">
          <Container>
            <Reveal>
              <h2 id="rooms-title" className="text-center text-heading-2 sm:text-left">
                {hotel.kind === "rental" ? "Homes & Apartments" : "Accommodation"}
              </h2>
            </Reveal>
            <div className="mt-6 sm:mt-10">
              <RoomsFinder
                rooms={hotel.rooms}
                bookingHref={hotel.website}
                rental={hotel.kind === "rental"}
              />
            </div>
          </Container>
        </Section>
      ) : null}

      <GuestReviews reviews={hotel.reviews ?? placeholderReviews} />

      {/* The other stays, as photo cards in a draggable row, with a link to them all. */}
      <section aria-labelledby="more-hotels-title" className="overflow-hidden bg-white py-section">
        <Container>
          <Reveal className="flex flex-col items-center gap-2 text-center lg:gap-3">
            <Eyebrow>Holidays</Eyebrow>
            <h2 id="more-hotels-title" className="text-heading-2">
              Explore More Stays
            </h2>
          </Reveal>
        </Container>
        <Reveal className="mt-6 sm:mt-10 lg:mt-12">
          <DragRow label="More stays in Somabay">
            {hotels
              .filter((other) => other.slug !== hotel.slug)
              .map((other) => (
                <li key={other.slug} className="w-[min(80vw,24rem)] shrink-0 snap-start">
                  <HotelCard
                    hotel={other}
                    href={routes.hotel(other.slug)}
                    themeLabels={stayLabels(other)}
                  />
                </li>
              ))}
          </DragRow>
        </Reveal>
        <Container className="mt-4 flex justify-center sm:mt-5">
          <Button href={routes.holidays} variant="outline" icon="arrow-up-right">
            Explore all stays
          </Button>
        </Container>
      </section>

      <ContactCta />
    </>
  );
}

export default function HotelPage({ params }: PageProps<"/holidays/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HotelContent params={params} />
    </Suspense>
  );
}
