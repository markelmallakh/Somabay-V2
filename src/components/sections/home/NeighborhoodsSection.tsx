import { routes } from "@/config/routes";
import { SectionHeading } from "@/components/layout/SectionHeading";
import { neighborhoodsIntro } from "@/content/home";
import { neighborhoods } from "@/content/neighborhoods";
import { Button } from "@/components/ui/Button";
import { NeighborhoodsGallery } from "./NeighborhoodsGallery";

/**
 * Neighborhoods as a staggered wall of photo cards under a centred heading
 * (`NeighborhoodsGallery`). The earlier layouts are kept: `NeighborhoodsIndex` (the list beside
 * one large photo) and `NeighborhoodsCarousel` (Figma "Section / Neighborhoods — Option B",
 * 401:19351).
 */
export function NeighborhoodsSection() {
  const hrefs = Object.fromEntries(
    neighborhoods.map((item) => [item.slug, routes.neighborhood(item.slug)]),
  );
  return (
    <section
      aria-labelledby="neighborhoods-title"
      data-theme-surface="light"
      // A clean white ground, so the photo cards carry the colour.
      className="relative overflow-clip bg-white py-section text-ink"
    >
      <NeighborhoodsGallery
        neighborhoods={neighborhoods}
        hrefs={hrefs}
        tabLabels={neighborhoodsIntro.tabs}
        heading={
          <SectionHeading
            id="neighborhoods-title"
            eyebrow={neighborhoodsIntro.eyebrow}
            title={neighborhoodsIntro.title}
            align="center"
          />
        }
        cta={
          <Button href={neighborhoodsIntro.cta.href} variant="turquoise" icon="arrow-right">
            {neighborhoodsIntro.cta.label}
          </Button>
        }
      />
    </section>
  );
}
