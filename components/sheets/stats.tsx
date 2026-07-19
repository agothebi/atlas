const previewTiles = [
  {
    label: "Countries",
    value: "0",
    caption: "of 195 · your story starts with one tap",
    tone: "bg-coral-tint text-coral",
  },
  {
    label: "Continents",
    value: "0",
    caption: "of 7 · the map here will fill in color",
    tone: "bg-blue-tint text-blue",
  },
  {
    label: "World unlocked",
    value: "0%",
    caption: "every country adds a slice of Earth",
    tone: "bg-amber-tint text-amber",
  },
] as const;

export function StatsContent() {
  return (
    <div className="flex flex-col gap-4">
      {previewTiles.map((tile) => (
        <div
          key={tile.label}
          className="rounded-3xl bg-card p-6 shadow-soft border border-border/60"
        >
          <div className="flex items-baseline justify-between">
            <span className="text-sm font-medium text-muted-foreground">
              {tile.label}
            </span>
            <span
              className={`rounded-full px-3 py-1 font-display text-2xl font-semibold ${tile.tone}`}
            >
              {tile.value}
            </span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">{tile.caption}</p>
        </div>
      ))}
    </div>
  );
}
