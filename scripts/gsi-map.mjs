/**
 * Makes app/gsi/world.json, the outlines behind the map on the GSI front page.
 *
 *   node scripts/gsi-map.mjs countries-110m.json topojson-client.min.js
 *
 * Outlines: Natural Earth (public domain) from world-atlas@2, joined up into areas that share words, so no
 * national border is drawn. "North" is UNCTAD's grouping of developed economies. Equal Earth projection, so
 * every place has its true size. South is up: x runs west, y runs from the South Pole down.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

const [atlas, client] = process.argv.slice(2);
const topo = createRequire(import.meta.url)(resolve(client));
const world = JSON.parse(readFileSync(atlas, "utf8"));

const list = (s) => s.split(",").map((x) => x.trim());
const AREAS = {
  north: list("Canada, United States of America, Russia, Norway, Greenland, France, Israel, Sweden, Belarus, Ukraine, Poland, Austria, Hungary, Moldova, Romania, Lithuania, Latvia, Estonia, Germany, Bulgaria, Greece, Albania, Croatia, Switzerland, Luxembourg, Belgium, Netherlands, Portugal, Spain, Ireland, New Zealand, Australia, Italy, Denmark, United Kingdom, Iceland, Slovenia, Finland, Slovakia, Czechia, Japan, South Korea, Bosnia and Herz., Macedonia, Serbia, Montenegro, Kosovo, Puerto Rico, Falkland Is., New Caledonia, Cyprus, N. Cyprus"),
  arabic: list("Egypt, Libya, Sudan, Algeria, Tunisia, Morocco, W. Sahara, Mauritania, Saudi Arabia, Yemen, Oman, United Arab Emirates, Qatar, Kuwait, Iraq, Syria, Jordan, Lebanon, Palestine, Djibouti"),
  coast: list("Nigeria, Ghana, Sierra Leone, Liberia, Gambia, Benin"),
  sahel: list("Niger, Mali, Burkina Faso, Senegal, Guinea, Guinea-Bissau, Togo, Côte d'Ivoire, Cameroon, Chad"),
  congo: list("Central African Rep., Congo, Gabon, Eq. Guinea, Dem. Rep. Congo"),
  horn: list("Ethiopia, Eritrea"),
  somali: list("Somalia, Somaliland"),
  swahili: list("Kenya, Tanzania, Uganda, Rwanda, Burundi, S. Sudan"),
  south: list("South Africa, Lesotho, eSwatini"),
  middle: list("Zambia, Malawi, Zimbabwe, Botswana, Namibia"),
  lusophone: list("Angola, Mozambique"),
  malagasy: list("Madagascar"),
  brazil: list("Brazil"),
  spanish: list("Argentina, Chile, Mexico, Uruguay, Bolivia, Peru, Colombia, Panama, Costa Rica, Nicaragua, Honduras, El Salvador, Guatemala, Venezuela, Ecuador, Cuba, Dominican Rep., Paraguay"),
  english: list("Papua New Guinea, Fiji, Vanuatu, Solomon Is., Bahamas, Belize, Jamaica, Guyana, Suriname, Trinidad and Tobago, Haiti"),
  turkish: list("Turkey, Azerbaijan, Georgia, Armenia"),
  persian: list("Iran, Afghanistan, Tajikistan"),
  steppe: list("Kazakhstan, Uzbekistan, Kyrgyzstan, Turkmenistan"),
  mongolia: list("Mongolia"),
  urdu: list("Pakistan"),
  india: list("India, Nepal, Sri Lanka, Bhutan"),
  bengal: list("Bangladesh"),
  china: list("China, Taiwan"),
  korea: list("North Korea"),
  mekong: list("Myanmar, Thailand, Laos, Cambodia, Vietnam"),
  malay: list("Indonesia, Malaysia, Brunei, Timor-Leste"),
  philippines: list("Philippines"),
};
const WIDTH = 2000;

/** One place for each language in the search. Most are spoken in many more. */
const PLACES = {
  yo: [4, 7.6], ha: [9, 13], ig: [7.4, 5.8], fr: [-5, 7.5], pt: [-50, -12], es: [-66, -32],
  am: [39, 10], sw: [36, -5], zu: [30.5, -28.5], ar: [28, 27], hi: [78, 24], bn: [90, 24],
};

const [A1, A2, A3, A4] = [1.340264, -0.081106, 0.000893, 0.003796];
const M = Math.sqrt(3) / 2;
function project(lon, lat) {
  const t = Math.asin(M * Math.sin((lat * Math.PI) / 180));
  const t2 = t * t;
  const t6 = t2 ** 3;
  const x = ((lon * Math.PI) / 180) * Math.cos(t) / (M * (A1 + 3 * A2 * t2 + t6 * (7 * A3 + 9 * A4 * t2)));
  const y = t * (A1 + A2 * t2 + t6 * (A3 + A4 * t2));
  const k = WIDTH / 5.4133;
  return [Math.round(-x * k), Math.round(y * k)];
}

const all = world.objects.countries.geometries;
const used = new Set();
const areas = {};
for (const [area, names] of Object.entries(AREAS)) {
  const shapes = names.map((n) => {
    const g = all.find((x) => x.properties.name === n);
    if (!g) throw new Error(`No country called ${n}`);
    used.add(n);
    return g;
  });
  areas[area] = topo
    .merge(world, shapes)
    .coordinates.flat()
    // Fiji crosses the date line, so its ring would run right round the map.
    .filter((ring) => area !== "english" || Math.max(...ring.map((p) => p[0])) - Math.min(...ring.map((p) => p[0])) < 180)
    .map((ring) => `M${ring.map(([a, b]) => project(a, b).join(" ")).join("L")}Z`)
    .join("");
}
const left = all.map((g) => g.properties.name).filter((n) => !used.has(n));
console.log("left out:", left.join(", "));
const file = new URL("../app/gsi/world.json", import.meta.url);
writeFileSync(file, JSON.stringify({ areas, places: Object.fromEntries(Object.entries(PLACES).map(([k, [a, b]]) => [k, project(a, b)])) }));
console.log("bytes", readFileSync(file).length);
