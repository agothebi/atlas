"use client";

import { useMemo } from "react";
import { useMarks } from "@/lib/marks-store";
import { computeStats } from "@/lib/stats";
import { CountUp } from "@/components/stats/count-up";
import { WorldMiniMap } from "@/components/stats/world-mini-map";
import countries from "@/data/countries.json";
import { cn } from "@/lib/utils";

function Tile({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-3xl bg-card p-6 shadow-soft border border-border/60",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** One dot per country — the collection at a glance. */
function CountryDots({ marks }: { marks: Record<string, string> }) {
  return (
    <div className="mt-5 flex flex-wrap gap-[5px]" aria-hidden>
      {countries.map((c) => {
        const status = marks[c.iso2];
        return (
          <span
            key={c.iso2}
            className={cn(
              "size-[7px] rounded-full transition-colors",
              status === "visited"
                ? "bg-coral"
                : status === "wishlist"
                  ? "bg-amber"
                  : "bg-cloud",
            )}
          />
        );
      })}
    </div>
  );
}

/** 10×10 grid of "people" — filled cells ≈ % of world population met. */
function PopulationGrid({ percent }: { percent: number }) {
  const filled = Math.round(percent);
  return (
    <div className="mt-5 grid w-fit grid-cols-10 gap-[5px]" aria-hidden>
      {Array.from({ length: 100 }, (_, i) => (
        <span
          key={i}
          className={cn(
            "size-[9px] rounded-full",
            i < filled ? "bg-mint" : "bg-cloud",
          )}
        />
      ))}
    </div>
  );
}

export function StatsContent() {
  const { marks } = useMarks();
  const stats = useMemo(() => computeStats(marks), [marks]);
  const empty = stats.count === 0;

  return (
    <div className="flex flex-col gap-4 pb-2">
      {/* countries hero */}
      <Tile>
        <div className="flex items-end justify-between">
          <div>
            <CountUp
              target={stats.count}
              className="font-display text-6xl font-semibold tracking-tight text-coral"
            />
            <p className="mt-1 text-sm font-medium text-muted-foreground">
              {empty
                ? "countries · your story starts with one tap"
                : `of ${stats.total} countries & territories`}
            </p>
          </div>
          {stats.wishlistCount > 0 && (
            <span className="rounded-full bg-amber-tint px-3 py-1.5 text-xs font-semibold text-navy">
              +{stats.wishlistCount} wishlisted
            </span>
          )}
        </div>
        <CountryDots marks={marks} />
      </Tile>

      {/* continents */}
      <Tile>
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-medium text-muted-foreground">
            Continents
          </p>
          <p className="font-display text-2xl font-semibold">
            <CountUp target={stats.continentCount} />
            <span className="text-muted-foreground/70"> / 7</span>
          </p>
        </div>
        <div className="mt-4">
          <WorldMiniMap visitedContinents={stats.visitedContinents} />
        </div>
        {empty && (
          <p className="mt-3 text-sm text-muted-foreground">
            The map fills in color as you go.
          </p>
        )}
      </Tile>

      {/* population */}
      <Tile>
        <div className="flex items-baseline justify-between">
          <p className="text-sm font-medium text-muted-foreground">
            Humanity met
          </p>
          <p className="font-display text-2xl font-semibold text-mint">
            <CountUp
              target={stats.populationPercent}
              decimals={stats.populationPercent < 10 ? 1 : 0}
              suffix="%"
            />
          </p>
        </div>
        <PopulationGrid percent={stats.populationPercent} />
        <p className="mt-3 text-sm text-muted-foreground">
          {empty
            ? "Share of the world's population living in countries you've seen."
            : "of the world's population lives in countries you've been to."}
        </p>
      </Tile>

      {/* traveler rank */}
      <Tile>
        <p className="text-sm font-medium text-muted-foreground">
          Traveler rank
        </p>
        <p className="mt-1 font-display text-3xl font-semibold text-blue">
          {stats.rank}
        </p>
        {stats.nextRank && (
          <>
            <div className="mt-4 h-2.5 overflow-hidden rounded-full bg-cloud">
              <div
                className="h-full rounded-full bg-blue transition-[width] duration-700 ease-out"
                style={{ width: `${Math.max(4, stats.rankProgress * 100)}%` }}
              />
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {stats.nextRank.needed}{" "}
              {stats.nextRank.needed === 1 ? "country" : "countries"} to{" "}
              <span className="font-medium text-foreground">
                {stats.nextRank.name}
              </span>
            </p>
          </>
        )}
      </Tile>
    </div>
  );
}
