import { neighborhoodsIntro } from "@/content/home";
import { routes } from "@/config/routes";
import { activityDetails, experienceGrid } from "@/content/things-to-do";
import { Container } from "@/components/layout/Container";
import { Section } from "@/components/layout/Section";
import { Reveal } from "@/components/animations/Reveal";
import { IndexShowcase } from "@/components/sections/shared/IndexShowcase";

/**
 * The activities as a V2 index (the overview sits in the hero above): every activity's name in
 * large condensed type beside one large photo of the chosen one, with its summary and Discover.
 */
export function ExperienceGrid() {
  const items = experienceGrid.flatMap((slug) =>
    activityDetails.filter((item) => item.slug === slug),
  );
  return (
    <Section tone="white" aria-label="Things to do">
      <Container>
        <Reveal>
          <IndexShowcase
            items={items.map((item) => ({
              key: item.slug,
              name: item.title,
              summary: item.summary,
              image: item.card,
              href: routes.activity(item.slug),
            }))}
            ctaLabel={neighborhoodsIntro.cardCta}
          />
        </Reveal>
      </Container>
    </Section>
  );
}
