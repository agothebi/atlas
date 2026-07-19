"use client";

import { useMemo, type MutableRefObject } from "react";
import { MeshPhongMaterial } from "three";
import Globe, { type GlobeMethods, type GlobeProps } from "react-globe.gl";

// next/dynamic doesn't forward refs; expose the imperative handle through a
// regular prop instead. The ocean material is built here because this module
// only ever loads in the browser.
export default function GlobeInner({
  globeRef,
  oceanColor,
  ...props
}: GlobeProps & {
  globeRef: MutableRefObject<GlobeMethods | undefined>;
  oceanColor: string;
}) {
  const material = useMemo(
    () => new MeshPhongMaterial({ color: oceanColor }),
    [oceanColor],
  );
  return <Globe {...props} globeMaterial={material} ref={globeRef} />;
}
