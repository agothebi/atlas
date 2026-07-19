"use client";

import { Earth, ChartColumn, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";

export type TabId = "globe" | "stats" | "collections";

const tabs = [
  { id: "globe", label: "Globe", icon: Earth },
  { id: "stats", label: "Stats", icon: ChartColumn },
  { id: "collections", label: "Collections", icon: Trophy },
] as const;

export function TabBar({
  active,
  onSelect,
}: {
  active: TabId;
  onSelect: (tab: TabId) => void;
}) {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-50 flex justify-center pb-[max(env(safe-area-inset-bottom),1rem)] pointer-events-none"
    >
      <div className="pointer-events-auto flex items-center gap-1 rounded-full bg-card p-1.5 shadow-float border border-border/60">
        {tabs.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelect(id)}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "flex min-w-[4.5rem] flex-col items-center gap-0.5 rounded-full px-4 py-2 text-[0.6875rem] font-medium transition-colors",
                isActive
                  ? "bg-blue-tint text-blue"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon
                className="size-5"
                strokeWidth={isActive ? 2.25 : 2}
                aria-hidden
              />
              {label}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
