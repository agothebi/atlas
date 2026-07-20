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

// Countries with no polygon at 110m resolution (microstates and small
// islands). They get a search entry and a tappable dot on the globe.
// pop is a rough recent estimate; lat/lng is a display centroid.
const SUPPLEMENT = [
  { iso2: "AD", name: "Andorra", continent: "Europe", pop: 80000, lat: 42.5, lng: 1.5 },
  { iso2: "AG", name: "Antigua and Barbuda", continent: "North America", pop: 93000, lat: 17.08, lng: -61.8 },
  { iso2: "BB", name: "Barbados", continent: "North America", pop: 282000, lat: 13.17, lng: -59.55 },
  { iso2: "BH", name: "Bahrain", continent: "Asia", pop: 1500000, lat: 26.03, lng: 50.55 },
  { iso2: "CV", name: "Cabo Verde", continent: "Africa", pop: 600000, lat: 15.12, lng: -23.6 },
  { iso2: "DM", name: "Dominica", continent: "North America", pop: 73000, lat: 15.43, lng: -61.35 },
  { iso2: "FM", name: "Micronesia", continent: "Oceania", pop: 113000, lat: 6.92, lng: 158.25 },
  { iso2: "GD", name: "Grenada", continent: "North America", pop: 125000, lat: 12.12, lng: -61.67 },
  { iso2: "KI", name: "Kiribati", continent: "Oceania", pop: 130000, lat: 1.42, lng: 173 },
  { iso2: "KM", name: "Comoros", continent: "Africa", pop: 850000, lat: -12.17, lng: 44.25 },
  { iso2: "KN", name: "St. Kitts and Nevis", continent: "North America", pop: 48000, lat: 17.33, lng: -62.75 },
  { iso2: "LC", name: "St. Lucia", continent: "North America", pop: 180000, lat: 13.9, lng: -60.98 },
  { iso2: "LI", name: "Liechtenstein", continent: "Europe", pop: 39000, lat: 47.16, lng: 9.55 },
  { iso2: "MC", name: "Monaco", continent: "Europe", pop: 39000, lat: 43.73, lng: 7.42 },
  { iso2: "MH", name: "Marshall Islands", continent: "Oceania", pop: 42000, lat: 9, lng: 168 },
  { iso2: "MT", name: "Malta", continent: "Europe", pop: 530000, lat: 35.9, lng: 14.51 },
  { iso2: "MU", name: "Mauritius", continent: "Africa", pop: 1260000, lat: -20.28, lng: 57.55 },
  { iso2: "MV", name: "Maldives", continent: "Asia", pop: 520000, lat: 4.17, lng: 73.51 },
  { iso2: "NR", name: "Nauru", continent: "Oceania", pop: 12000, lat: -0.53, lng: 166.93 },
  { iso2: "PW", name: "Palau", continent: "Oceania", pop: 18000, lat: 7.5, lng: 134.62 },
  { iso2: "SC", name: "Seychelles", continent: "Africa", pop: 100000, lat: -4.68, lng: 55.48 },
  { iso2: "SG", name: "Singapore", continent: "Asia", pop: 5900000, lat: 1.35, lng: 103.82 },
  { iso2: "SM", name: "San Marino", continent: "Europe", pop: 34000, lat: 43.94, lng: 12.46 },
  { iso2: "ST", name: "São Tomé and Príncipe", continent: "Africa", pop: 230000, lat: 0.33, lng: 6.73 },
  { iso2: "TO", name: "Tonga", continent: "Oceania", pop: 107000, lat: -21.18, lng: -175.2 },
  { iso2: "TV", name: "Tuvalu", continent: "Oceania", pop: 11000, lat: -8.52, lng: 179.2 },
  { iso2: "VA", name: "Vatican City", continent: "Europe", pop: 800, lat: 41.9, lng: 12.45 },
  { iso2: "VC", name: "St. Vincent and the Grenadines", continent: "North America", pop: 104000, lat: 13.25, lng: -61.2 },
  { iso2: "WS", name: "Samoa", continent: "Oceania", pop: 220000, lat: -13.58, lng: -172.33 },
];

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
  // Natural Earth tags subantarctic islands as "Seven seas (open ocean)"
  const continent =
    p.CONTINENT === "Seven seas (open ocean)" ? "Antarctica" : p.CONTINENT;
  features.push({
    type: "Feature",
    properties: {
      iso2,
      name: p.NAME,
      continent,
    },
    geometry: f.geometry,
  });
  const pop = Number(p.POP_EST) || 0;
  const existing = byIso.get(iso2);
  if (!existing || pop > existing.pop) {
    byIso.set(iso2, {
      iso2,
      name: p.NAME,
      continent,
      pop,
    });
  } else {
    existing.pop += pop;
  }
}

for (const s of SUPPLEMENT) {
  if (byIso.has(s.iso2)) {
    console.warn(`supplement ${s.iso2} already present, skipping`);
    continue;
  }
  byIso.set(s.iso2, s);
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
