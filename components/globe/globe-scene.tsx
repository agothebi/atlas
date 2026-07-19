"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { preload } from "react-dom";
import dynamic from "next/dynamic";
import type { GlobeMethods } from "react-globe.gl";
import { useMarks } from "@/lib/marks-store";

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

type CountryFeature = {
  properties: { iso2: string; name: string; continent: string };
};

const COLORS = {
  visited: "#ff5a5f",
  wishlist: "#ffb454",
  land: "#10476b",
  landHover: "#1c5f8a",
  landStroke: "rgba(255,255,255,0.25)",
  side: "rgba(2,13,22,0.6)",
  ocean: "#031f31",
  atmosphere: "#2596be",
} as const;

export function GlobeScene({
  onCountryTap,
}: {
  onCountryTap: (iso2: string) => void;
}) {
  preload("/data/countries.geojson", { as: "fetch", crossOrigin: "anonymous" });

  const globeRef = useRef<GlobeMethods | undefined>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const [features, setFeatures] = useState<CountryFeature[]>([]);
  const [hovered, setHovered] = useState<string | null>(null);
  const { marks } = useMarks();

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

  const capColor = useMemo(() => {
    return (feat: object) => {
      const { iso2 } = (feat as CountryFeature).properties;
      const status = marks[iso2];
      if (status) return COLORS[status];
      return hovered === iso2 ? COLORS.landHover : COLORS.land;
    };
  }, [marks, hovered]);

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
          onGlobeReady={() => {
            const globe = globeRef.current;
            if (!globe) return;
            globe.pointOfView({ lat: 22, lng: 10, altitude: 2.1 }, 0);
            const controls = globe.controls();
            controls.autoRotate = true;
            controls.autoRotateSpeed = 0.4;
            controls.enablePan = false;
            // pause the idle spin once the user grabs the globe
            controls.addEventListener("start", () => {
              controls.autoRotate = false;
            });
          }}
          showAtmosphere
          atmosphereColor={COLORS.atmosphere}
          atmosphereAltitude={0.18}
          polygonsData={features}
          polygonCapColor={capColor}
          polygonSideColor={() => COLORS.side}
          polygonStrokeColor={() => COLORS.landStroke}
          polygonAltitude={(feat) =>
            hovered === (feat as CountryFeature).properties.iso2 ? 0.02 : 0.008
          }
          polygonsTransitionDuration={250}
          onPolygonHover={(feat) => {
            setHovered(feat ? (feat as CountryFeature).properties.iso2 : null);
            if (containerRef.current) {
              containerRef.current.style.cursor = feat ? "pointer" : "grab";
            }
          }}
          onPolygonClick={(feat) => {
            onCountryTap((feat as CountryFeature).properties.iso2);
          }}
        />
      )}
    </div>
  );
}
