"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { TabBar, type TabId } from "@/components/tab-bar";
import { StatsContent } from "@/components/sheets/stats";
import { CollectionsContent } from "@/components/sheets/collections";
import { AddContent } from "@/components/sheets/add";

type SheetId = "stats" | "collections" | "add";

const sheetChrome =
  "data-[swipe-direction=down]:rounded-t-[1.75rem] data-[swipe-direction=down]:border-t-0 bg-background";

function Sheet({
  id,
  title,
  description,
  open,
  onOpenChange,
  children,
}: {
  id: SheetId;
  title: string;
  description: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent
        aria-describedby={undefined}
        className={sheetChrome}
        data-sheet={id}
      >
        <DrawerHeader className="px-5 pt-2 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="font-display text-2xl font-semibold tracking-tight">
            {title}
          </DrawerTitle>
          <DrawerDescription>{description}</DrawerDescription>
        </DrawerHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-5">
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [sheet, setSheet] = useState<SheetId | null>(null);

  const closeIfWas = (id: SheetId) => (open: boolean) =>
    setSheet((current) => (open ? id : current === id ? null : current));

  return (
    <div className="relative min-h-dvh">
      {/* the globe lives here, always mounted */}
      {children}

      <button
        type="button"
        aria-label="Add a place"
        onClick={() => setSheet("add")}
        className="fixed bottom-24 right-5 z-40 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-float transition-transform hover:scale-105 active:scale-95"
      >
        <Plus className="size-6" strokeWidth={2.5} aria-hidden />
      </button>

      <TabBar
        active={sheet === "add" ? "globe" : (sheet ?? "globe")}
        onSelect={(tab: TabId) => setSheet(tab === "globe" ? null : tab)}
      />

      <Sheet
        id="stats"
        title="Your numbers"
        description="They'll get big. Promise."
        open={sheet === "stats"}
        onOpenChange={closeIfWas("stats")}
      >
        <StatsContent />
      </Sheet>

      <Sheet
        id="collections"
        title="Collections"
        description="Badges you earn just by having been places."
        open={sheet === "collections"}
        onOpenChange={closeIfWas("collections")}
      >
        <CollectionsContent />
      </Sheet>

      <Sheet
        id="add"
        title="Add a place"
        description="Log a country or city in two taps."
        open={sheet === "add"}
        onOpenChange={closeIfWas("add")}
      >
        <AddContent />
      </Sheet>
    </div>
  );
}
