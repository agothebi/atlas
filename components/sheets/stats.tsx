"use client";

import { useMemo } from "react";
/* eslint-disable @next/next/no-img-element -- tiny local SVG flags, next/image adds nothing */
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

function FlagChip({
  iso2,
  name,
  tone,
  onClick,
}: {
  iso2: string;
  name: string;
  tone: "visited" | "wishlist";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={name}
      aria-label={name}
      className={cn(
        "rounded-full transition-transform hover:scale-110 active:scale-95",
        tone === "wishlist" && "ring-2 ring-amber ring-offset-2 ring-offset-card",
      )}
    >
      <img
        src={`/flags/${iso2.toLowerCase()}.svg`}
        alt=""
        width={36}
        height={36}
        loading="lazy"
        className="size-9 rounded-full"
      />
    </button>
  );
}

export function StatsContent({
  onPickCountry,
}: {
  onPickCountry: (iso2: string) => void;
}) {
  const { marks } = useMarks();
  const stats = useMemo(() => computeStats(marks), [marks]);
  const empty = stats.count === 0;

  const { visited, wishlisted } = useMemo(() => {
    return {
      visited: countries.filter((c) => marks[c.iso2] === "visited"),
      wishlisted: countries.filter((c) => marks[c.iso2] === "wishlist"),
    };
  }, [marks]);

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

      {/* the collection — tappable flags */}
      {(visited.length > 0 || wishlisted.length > 0) && (
        <Tile>
          <p className="text-sm font-medium text-muted-foreground">
            Your countries
          </p>
          {visited.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {visited.map((c) => (
                <FlagChip
                  key={c.iso2}
                  iso2={c.iso2}
                  name={c.name}
                  tone="visited"
                  onClick={() => onPickCountry(c.iso2)}
                />
              ))}
            </div>
          )}
          {wishlisted.length > 0 && (
            <>
              <p className="mt-5 text-sm font-medium text-muted-foreground">
                On the wishlist
              </p>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {wishlisted.map((c) => (
                  <FlagChip
                    key={c.iso2}
                    iso2={c.iso2}
                    name={c.name}
                    tone="wishlist"
                    onClick={() => onPickCountry(c.iso2)}
                  />
                ))}
              </div>
            </>
          )}
          <p className="mt-4 text-xs text-muted-foreground">
            Tap a flag to see the country.
          </p>
        </Tile>
      )}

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
