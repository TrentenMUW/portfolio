// Counts NOAA NCEI earthquake records by decade and writes earthquakes-by-decade.csv.
// Run with Node 18 or newer: node analysis/earthquakes-by-decade.mjs
// Input: the cleaned NOAA event file used by TERRA (https://github.com/ArcAngieO/GlobeProject).
import { writeFileSync } from "node:fs";

const SOURCE = "https://raw.githubusercontent.com/ArcAngieO/GlobeProject/main/src/data/events.js";
const LARGE = 7.5;

const response = await fetch(SOURCE);
if (!response.ok) throw new Error(`Download failed: HTTP ${response.status}`);
const text = await response.text();
const start = text.indexOf("const EVENTS=") + "const EVENTS=".length;
const events = JSON.parse(text.slice(start, text.lastIndexOf("]") + 1));
const quakes = events.filter((event) => event.t === "eq");

const rows = [];
for (let decade = 1900; decade <= 2010; decade += 10) {
  const inDecade = quakes.filter((q) => q.y >= decade && q.y < decade + 10);
  const large = inDecade.filter((q) => q.mag >= LARGE).length;
  const unknown = inDecade.filter((q) => q.mag === undefined).length;
  rows.push({ decade, total: inDecade.length, large, smaller: inDecade.length - large - unknown, unknown });
}

const csv = ["decade,total,magnitude_7_5_or_more,below_7_5,no_magnitude",
  ...rows.map((r) => [r.decade, r.total, r.large, r.smaller, r.unknown].join(","))].join("\n") + "\n";
writeFileSync(new URL("earthquakes-by-decade.csv", import.meta.url), csv);
console.log(csv);
