"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Search, Check, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import countries from "@/data/countries.json";
import { useMarks } from "@/lib/marks-store";

export function AddContent({ onPick }: { onPick: (iso2: string) => void }) {
  const [query, setQuery] = useState("");
  const { marks } = useMarks();
  const inputRef = useRef<HTMLInputElement>(null);

  // the drawer's focus management wins over autoFocus; claim focus once its
  // open animation settles
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 350);
    return () => clearTimeout(t);
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const starts = [];
    const includes = [];
    for (const c of countries) {
      const name = c.name.toLowerCase();
      if (name.startsWith(q)) starts.push(c);
      else if (name.includes(q)) includes.push(c);
    }
    return [...starts, ...includes].slice(0, 8);
  }, [query]);

  return (
    <div className="flex flex-col gap-4">
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <Input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a country…"
          className="h-12 rounded-full border-border bg-muted pl-11 text-base"
        />
      </div>
      {query.trim() === "" ? (
        <p className="px-1 text-sm text-muted-foreground">
          Type a country name — marking it takes one more tap.
        </p>
      ) : results.length === 0 ? (
        <p className="px-1 text-sm text-muted-foreground">
          Nothing matches &ldquo;{query.trim()}&rdquo; — try another spelling.
        </p>
      ) : (
        <ul className="flex flex-col">
          {results.map((c) => {
            const status = marks[c.iso2];
            return (
              <li key={c.iso2}>
                <button
                  type="button"
                  onClick={() => onPick(c.iso2)}
                  className="flex w-full items-center justify-between rounded-2xl px-4 py-3.5 text-left transition-colors hover:bg-muted"
                >
                  <span>
                    <span className="block font-medium">{c.name}</span>
                    <span className="block text-xs text-muted-foreground">
                      {c.continent}
                    </span>
                  </span>
                  {status === "visited" && (
                    <span className="flex size-7 items-center justify-center rounded-full bg-coral-tint text-coral">
                      <Check className="size-4" strokeWidth={2.5} aria-hidden />
                    </span>
                  )}
                  {status === "wishlist" && (
                    <span className="flex size-7 items-center justify-center rounded-full bg-amber-tint text-navy">
                      <Heart
                        className="size-4"
                        strokeWidth={2.5}
                        fill="currentColor"
                        aria-hidden
                      />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
