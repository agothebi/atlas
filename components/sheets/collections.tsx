import { Landmark, Compass, Orbit } from "lucide-react";

const previewCollections = [
  {
    title: "Seven Wonders",
    caption: "Machu Picchu, Petra, the Taj… collect all seven",
    icon: Landmark,
    tone: "bg-amber-tint text-amber",
  },
  {
    title: "All 7 continents",
    caption: "Antarctica counts. Penguins are witnesses",
    icon: Compass,
    tone: "bg-blue-tint text-blue",
  },
  {
    title: "Both hemispheres",
    caption: "Cross the equator and this one's yours",
    icon: Orbit,
    tone: "bg-mint-tint text-mint",
  },
] as const;

export function CollectionsContent() {
  return (
    <div className="flex flex-col gap-4">
      {previewCollections.map((c) => (
        <div
          key={c.title}
          className="flex items-center gap-4 rounded-3xl bg-card p-5 shadow-soft border border-border/60"
        >
          <div
            className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${c.tone}`}
          >
            <c.icon className="size-6" strokeWidth={2} aria-hidden />
          </div>
          <div>
            <h3 className="font-display text-base font-semibold">{c.title}</h3>
            <p className="mt-0.5 text-sm text-muted-foreground">{c.caption}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
