"use client";

import { useEffect, useMemo, useState } from "react";
import type { Continent } from "@/lib/stats";
import type { CountryFeature } from "@/lib/geo";

// continent fill colors when visited (brand palette, flat)
const CONTINENT_COLORS: Record<string, string> = {
  Africa: "#ffb454",
  Asia: "#ff5a5f",
  Europe: "#2596be",
  "North America": "#2fbf9b",
  "South America": "#e0655c",
  Oceania: "#7c6bd6",
  Antarctica: "#9db8c9",
};

const UNVISITED = "#e4edf2";

function project([lng, lat]: number[]): [number, number] {
  return [(lng + 180) / 2, (90 - lat) / 2]; // 180 x 90 viewBox
}

function featurePath(f: CountryFeature): string {
  const polys = (
    f.geometry.type === "Polygon"
      ? [f.geometry.coordinates]
      : f.geometry.coordinates
  ) as number[][][][];
  let d = "";
  for (const poly of polys) {
    for (const ring of poly) {
      ring.forEach((pt, i) => {
        const [x, y] = project(pt);
        d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`;
      });
      d += "Z";
    }
  }
  return d;
}

/**
 * Flat SVG world map with visited continents filled in their own color.
 * Built from the same GeoJSON the globe uses (served from browser cache).
 */
export function WorldMiniMap({
  visitedContinents,
}: {
  visitedContinents: Set<Continent>;
}) {
  const [features, setFeatures] = useState<CountryFeature[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/countries.geojson")
      .then((r) => r.json())
      .then((geo) => {
        if (!cancelled) setFeatures(geo.features);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const byContinent = useMemo(() => {
    const groups = new Map<string, string>();
    for (const f of features) {
      const prev = groups.get(f.properties.continent) ?? "";
      groups.set(f.properties.continent, prev + featurePath(f));
    }
    return [...groups.entries()];
  }, [features]);

  if (features.length === 0) {
    return <div className="h-24 w-full animate-pulse rounded-2xl bg-muted" />;
  }

  return (
    <svg
      viewBox="0 0 180 90"
      className="w-full"
      role="img"
      aria-label="World map of visited continents"
    >
      {byContinent.map(([continent, d]) => {
        const visited = visitedContinents.has(continent as Continent);
        const fill = visited
          ? (CONTINENT_COLORS[continent] ?? UNVISITED)
          : UNVISITED;
        return (
          <path
            key={continent}
            d={d}
            fill={fill}
            stroke={fill}
            strokeWidth={0.6}
            strokeLinejoin="round"
          />
        );
      })}
    </svg>
  );
}
