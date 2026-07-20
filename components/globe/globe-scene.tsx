"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { preload } from "react-dom";
import dynamic from "next/dynamic";
import type { GlobeMethods } from "react-globe.gl";
import { useMarks } from "@/lib/marks-store";
import { countryAt, type CountryFeature } from "@/lib/geo";
import countries from "@/data/countries.json";

const GlobeInner = dynamic(() => import("./globe-inner"), {
  ssr: false,
  loading: () => <GlobeSkeleton />,
});

function GlobeSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center">
      <div className="relative flex size-64 items-center justify-center">
        <div className="absolute inset-0 animate-pulse rounded-full bg-blue/20 blur-2xl" />
        <div className="relative size-52 rounded-full bg-earth/60" />
      </div>
    </div>
  );
}

type MicroCountry = {
  iso2: string;
  name: string;
  lat: number;
  lng: number;
};

// microstates with no polygon at this resolution — rendered as tappable dots
const microCountries = countries.filter(
  (c): c is typeof c & MicroCountry => "lat" in c && c.lat != null,
);

const COLORS = {
  visited: "#ff5a5f",
  wishlist: "#ffb454",
  land: "#10476b",
  landHover: "#1c5f8a",
  landStroke: "rgba(255,255,255,0.25)",
  side: "rgba(2,13,22,0.6)",
  ocean: "#031f31",
  atmosphere: "#2596be",
  microDot: "#4a89ad",
} as const;

// stable accessors — new function identities make globe.gl redo layer work
const strokeColor = () => COLORS.landStroke;
const sideColor = () => COLORS.side;
const pointLat = (d: object) => (d as MicroCountry).lat;
const pointLng = (d: object) => (d as MicroCountry).lng;

export function GlobeScene({
  onCountryTap,
  paused,
}: {
  onCountryTap: (iso2: string) => void;
  paused: boolean;
}) {
  preload("/data/countries.geojson", { as: "fetch", crossOrigin: "anonymous" });

  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const pausedRef = useRef(paused);
  const draggingRef = useRef(false);
  // touch devices have no hover concept — a finger drag would paint a trail
  // of highlighted countries across its path
  const [coarsePointer] = useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches,
  );
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [features, setFeatures] = useState<CountryFeature[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const { marks } = useMarks();
  // set when a layer handler consumes a click, so the globe-level fallback
  // doesn't fire twice for the same tap
  const lastLayerClick = useRef(0);

  // A sheet over the globe = stop the render loop. The overlay blurs the
  // canvas; a live WebGL feed under a backdrop-filter wrecks mobile perf
  // (janky sheet, broken touch scrolling).
  useEffect(() => {
    pausedRef.current = paused;
    const globe = globeRef.current;
    if (!globe) return;
    if (paused) {
      globe.pauseAnimation();
      return;
    }
    // resume only after the sheet's exit animation has finished — resuming
    // mid-slide makes the close animation janky on phones
    const t = setTimeout(() => {
      if (!pausedRef.current) globeRef.current?.resumeAnimation();
    }, 550);
    return () => clearTimeout(t);
  }, [paused]);

  // while a sheet covers the globe, suppress any lingering hover highlight
  // (it otherwise reads as a stuck "selection" after the sheet closes)
  const shownHover = paused ? null : hovered;

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ w: width, h: height });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/data/countries.geojson")
      .then((r) => r.json())
      .then((geo) => {
        if (!cancelled) setFeatures(geo.features);
      })
      .catch(() => {
        // globe still renders without polygons; next mount retries
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // globe.gl fires its click callbacks while the native click is still
  // propagating; opening the sheet synchronously makes the drawer treat that
  // same click as an outside-press and instantly dismiss itself. Defer the
  // open until the event has fully finished.
  const tapCountry = useCallback(
    (iso2: string) => {
      setTimeout(() => onCountryTap(iso2), 0);
    },
    [onCountryTap],
  );

  const capColor = useMemo(() => {
    return (feat: object) => {
      const { iso2 } = (feat as CountryFeature).properties;
      const status = marks[iso2];
      if (status) return COLORS[status];
      return shownHover === iso2 ? COLORS.landHover : COLORS.land;
    };
  }, [marks, shownHover]);

  const pointColor = useMemo(() => {
    return (d: object) => {
      const status = marks[(d as MicroCountry).iso2];
      return status ? COLORS[status] : COLORS.microDot;
    };
  }, [marks]);

  const handleGlobeReady = useCallback(() => {
    const globe = globeRef.current;
    if (!globe) return;
    // phones report devicePixelRatio 3 — rendering at 3x is the single
    // biggest mobile GPU cost; 2x is visually indistinguishable here
    globe.renderer().setPixelRatio(Math.min(window.devicePixelRatio, 2));
    globe.pointOfView({ lat: 22, lng: 10, altitude: 2.1 }, 0);
    const controls = globe.controls();
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.4;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.rotateSpeed = 0.9;
    controls.addEventListener("start", () => {
      // pause the idle spin once the user grabs the globe, and suppress
      // hover work while dragging
      controls.autoRotate = false;
      draggingRef.current = true;
      setHovered(null);
    });
    controls.addEventListener("end", () => {
      draggingRef.current = false;
    });
    if (pausedRef.current) globe.pauseAnimation();
  }, []);

  const handlePolygonHover = useCallback(
    (feat: object | null) => {
      if (coarsePointer || draggingRef.current) return;
      setHovered(feat ? (feat as CountryFeature).properties.iso2 : null);
      if (containerRef.current) {
        containerRef.current.style.cursor = feat ? "pointer" : "grab";
      }
    },
    [coarsePointer],
  );

  const handlePolygonClick = useCallback(
    (feat: object) => {
      lastLayerClick.current = Date.now();
      tapCountry((feat as CountryFeature).properties.iso2);
    },
    [tapCountry],
  );

  const handlePointClick = useCallback(
    (d: object) => {
      lastLayerClick.current = Date.now();
      tapCountry((d as MicroCountry).iso2);
    },
    [tapCountry],
  );

  const handlePointHover = useCallback(
    (d: object | null) => {
      if (coarsePointer || draggingRef.current) return;
      if (containerRef.current) {
        containerRef.current.style.cursor = d ? "pointer" : "grab";
      }
    },
    [coarsePointer],
  );

  const handleGlobeClick = useCallback(
    ({ lat, lng }: { lat: number; lng: number }) => {
      // deterministic fallback: the polygon layer's own click detection can
      // miss (stale hover raycast while auto-rotating), so resolve the
      // tapped country from coordinates ourselves
      if (Date.now() - lastLayerClick.current < 400) return;
      const feat = countryAt(lat, lng, features);
      if (feat) tapCountry(feat.properties.iso2);
    },
    [features, tapCountry],
  );

  return (
    <div ref={containerRef} className="absolute inset-0">
      {/* mask the bare sphere until country shapes are ready */}
      <div
        aria-hidden
        className={
          "pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-space transition-opacity duration-700 " +
          (features.length > 0 ? "opacity-0" : "opacity-100")
        }
      >
        <div className="relative flex size-64 items-center justify-center">
          <div className="absolute inset-0 animate-pulse rounded-full bg-blue/20 blur-2xl" />
          <div className="relative size-52 rounded-full bg-earth/60" />
        </div>
      </div>
      {size && (
        <GlobeInner
          globeRef={globeRef}
          width={size.w}
          height={size.h}
          backgroundColor="rgba(0,0,0,0)"
          globeImageUrl={null}
          oceanColor={COLORS.ocean}
          onGlobeReady={handleGlobeReady}
          showAtmosphere
          atmosphereColor={COLORS.atmosphere}
          atmosphereAltitude={0.18}
          polygonsData={features}
          polygonCapColor={capColor}
          polygonSideColor={sideColor}
          polygonStrokeColor={strokeColor}
          polygonAltitude={0.008}
          polygonsTransitionDuration={0}
          onPolygonHover={handlePolygonHover}
          onPolygonClick={handlePolygonClick}
          pointsData={microCountries}
          pointLat={pointLat}
          pointLng={pointLng}
          pointColor={pointColor}
          pointAltitude={0.0095}
          pointRadius={0.4}
          onPointClick={handlePointClick}
          onPointHover={handlePointHover}
          onGlobeClick={handleGlobeClick}
        />
      )}
    </div>
  );
}
