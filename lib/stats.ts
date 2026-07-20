import countries from "@/data/countries.json";
import type { Marks } from "@/lib/marks-store";

export const CONTINENTS = [
  "Africa",
  "Asia",
  "Europe",
  "North America",
  "Oceania",
  "South America",
  "Antarctica",
] as const;

export type Continent = (typeof CONTINENTS)[number];

const RANKS: { name: string; min: number }[] = [
  { name: "Homebody", min: 0 },
  { name: "Daytripper", min: 1 },
  { name: "Wanderer", min: 5 },
  { name: "Explorer", min: 10 },
  { name: "Globetrotter", min: 20 },
  { name: "Pathfinder", min: 35 },
  { name: "Voyager", min: 60 },
  { name: "Legend", min: 100 },
];

const totalPop = countries.reduce((sum, c) => sum + (c.pop ?? 0), 0);

export const TOTAL_COUNTRIES = countries.length;

export function computeStats(marks: Marks) {
  const visited = countries.filter((c) => marks[c.iso2] === "visited");
  const wishlist = countries.filter((c) => marks[c.iso2] === "wishlist");

  const visitedContinents = new Set<Continent>();
  let visitedPop = 0;
  for (const c of visited) {
    if ((CONTINENTS as readonly string[]).includes(c.continent)) {
      visitedContinents.add(c.continent as Continent);
    }
    visitedPop += c.pop ?? 0;
  }

  const count = visited.length;
  const rankIndex = RANKS.findLastIndex((r) => count >= r.min);
  const rank = RANKS[rankIndex];
  const nextRank = RANKS[rankIndex + 1] ?? null;

  return {
    count,
    total: TOTAL_COUNTRIES,
    worldPercent: (count / TOTAL_COUNTRIES) * 100,
    wishlistCount: wishlist.length,
    visitedContinents,
    continentCount: visitedContinents.size,
    populationPercent: totalPop > 0 ? (visitedPop / totalPop) * 100 : 0,
    rank: rank.name,
    nextRank: nextRank
      ? { name: nextRank.name, needed: nextRank.min - count }
      : null,
    rankProgress: nextRank
      ? (count - rank.min) / (nextRank.min - rank.min)
      : 1,
  };
}
