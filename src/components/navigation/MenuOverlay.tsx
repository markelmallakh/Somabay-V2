"use client";

import { AnimatePresence, m } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import type { WeatherForecast } from "@/lib/weather";
import { cn } from "@/lib/utils";
import type { HeaderData, MenuItem, NavGroup } from "@/types/navigation";
import { getLenis } from "@/components/animations/SmoothScroll";
import { easeOutExpo } from "@/components/animations/easing";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { FooterWeather } from "./FooterWeather";
import { LanguageMenu } from "./LanguageMenu";
import { NavBadge } from "./NavBadge";

type MenuOverlayProps = {
  open: boolean;
  /** Phones: open straight into this section's sub-menu (from a header tab). */
  section?: string | null;
  /** For the weather pill at the foot of the phone menu. */
  forecast?: WeatherForecast | null;
  onClose: () => void;
  data: HeaderData;
  /** Viewport point of the menu button (kept for callers; the menu now simply fades in). */
  origin?: { x: number; y: number };
};

/** Each block fades in with a short rise, a beat after the one before. */
const rise = (order: number) => ({
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: easeOutExpo, delay: 0.12 + order * 0.03 },
});

/**
 * The site menu (V2). Desktop: a rounded light grey-blue panel inside the page padding that drops
 * in under the header (about half the screen, the page under a dark veil), every link in view at
 * once in six equal columns between hairlines. Phones: a full-screen sheet in two levels of large
 * rows. Not a native `<dialog>`, so the header can sit above it: Esc closes, the page behind is
 * made inert and scroll is locked while open.
 */
export function MenuOverlay({
  open,
  onClose,
  data,
  section = null,
  forecast = null,
}: MenuOverlayProps) {
  const sections = data.menu.filter((item) => item.groups);
  const singles = data.menu.filter((item) => !item.groups);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const lenis = getLenis();
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    const behind = [...document.querySelectorAll<HTMLElement>("main, [data-site-footer]")];
    behind.forEach((element) => (element.inert = true));
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const focus = window.setTimeout(() => panelRef.current?.focus({ preventScroll: true }), 450);
    return () => {
      lenis?.start();
      document.documentElement.style.overflow = "";
      behind.forEach((element) => (element.inert = false));
      window.removeEventListener("keydown", onKey);
      window.clearTimeout(focus);
    };
  }, [open, onClose]);

  // A group with its own sub-pages (Things To Do and its activities) becomes a column of its own,
  // right after the section it belongs to, which keeps its other pages.
  // What's Up Soma sits in the first column, under the single pages (desktop).
  const whatsUp = sections.find((item) => item.label === "What's Up Soma");
  const expanded: MenuItem[] = sections
    .filter((item) => item !== whatsUp)
    .flatMap((item) => {
      const nested = item.groups?.filter((group) => group.children) ?? [];
      if (!nested.length) return [item];
      return [
        { ...item, groups: item.groups?.filter((group) => !group.children) },
        ...nested.map((group) => ({
          label: group.label,
          href: group.href,
          image: item.image,
          groups: group.children,
          footerLink: {
            label: group.label === "Things To Do" ? "All things to do" : "View all",
            href: group.href,
          },
        })),
      ];
    });
  // Desktop, the first column: the single pages, What's Up Soma's pages, FAQs and Careers.
  const firstColumn = [
    ...singles.map((item) => ({ label: item.label, href: item.href })),
    ...(whatsUp?.groups ?? []).map((group) => ({ label: group.label, href: group.href })),
    ...data.utilityLinks,
  ];
  // Each section's turquoise "all" link, closing its column (Experience Somabay has none).
  const allLink = (item: MenuItem): { label: string; href: string } | null => {
    if (/book stay/i.test(item.label))
      return { label: "All stays", href: item.footerLink?.href ?? item.href };
    if (/things to do/i.test(item.label))
      return { label: "All things to do", href: item.footerLink?.href ?? item.href };
    if (/live at/i.test(item.label)) {
      const neighborhoods = item.groups?.find((group) => /neighborhood/i.test(group.label));
      return neighborhoods ? { label: "All neighborhoods", href: neighborhoods.href } : null;
    }
    if (/facilities/i.test(item.label))
      return { label: "All facilities", href: item.footerLink?.href ?? item.href };
    return null;
  };
  let order = 0;

  return (
    <AnimatePresence>
      {open ? (
        <m.div
          key="menu"
          id="site-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
          className="fixed inset-0 z-30"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, transition: { duration: 0.35, ease: "easeOut" } }}
          exit={{ opacity: 0, transition: { duration: 0.3, ease: "easeIn" } }}
        >
          {/* Desktop: the page stays in view under a dark veil; a click on it closes the menu. */}
          <button
            type="button"
            tabIndex={-1}
            aria-hidden
            onClick={onClose}
            className="absolute inset-0 hidden cursor-default bg-black/45 lg:block"
          />
          {/* The panel: full screen on phones; on desktop a rounded light grey-blue panel inside the
              page padding, dropping in under the header, as tall as its links. */}
          <m.div
            className="relative h-full bg-sand-100 text-ink lg:absolute lg:inset-x-gutter lg:top-[calc(var(--header-bar)+0.75rem)] lg:mx-auto lg:h-auto lg:max-w-[calc(var(--container-site)-2*var(--spacing-gutter))] lg:overflow-hidden lg:rounded-media lg:shadow-[0_40px_80px_-30px_rgb(0_0_0/0.5)]"
            initial={{ clipPath: "inset(0% 0% 100% 0%)" }}
            animate={{
              clipPath: "inset(0% 0% 0% 0%)",
              transition: { duration: 0.7, ease: easeOutExpo },
            }}
            exit={{
              clipPath: "inset(0% 0% 100% 0%)",
              transition: { duration: 0.35, ease: "easeIn" },
            }}
          >
            <div
              ref={panelRef}
              tabIndex={-1}
              className="mx-auto flex h-full max-w-site flex-col overflow-y-auto overscroll-contain px-gutter pt-(--header-bar) pb-8 outline-none lg:h-auto lg:max-h-[calc(100svh-var(--header-bar)-1.5rem)] lg:px-10 lg:pt-0 lg:pb-0"
            >
              {/* Phones and tablets: one column of large rows, sections folding open in place. */}
              <MobileMenu data={data} onNavigate={onClose} section={section} forecast={forecast} />

              {/* Desktop: every link in view at once, in six equal columns between hairlines: the
                single pages, What's Up Soma, FAQs and Careers; then the five sections, each
                closing with its turquoise "all" link. The hotline, email and calls to action run
                along the foot. */}
              <div className="hidden lg:block">
                <div className="grid grid-cols-6 divide-x divide-line py-10">
                  {/* The single pages under their own title, like the sections beside them. */}
                  <m.section {...rise(order++)} className="pr-5">
                    <h2 className="font-serif text-[1.0625rem] leading-[1.1] whitespace-nowrap">
                      Somabay
                    </h2>
                    <ul className="mt-4 flex flex-col gap-3">
                      {firstColumn.map((link) => (
                        <li key={link.href}>
                          <MenuLink href={link.href} onNavigate={onClose}>
                            {link.label}
                          </MenuLink>
                        </li>
                      ))}
                    </ul>
                  </m.section>

                  {expanded.map((item) => {
                    const all = allLink(item);
                    return (
                      <m.section key={item.label} {...rise(order++)} className="px-5 last:pr-0">
                        {/* Always one line. */}
                        <h2 className="font-serif text-[1.0625rem] leading-[1.1] whitespace-nowrap">
                          {item.label}
                        </h2>
                        <ul className="mt-4 flex flex-col gap-3">
                          {item.groups?.map((group) => (
                            <li key={group.href}>
                              <MenuLink href={group.href} onNavigate={onClose}>
                                {group.label}
                                {group.badge ? <NavBadge>{group.badge}</NavBadge> : null}
                              </MenuLink>
                            </li>
                          ))}
                          {all ? (
                            <li className="mt-1">
                              <Link
                                href={all.href}
                                onClick={onClose}
                                className="group inline-flex items-center gap-2 text-body-sm font-semibold text-turquoise transition-colors duration-500 hover:text-ink"
                              >
                                {all.label}
                                <Icon
                                  name="arrow-right"
                                  className="size-3.5 transition-transform duration-500 ease-out-expo group-hover:translate-x-1"
                                />
                              </Link>
                            </li>
                          ) : null}
                        </ul>
                      </m.section>
                    );
                  })}
                </div>

                {/* The foot, under a hairline: the hotline and email, large, side by side on the
                  left (the header's own hotline steps aside while the menu is open); Contact us
                  and the 360 tour on the right. */}
                <m.div
                  {...rise(order++)}
                  className="flex flex-wrap items-center gap-x-14 gap-y-4 border-t border-line py-6"
                >
                  {[
                    {
                      label: "Hotline",
                      value: siteConfig.contact.hotline,
                      href: siteConfig.contact.hotlineHref,
                      icon: "phone-solid" as const,
                    },
                    {
                      label: "Email",
                      value: siteConfig.contact.email,
                      href: `mailto:${siteConfig.contact.email}`,
                      icon: "mail-solid" as const,
                    },
                  ].map((contact) => (
                    <a
                      key={contact.label}
                      href={contact.href}
                      className="flex items-center gap-3 transition-colors duration-500 hover:text-turquoise"
                    >
                      {/* As tall as the label and the value together, so the three read as one block. */}
                      <Icon name={contact.icon} className="size-9 shrink-0 text-turquoise" />
                      <span className="flex flex-col">
                        <span className="text-body-2xs font-semibold tracking-[0.12em] text-slate uppercase">
                          {contact.label}
                        </span>
                        <span className="font-serif text-body-lg leading-tight">
                          {contact.value}
                        </span>
                      </span>
                    </a>
                  ))}
                  <div className="ml-auto flex items-center gap-3">
                    <Button href={data.actions.virtualTour.href} external variant="outline">
                      {data.actions.virtualTour.label}
                    </Button>
                    <Button
                      href={data.actions.contact.href}
                      variant="turquoise"
                      icon="arrow-up-right"
                      onClick={onClose}
                    >
                      {data.actions.contact.label}
                    </Button>
                  </div>
                </m.div>
              </div>
            </div>
          </m.div>
        </m.div>
      ) : null}
    </AnimatePresence>
  );
}

function MenuLink({
  href,
  onNavigate,
  strong,
  children,
}: {
  href: string;
  onNavigate: () => void;
  /** The first link of a list, set brighter (like the reference's lead link). */
  strong?: boolean;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "inline-flex items-center text-body-sm transition-colors duration-500 hover:text-turquoise",
        strong ? "font-semibold text-ink" : "text-slate",
      )}
    >
      {children}
    </Link>
  );
}

/**
 * The menu on phones and tablets, in two levels. The main list holds every page and section as a
 * 56px row on a hairline, in the header's order: single pages are plain rows; sections carry a
 * chevron and slide their own sub-menu in from the right, with a Back row to return. The page you
 * are on is marked in aqua. The calls to action, the weather, the language and the hotline
 * close the main list. A header tab opens the menu straight into its section.
 */
function MobileMenu({
  data,
  onNavigate,
  section,
  forecast,
}: {
  data: HeaderData;
  onNavigate: () => void;
  section: string | null;
  forecast: WeatherForecast | null;
}) {
  const pathname = usePathname();
  const isCurrent = (href: string) => href === pathname;
  const [openLabel, setOpenLabel] = useState<string | null>(section);
  // Which way the panels slide: into a section (1) or back to the main list (-1).
  const [direction, setDirection] = useState(1);
  const opened = data.menu.find((item) => item.label === openLabel && item.groups);

  const enter = (label: string) => {
    setDirection(1);
    setOpenLabel(label);
  };
  const back = () => {
    setDirection(-1);
    setOpenLabel(null);
  };

  const row =
    "flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left font-serif text-[1.375rem] leading-[1.2] transition-colors active:text-turquoise";
  const slide = {
    initial: (dir: number) => ({ x: dir > 0 ? "100%" : "-30%", opacity: 0 }),
    animate: { x: "0%", opacity: 1 },
    exit: (dir: number) => ({ x: dir > 0 ? "-30%" : "100%", opacity: 0 }),
  };

  return (
    <div className="relative flex min-h-full flex-col overflow-x-clip lg:hidden">
      <AnimatePresence mode="popLayout" initial={false} custom={direction}>
        {opened?.groups ? (
          <m.nav
            key={opened.label}
            aria-label={opened.label}
            custom={direction}
            variants={slide}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.55, ease: easeOutExpo }}
            className="flex flex-col"
          >
            <button
              type="button"
              onClick={back}
              className="flex min-h-12 items-center gap-2 border-t border-line text-body-xs font-semibold tracking-[0.12em] text-slate uppercase transition-colors active:text-turquoise"
            >
              <Icon name="arrow-right" className="size-4 rotate-180" />
              Main menu
            </button>
            <p className="border-t border-line pt-5 pb-3 font-serif text-heading-4 text-ink">
              {opened.label}
            </p>
            <ul>
              {opened.groups.map((group: NavGroup, index) => (
                <m.li
                  key={group.href + group.label}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: easeOutExpo, delay: 0.12 + index * 0.04 }}
                  className="border-b border-line"
                >
                  <div className="flex items-center justify-between gap-4">
                    <Link
                      href={group.href}
                      onClick={onNavigate}
                      aria-current={isCurrent(group.href) ? "page" : undefined}
                      className={cn(
                        "flex min-h-13 items-center gap-2 text-body-lg text-ink transition-colors active:text-turquoise",
                        isCurrent(group.href) && "text-turquoise",
                      )}
                    >
                      {isCurrent(group.href) ? (
                        <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-turquoise" />
                      ) : null}
                      {group.label}
                      {group.badge ? <NavBadge className="ml-0">{group.badge}</NavBadge> : null}
                    </Link>
                    {/* A group with its own pages (Things To Do) links to its overview. */}
                    {group.children ? (
                      <Link
                        href={group.href}
                        onClick={onNavigate}
                        aria-label={`View all ${group.label}`}
                        className="inline-flex min-h-11 shrink-0 items-center gap-1.5 text-body-xs font-semibold tracking-[0.08em] text-ink/80 uppercase transition-colors active:text-turquoise"
                      >
                        View all
                        <Icon name="arrow-right" className="size-3.5" />
                      </Link>
                    ) : null}
                  </div>
                  {group.children ? (
                    // Nested pages (the activities) as a compact two-column list.
                    <ul className="mb-3 grid grid-cols-2 gap-x-4 border-l border-line pl-4">
                      {group.children.map((child) => (
                        <li key={child.href}>
                          <Link
                            href={child.href}
                            onClick={onNavigate}
                            aria-current={isCurrent(child.href) ? "page" : undefined}
                            className={cn(
                              "flex min-h-10 items-center text-body-sm text-slate transition-colors active:text-turquoise",
                              isCurrent(child.href) && "text-turquoise",
                            )}
                          >
                            {child.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </m.li>
              ))}
            </ul>
            {opened.footerLink ? (
              <Link
                href={opened.footerLink.href}
                onClick={onNavigate}
                className="eyebrow mt-4 inline-flex min-h-11 items-center gap-2 self-start text-ink"
              >
                {opened.footerLink.label}
                <Icon name="arrow-right" className="size-4" />
              </Link>
            ) : null}
          </m.nav>
        ) : (
          <m.div
            key="main"
            custom={direction}
            variants={slide}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.55, ease: easeOutExpo }}
            className="flex min-h-full flex-1 flex-col"
          >
            <nav aria-label="Site menu" className="border-t border-line">
              <ul>
                {data.menu.map((item, index) => (
                  <m.li key={item.label} {...rise(index)} className="border-b border-line">
                    {item.groups ? (
                      <button
                        type="button"
                        aria-haspopup="true"
                        onClick={() => enter(item.label)}
                        className={row}
                      >
                        {item.label}
                        <Icon name="chevron-right" className="size-5 shrink-0 opacity-70" />
                      </button>
                    ) : (
                      // A page with no sub-pages: a plain row, no arrow.
                      <Link
                        href={item.href}
                        onClick={onNavigate}
                        aria-current={isCurrent(item.href) ? "page" : undefined}
                        className={cn(row, isCurrent(item.href) && "text-turquoise")}
                      >
                        {item.label}
                      </Link>
                    )}
                  </m.li>
                ))}
              </ul>
            </nav>

            <m.div {...rise(data.menu.length)} className="mt-auto grid gap-4 pt-8">
              <div className="grid gap-2.5">
                <Button
                  href={data.actions.contact.href}
                  variant="turquoise"
                  icon="arrow-up-right"
                  onClick={onNavigate}
                  className="w-full"
                >
                  {data.actions.contact.label}
                </Button>
                <Button
                  href={data.actions.virtualTour.href}
                  external
                  variant="outline"
                  icon="cube"
                  iconPosition="start"
                  className="w-full"
                >
                  {data.actions.virtualTour.label}
                </Button>
                {/* FAQs and Careers, small, side by side under the buttons. */}
                <ul className="mt-1 flex justify-center gap-x-8">
                  {data.utilityLinks.map((link) => (
                    <li key={link.href}>
                      <Link
                        href={link.href}
                        onClick={onNavigate}
                        className="text-body-sm tracking-[0.04em] text-slate uppercase active:text-turquoise"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              {/* One full-width row: the weather, the language and the hotline in equal cells,
                  with hairlines above and below and between them (no buttons' borders). */}
              <div className="grid grid-cols-3 divide-x divide-line border-y border-line">
                {forecast ? <FooterWeather forecast={forecast} short bare /> : <span aria-hidden />}
                <LanguageMenu variant="pill" placement="above" bare />
                <a
                  href={siteConfig.contact.hotlineHref}
                  className="flex min-h-11 items-center justify-center gap-2 text-body-xs font-semibold text-ink tabular-nums transition-opacity hover:opacity-75"
                >
                  <Icon name="phone-solid" className="size-3.5 text-turquoise" />
                  <span className="sr-only">Hotline </span>
                  {siteConfig.contact.hotline}
                </a>
              </div>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </div>
  );
}
