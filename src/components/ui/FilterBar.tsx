"use client";

import { AnimatePresence, m } from "framer-motion";
import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { easeOutExpo } from "@/components/animations/easing";
import type { FilterGroup, FilterState } from "./FilterPanel";
import { Icon } from "./Icon";
import { OptionTag } from "./OptionTag";

type FilterBarProps = {
  groups: FilterGroup[];
  value: FilterState;
  onChange: (value: FilterState) => void;
  className?: string;
};

/**
 * Filters in one horizontal row (V2, from `md`): each group is a white pill ("Type", "Stars",
 * "Theme") with how many of its options are on; it opens a small white popover of option chips
 * under it. "Clear all" appears once anything is chosen. The results get the full width, with no
 * sidebar. Phones keep the bottom sheet (`MobileFilters`).
 */
export function FilterBar({ groups, value, onChange, className }: FilterBarProps) {
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const baseId = useId();
  const total = Object.values(value).reduce((sum, selected) => sum + selected.length, 0);

  // Close on a click outside the bar, or Escape.
  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
    };
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const toggle = (group: string, option: string) => {
    const selected = value[group] ?? [];
    onChange({
      ...value,
      [group]: selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option],
    });
  };

  return (
    <div ref={root} className={cn("flex flex-wrap items-center gap-2", className)}>
      {groups.map((group) => {
        const count = value[group.id]?.length ?? 0;
        const expanded = open === group.id;
        const panelId = `${baseId}-${group.id}`;
        return (
          <div key={group.id} className="relative">
            <button
              type="button"
              aria-expanded={expanded}
              aria-controls={panelId}
              onClick={() => setOpen(expanded ? null : group.id)}
              className={cn(
                "flex min-h-11 items-center gap-2 rounded-full pr-3.5 pl-5 text-body-xs font-semibold tracking-[0.06em] uppercase transition-[background-color,color,box-shadow] duration-500",
                expanded || count
                  ? "bg-white text-ink shadow-[0_2px_10px_-2px_rgb(29_31_34/0.15)]"
                  : "bg-white text-slate hover:text-ink",
              )}
            >
              {group.label}
              {count ? (
                <span className="grid size-5 place-items-center rounded-full bg-deep text-[0.6875rem] text-white tabular-nums">
                  {count}
                </span>
              ) : null}
              <Icon
                name="chevron-down"
                className={cn(
                  "size-4 text-turquoise transition-transform duration-500 ease-out-expo",
                  expanded && "rotate-180",
                )}
              />
            </button>
            <AnimatePresence>
              {expanded ? (
                <m.div
                  id={panelId}
                  role="group"
                  aria-label={group.label}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.4, ease: easeOutExpo }}
                  className="absolute top-full left-0 z-30 mt-2 w-max max-w-[24rem] rounded-card bg-white p-3 shadow-float"
                >
                  <div className="flex flex-wrap gap-2">
                    {group.options.map((option) => (
                      <OptionTag
                        key={option.value}
                        id={`${panelId}-${option.value}`}
                        checked={value[group.id]?.includes(option.value) ?? false}
                        onChange={() => toggle(group.id, option.value)}
                      >
                        {option.label}
                      </OptionTag>
                    ))}
                  </div>
                </m.div>
              ) : null}
            </AnimatePresence>
          </div>
        );
      })}
      <AnimatePresence>
        {total ? (
          <m.button
            type="button"
            onClick={() => onChange({})}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -8 }}
            transition={{ duration: 0.4, ease: easeOutExpo }}
            className="flex min-h-11 items-center gap-1.5 px-3 text-body-xs font-semibold tracking-[0.06em] text-turquoise uppercase transition-colors hover:text-ink"
          >
            <Icon name="close" className="size-3.5" />
            Clear all
          </m.button>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
