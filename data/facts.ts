// One witty, true-ish fact per country, surfaced when a country is marked
// visited. Not exhaustive — countries without an entry get a rotating
// fallback line. Curated set grows over time (user reviews/punches up).

export const countryFacts: Record<string, string> = {
  AR: "Argentina's Ushuaia is the southernmost city on Earth — the literal end of the road.",
  AT: "Austria's flag design dates to 1230 — one of the oldest still flying.",
  AU: "Australia is wider than the Moon.",
  BO: "Bolivia's Salar de Uyuni becomes the world's largest mirror after rain.",
  BR: "Brazil borders every South American country except Chile and Ecuador.",
  BT: "Bhutan officially measures Gross National Happiness.",
  CA: "Canada has more lakes than the rest of the world combined.",
  CH: "Switzerland has enough bunker space for its entire population.",
  CL: "Chile is 4,300 km long and averages just 180 km wide.",
  CN: "China spans five geographic time zones and uses exactly one clock.",
  CO: "Colombia is the only South American country with both a Pacific and a Caribbean coast.",
  CR: "Costa Rica abolished its army in 1948 and spent the money on schools.",
  CU: "Cuba's classic cars aren't nostalgia — they're necessity turned icon.",
  CZ: "Czechia drinks the most beer per person on Earth. Every year. It's not close.",
  DE: "Germany has over 1,500 kinds of sausage.",
  DK: "Lego is Danish — 'leg godt' means 'play well'.",
  EC: "Ecuador is named after a line on the map. It delivers.",
  EG: "The Great Pyramid was already 2,000 years old when Cleopatra was born.",
  ES: "Spain sits on the Greenwich meridian but runs on Central European Time — hence the 10pm dinners.",
  FI: "Finland has more saunas than cars.",
  FR: "France covers 12 time zones — more than Russia. Blame the islands.",
  GB: "Nowhere in the UK is more than 70 miles from the sea.",
  GR: "Greece's coastline is longer than Africa's Atlantic seaboard.",
  HR: "Croatia gave the world the necktie. Blame them on Mondays.",
  HU: "Budapest sits on more thermal springs than any other capital.",
  ID: "Indonesia has 17,000+ islands. You've seen maybe three.",
  IE: "Ireland has no snakes — the ice age beat St. Patrick to it.",
  IL: "The Dead Sea shore is the lowest dry land on Earth.",
  IN: "India's postal system includes a floating post office on Dal Lake.",
  IS: "Iceland has no mosquitoes. None.",
  IT: "Italy has more UNESCO World Heritage sites than any other country.",
  JM: "Jamaica has more churches per square mile than almost anywhere on Earth.",
  JO: "Petra was lost to the Western world for 500 years.",
  JP: "Japan has roughly one vending machine for every 30 people.",
  KE: "Kenya's Great Rift Valley is visible from space.",
  KR: "South Korea scrapped 'Korean age' in 2023 — everyone got a year younger overnight.",
  LK: "Sri Lanka elected the world's first female prime minister, in 1960.",
  MA: "Morocco sits just 13 km from Europe at the strait's narrowest point.",
  MN: "Mongolia has more horses than people. You were outnumbered.",
  MV: "The Maldives' average elevation is 1.5 meters — the flattest country on Earth.",
  MX: "Mexico City is sinking about 50 cm a year — and still throws the best parties.",
  MY: "Malaysia's Sarawak Chamber could fit 40 jumbo jets.",
  NL: "The Netherlands is the world's #2 food exporter at 1/270th the size of the US.",
  NO: "Norway once knighted a penguin. Sir Nils Olav, of Edinburgh Zoo.",
  NP: "Nepal's flag is the only national flag that isn't a rectangle.",
  NZ: "New Zealand was the first country to give women the vote — and first to see the sunrise.",
  PA: "In Panama you can watch the sun rise over the Pacific. The isthmus twists.",
  PE: "Machu Picchu sits lower than Cusco — you climb down to reach it.",
  PH: "The Philippines counts 7,641 islands — at low tide.",
  PL: "Poland's Wieliczka salt mine hides chapels carved entirely from salt.",
  PT: "Portugal's borders have barely moved since 1249 — Europe's oldest.",
  RO: "Romania's Transfăgărășan road was built for the military. Now it's a joyride.",
  RU: "Russia touches 11 time zones.",
  SA: "Saudi Arabia has no rivers. Zero. Not one.",
  SE: "Sweden rebuilds an entire hotel out of ice every winter.",
  SG: "Singapore is one of only three surviving city-states in the world.",
  TH: "Thailand was never colonized. Always delicious.",
  TR: "Istanbul straddles two continents — breakfast in Europe, dinner in Asia.",
  TZ: "Kilimanjaro is the tallest free-standing mountain on Earth.",
  US: "The United States has more airports than any other country — by thousands.",
  VN: "Vietnam is the world's largest cashew exporter.",
  ZA: "South Africa has three capital cities. One wasn't enough.",
};

const fallbacks = [
  (name: string, n: number) => `${name} — stamped. Country #${n} in your collection.`,
  (name: string, n: number) => `${name} joins the map. ${n} down, world to go.`,
  (name: string, n: number) => `That's ${n} countries now. ${name} looks good in coral.`,
  (name: string, n: number) => `${name}, logged. ${n} countries and counting.`,
];

export function factFor(iso2: string, name: string, visitedCount: number) {
  return (
    countryFacts[iso2] ??
    fallbacks[visitedCount % fallbacks.length](name, visitedCount)
  );
}
