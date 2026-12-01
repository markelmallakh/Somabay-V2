# Somabay V2 — style guide

The rules the homepage established, for redesigning every other page. When a page and this guide
disagree, the guide wins; when the guide is silent, copy what the homepage does.

## Mood

Modern, calm and luxurious: big photography, few colours, bold condensed headlines, generous but
not wasteful space, rounded corners, slow eased motion. One idea per section.

## Colour

| Role           | Token            | Value                     | Use                                                     |
| -------------- | ---------------- | ------------------------- | ------------------------------------------------------- |
| Page ground    | `bg-white`       | #ffffff                   | Default section background                              |
| Pale ground    | `bg-sand-100`    | #eef2f6 (light grey-blue) | Alternate sections, panels on white, chips/pills tracks |
| Deep ground    | `bg-deep`        | #082e30 (dark turquoise)  | Dark sections, badges, footer (with the mesh gradient)  |
| Ink            | `text-ink`       | #1d1f22                   | Headlines and body on light                             |
| Secondary text | `text-slate`     | #5c6a7c                   | Paragraphs, meta                                        |
| Accent         | `text-turquoise` | #146a6d                   | Small labels, icons, links on light                     |
| Hover / action | `bg-aqua`        | #00b2ba                   | Primary CTA on light, every hover fill                  |
| Dark CTA       | `bg-navy`        | #2b2e33 (dark grey)       | Secondary solid CTA                                     |
| Stars          | `bg-star`        | #ffc222                   | Star ratings only (`StarChip`)                          |
| Hairlines      | `border-line`    | #d8e0e8                   | Dividers on light; `border-white/15` on dark            |

- Alternate white and pale grey-blue sections; two adjacent pale sections collapse their padding.
- Dark sections are photos under a black/deep veil, or `bg-deep` with the turquoise mesh.
- Never use yellow, orange or old navy backgrounds. Turquoise is an accent, not a fill (except CTAs).

## Type

- Headlines (`h1`–`h4`, `.font-serif`): Avenir Next Condensed Bold, UPPERCASE (automatic).
  Scale: `text-heading-1` … `text-heading-6`. Split long titles into two deliberate lines.
- Eyebrow: `<Eyebrow>` above a headline (small, tracked, uppercase).
- Body: DM Sans. `text-body-md` for paragraphs, `text-body-sm`/`text-body-xs` for meta.
- Large figures (prices, counts, stats): `font-serif` with `tabular-nums`.

## Shape

- Radii: `rounded-md` (1rem) small media and inner cards; `rounded-card` (1.25rem) cards;
  `rounded-media` (1.75rem) large photos and panels; `rounded-full` pills, chips, CTAs.
- Inner radius = outer radius − padding (concentric) when a card holds a photo.
- Hero heights: full screen (`h-svh`) for the homepage and big landing pages; the **half height
  hero** (`h-hero-half`: 72svh, at least 30rem) for inner pages, so content or a floating card
  shows in the first view. Full-bleed heroes have no radius. Large photo cards inside the page padding use `rounded-media`.
- Prefer soft shadows on floating cards (`shadow-float`, or the card shadow on photos); no borders on
  chips that are not selected.

## Layout and spacing

- `Container` (max width + gutter) for everything except full-bleed photo sections.
- Sections: `py-section`. Heading row: title left, paragraph + CTA right (`HeadingRow`), or centred
  for short intros.
- Prefer layouts that stay one screen tall however much content there is: spotlights with chips,
  index lists beside a photo, tabs/segmented controls, horizontal rows with arrows. Avoid endless
  vertical lists of cards.

## Components to reuse

- CTA: `Button` (pill label + round arrow chip), four looks only: `turquoise` (main action on
  light), `primary` (dark grey, second action on light), `light` (white, on photos/dark) and
  `outline` / `outline-light` (quiet bordered pill, never with a chip; the Button drops it).
- `ArrowChip`, `StarChip`, `PriceFrom`, `Eyebrow`, `PhotoCard`, `FeaturePanel`, `ContactCta`.
- Segmented control: `bg-sand-100 p-1` track, selected chip a white pill with a soft shadow, count
  badge inside.
- Chips on photos: glass (`bg-white/10 backdrop-blur-md`), selected solid white; no border.
- Badges: on light `bg-sand-100 text-ink`; on photos `bg-deep/70 text-white backdrop-blur-md`;
  small, tracked, uppercase.
- Prev/next arrow buttons are soft squares (`rounded-md`, 1rem corners), never circles: bordered
  on white, white or glass on photos (the homepage stays spotlight keeps bare chevrons).
- Spotlight pattern: `HotelsShowcase`. Index pattern: `NeighborhoodsIndex`. Panel pattern:
  `FeaturePanel`. Saved deck: `StackingCards`.

## Motion

- Ease-out-expo for entrances; ease-in-out-quart for photo cross-fades (`photo-fade`).
- Entrances: rise (`animate-rise` / `Reveal`), image reveals (`ImageReveal`), never bouncy.
- Hover: colour fills to aqua in 500 ms; arrows slide; photos may zoom slowly (1.6 s) inside cards.
- No dimming or zooming of a whole card on hover. Respect `prefers-reduced-motion`.
- Pinned/scrubbed sections must not jump: content above them may change height (ScrollTrigger
  re-measures automatically, see `SmoothScroll`).

## Demo mode

`siteConfig.homepageOnly` blocks every link off the homepage for the client demo. Turn it off when
the inner pages are ready to be shown.
