"use client";

import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { UserButton } from "@clerk/nextjs";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
} from "@/components/ui/drawer";
import { TabBar, type TabId } from "@/components/tab-bar";
import { Starfield } from "@/components/starfield";
import { GlobeScene } from "@/components/globe/globe-scene";
import { StatsContent } from "@/components/sheets/stats";
import { CollectionsContent } from "@/components/sheets/collections";
import { AddContent } from "@/components/sheets/add";
import { CountryContent } from "@/components/sheets/country";
import { MarksProvider, type Marks } from "@/lib/marks-store";
import { cn } from "@/lib/utils";
import countries from "@/data/countries.json";

type SheetId = "stats" | "collections" | "add";

const sheetChrome =
  "data-[swipe-direction=down]:rounded-t-[1.75rem] data-[swipe-direction=down]:border-t-0 bg-background sm:max-w-md sm:mx-auto";

function Sheet({
  title,
  description,
  open,
  onOpenChange,
  tall = false,
  children,
}: {
  title: string;
  description?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** fixed height — content changes never resize the sheet (e.g. search) */
  tall?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
      <DrawerContent className={cn(sheetChrome, tall && "h-[72dvh]")}>
        <DrawerHeader className="px-5 pt-2 text-left group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle className="font-display text-2xl font-semibold tracking-tight">
            {title}
          </DrawerTitle>
          {description ? (
            <DrawerDescription>{description}</DrawerDescription>
          ) : (
            <DrawerDescription className="sr-only">{title}</DrawerDescription>
          )}
        </DrawerHeader>
        <div
          className="min-h-0 flex-1 overflow-y-auto px-5 pb-[max(env(safe-area-inset-bottom),1.5rem)] pt-5"
          // swipe-to-dismiss must belong to the handle/header only; gestures
          // that start in the content area are for scrolling, full stop
          onPointerDownCapture={(e) => e.stopPropagation()}
          onTouchStartCapture={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      </DrawerContent>
    </Drawer>
  );
}

export function AppShell({ initialMarks }: { initialMarks: Marks }) {
  const [sheet, setSheet] = useState<SheetId | null>(null);
  const [selected, setSelected] = useState<string | null>(null);

  const selectedCountry = useMemo(
    () => countries.find((c) => c.iso2 === selected) ?? null,
    [selected],
  );

  const closeIfWas = (id: SheetId) => (open: boolean) =>
    setSheet((current) => (open ? id : current === id ? null : current));

  // switching from an open sheet to the country sheet must wait out the
  // in-flight click, or the new sheet reads it as an outside-press and
  // instantly dismisses itself (same mechanism as globe taps)
  const jumpToCountry = (iso2: string) => {
    setSheet(null);
    setTimeout(() => setSelected(iso2), 0);
  };

  return (
    <MarksProvider initialMarks={initialMarks}>
      <div className="relative min-h-dvh bg-space">
        <Starfield />
        <GlobeScene
          onCountryTap={setSelected}
          paused={sheet !== null || selected !== null}
        />

        {/* top bar */}
        <header className="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-between px-5 pt-[max(env(safe-area-inset-top),1.25rem)]">
          <span className="font-display text-xl font-semibold tracking-tight text-white">
            Atlas
          </span>
          <div className="pointer-events-auto">
            <UserButton
              appearance={{
                elements: { avatarBox: "size-9 ring-2 ring-white/20" },
              }}
            />
          </div>
        </header>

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
          title="Your numbers"
          description="They'll get big. Promise."
          open={sheet === "stats"}
          onOpenChange={closeIfWas("stats")}
        >
          <StatsContent onPickCountry={jumpToCountry} />
        </Sheet>

        <Sheet
          title="Collections"
          description="Badges you earn just by having been places."
          open={sheet === "collections"}
          onOpenChange={closeIfWas("collections")}
        >
          <CollectionsContent />
        </Sheet>

        <Sheet
          title="Add a place"
          description="Log a country in two taps."
          open={sheet === "add"}
          onOpenChange={closeIfWas("add")}
          tall
        >
          <AddContent onPick={jumpToCountry} />
        </Sheet>

        <Sheet
          title={selectedCountry?.name ?? ""}
          description={selectedCountry?.continent}
          open={selected !== null}
          onOpenChange={(open) => {
            if (!open) setSelected(null);
          }}
        >
          {selectedCountry && (
            <CountryContent
              iso2={selectedCountry.iso2}
              name={selectedCountry.name}
              onDone={() => setSelected(null)}
            />
          )}
        </Sheet>
      </div>
    </MarksProvider>
  );
}
