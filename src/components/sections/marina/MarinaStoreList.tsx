"use client";

import { useState } from "react";
import type { DirectoryItem } from "@/types/content";
import { RevealGroup, RevealItem } from "@/components/animations/Reveal";
import { DetailDrawer } from "@/components/directory/DetailDrawer";
import { VENUE_ROW, VENUE_TILE_WIDTH, VenueTile } from "@/components/directory/VenueTile";
import { cn } from "@/lib/utils";

/**
 * Marina shops as venue tiles, three to a row on desktop with a short last row centred. Each tile
 * opens the shared detail drawer, which steps through the whole list.
 */
export function MarinaStoreList({ items }: { items: DirectoryItem[] }) {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <>
      <RevealGroup as="ul" className={VENUE_ROW}>
        {items.map((item, index) => (
          <RevealItem as="li" key={item.id} className={cn("flex", VENUE_TILE_WIDTH)}>
            <VenueTile item={item} onOpen={() => setOpen(index)} />
          </RevealItem>
        ))}
      </RevealGroup>
      <DetailDrawer items={items} index={open} onClose={() => setOpen(null)} onNavigate={setOpen} />
    </>
  );
}
