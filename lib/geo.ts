// Point-in-country lookup over the bundled Natural Earth polygons.
// Safe with naive ray-casting because the source data splits any geometry
// at the antimeridian (verified: all longitudes within [-180, 180]).

export type CountryFeature = {
  properties: { iso2: string; name: string; continent: string };
  geometry: {
    type: "Polygon" | "MultiPolygon";
    coordinates: number[][][] | number[][][][];
  };
};

function inRing(lng: number, lat: number, ring: number[][]): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (
      yi > lat !== yj > lat &&
      lng < ((xj - xi) * (lat - yi)) / (yj - yi) + xi
    ) {
      inside = !inside;
    }
  }
  return inside;
}

export function countryAt(
  lat: number,
  lng: number,
  features: CountryFeature[],
): CountryFeature | null {
  for (const f of features) {
    const polys = (
      f.geometry.type === "Polygon"
        ? [f.geometry.coordinates]
        : f.geometry.coordinates
    ) as number[][][][];
    for (const poly of polys) {
      if (
        inRing(lng, lat, poly[0]) &&
        !poly.slice(1).some((hole) => inRing(lng, lat, hole))
      ) {
        return f;
      }
    }
  }
  return null;
}
