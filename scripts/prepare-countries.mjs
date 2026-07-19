// Trims the Natural Earth 110m admin-0 countries GeoJSON down to the
// properties the app needs and emits:
//   public/data/countries.geojson — polygons for the globe
//   data/countries.json           — flat list for search + stats
//
// Source: react-globe.gl example datasets (Natural Earth 110m).
// Usage: node scripts/prepare-countries.mjs <path-to-raw-geojson>

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const src = process.argv[2];
if (!src) {
  console.error("usage: node scripts/prepare-countries.mjs <raw.geojson>");
  process.exit(1);
}

// Natural Earth leaves ISO_A2 as -99 for some entities; patch the ones we
// want tappable. Disputed territories without ISO codes map to the state
// that ISO assigns the region to, so taps still register sensibly.
const ISO_PATCHES = {
  France: "FR",
  Norway: "NO",
  "Northern Cyprus": "CY",
  Somaliland: "SO",
};

const raw = JSON.parse(readFileSync(src, "utf8"));

const features = [];
const byIso = new Map();

for (const f of raw.features) {
  const p = f.properties;
  const iso2 =
    p.ISO_A2 && p.ISO_A2 !== "-99" ? p.ISO_A2 : ISO_PATCHES[p.ADMIN];
  if (!iso2) {
    console.warn(`skipping ${p.ADMIN} (no ISO code)`);
    continue;
  }
  features.push({
    type: "Feature",
    properties: {
      iso2,
      name: p.NAME,
      continent: p.CONTINENT,
    },
    geometry: f.geometry,
  });
  const pop = Number(p.POP_EST) || 0;
  const existing = byIso.get(iso2);
  if (!existing || pop > existing.pop) {
    byIso.set(iso2, {
      iso2,
      name: p.NAME,
      continent: p.CONTINENT,
      pop,
    });
  } else {
    existing.pop += pop;
  }
}

const list = [...byIso.values()].sort((a, b) => a.name.localeCompare(b.name));

mkdirSync("public/data", { recursive: true });
mkdirSync("data", { recursive: true });
writeFileSync(
  "public/data/countries.geojson",
  JSON.stringify({ type: "FeatureCollection", features }),
);
writeFileSync("data/countries.json", JSON.stringify(list, null, 1));

console.log(
  `wrote ${features.length} polygons, ${list.length} unique countries`,
);
