/**
 * Geocode EXTRA_RAW user-added places (ids 425–488) via Photon (OSM).
 * Run: node scripts/geocode-extra-places.mjs
 * Then paste JSON output or use --write to patch places.js lat/lng (+ area when found).
 */
import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PLACES_FILE = path.join(__dirname, "../src/data/places.js");

const DELAY_MS = 400;

/** رفض نتائج وهمية خارج نطاق عمّان الحضري (مثل الزرقاء أو جنوب البحر الميت) */
const AMMAN_METRO = { minLat: 31.82, maxLat: 32.08, minLng: 35.78, maxLng: 36.02 };

/** minLon,minLat,maxLon,maxLat — حصر البحث داخل نطاق عمّان */
const PHOTON_BBOX = "35.78,31.82,36.02,32.08";

function joFeature(f) {
  const c = f.geometry?.coordinates;
  if (!c?.length) return null;
  const [lng, lat] = c;
  const p = f.properties || {};
  if (p.countrycode && p.countrycode !== "JO") return null;
  if (
    lat < AMMAN_METRO.minLat ||
    lat > AMMAN_METRO.maxLat ||
    lng < AMMAN_METRO.minLng ||
    lng > AMMAN_METRO.maxLng
  )
    return null;
  const area =
    p.locality ||
    p.district ||
    (p.city && !String(p.city).includes("عمان") ? p.city : null) ||
    p.name;
  const areaHint = area && String(area).length < 60 ? String(area) : null;
  return { lat, lng, areaHint, p };
}

function nameScore(properties, query) {
  const blob = `${properties.name || ""} ${properties.street || ""}`.toLowerCase();
  const q = query.toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ");
  const words = q.split(/\s+/).filter((w) => w.length > 1);
  let s = 0;
  for (const w of words) {
    if (w.length < 3 && !/^\p{N}+$/u.test(w)) continue;
    if (blob.includes(w)) s += w.length >= 5 ? 4 : 2;
  }
  return s;
}

/** يختار أفضل تطابق اسم داخل bbox؛ يقلل النتائج العشوائية (وزارة، شارع، …) */
function pickBestFeature(features, query, minScore) {
  let best = null;
  let bestScore = 0;
  for (const f of features || []) {
    const hit = joFeature(f);
    if (!hit) continue;
    const sc = nameScore(hit.p, query);
    if (sc > bestScore) {
      bestScore = sc;
      best = { lat: hit.lat, lng: hit.lng, areaHint: hit.areaHint, score: sc };
    }
  }
  if (best && bestScore >= minScore) return best;
  return null;
}

async function photon(queries, minScore = 2) {
  for (const q of queries) {
    const url = `https://photon.komoot.io/api?q=${encodeURIComponent(q)}&bbox=${PHOTON_BBOX}&limit=24&lang=en`;
    const r = await fetch(url);
    if (!r.ok) continue;
    const d = await r.json();
    const hit = pickBestFeature(d.features, q, minScore);
    if (hit) return { lat: hit.lat, lng: hit.lng, areaHint: hit.areaHint, query: q, score: hit.score };
    await new Promise((res) => setTimeout(res, DELAY_MS));
  }
  return null;
}

const ITEMS = [
  { id: 425, queries: ["Wonder Garden Cafe Amman", "Wonder Garden عمان"] },
  { id: 426, queries: ["Zambak restaurant Amman", "Zambak مطعم عمان"] },
  { id: 427, queries: ["Rumman Collective Amman", "Rumman Collective عمان"] },
  { id: 428, queries: ["Komat Qash Amman", "كومات قش عمان"] },
  { id: 429, queries: ["Love.cow burger Amman", "Love cow restaurant Jordan"] },
  { id: 430, queries: ["Fuel coffee Amman Jordan", "Fuel cafe Abdali Amman"] },
  { id: 431, queries: ["Drinkat Amman", "Drinkat عمان"] },
  { id: 432, queries: ["Bunna coffee Amman", "Bunna specialty coffee Jordan"] },
  { id: 433, queries: ["Dust n Dip Amman", "Dust and Dip dessert Amman"] },
  { id: 434, queries: ["5ameh خيمة Amman", "خمسة عمه خيمة عمان"] },
  { id: 435, queries: ["Beit Shaker restaurant Amman", "بيت شاكر مطعم عمان"] },
  { id: 436, queries: ["Marouf Coffee Amman", "Marouf cafe Abdoun Amman"] },
  { id: 437, queries: ["80s Bun Amman", "80s Bun burger Jordan"] },
  { id: 438, queries: ["Tarla restaurant Amman", "Tarla Amman Jordan"] },
  { id: 439, queries: ["The Promenade Abdali Amman", "Boulevard Abdali Amman"] },
  { id: 440, queries: ["Sheraton Amman Hotel", "Club on Five Amman Sheraton"] },
  { id: 441, queries: ["Juicy Madkhan Amman", "جوسي ومدخن عمان"] },
  { id: 442, queries: ["مطعم الساخن عمان", "Al Sakhin restaurant Amman"] },
  { id: 443, queries: ["Astor Lab coffee Amman", "Astor Lab عمان"] },
  { id: 444, queries: ["Espresso Lab Amman", "Espresso Lab Abdali Amman"] },
  { id: 445, queries: ["Four Winters ice cream Amman", "Four Winters Jordan"] },
  { id: 446, queries: ["Mam's Tenders Amman", "Mams Tenders Jordan"] },
  { id: 447, queries: ["Mr Crunchy Amman", "Mr Crunchy Jordan"] },
  { id: 448, queries: ["Food Trends restaurant Amman"] },
  { id: 449, queries: ["Buffalo Wings Rings Amman", "Buffalo Wings Mecca Mall Amman"] },
  { id: 450, queries: ["مطعم الشيخ عمان", "Al Sheikh restaurant Amman"] },
  { id: 451, queries: ["Sushi Crush Amman", "Sushi Crush Jordan"] },
  { id: 452, queries: ["Twin Sip cafe Amman"] },
  { id: 453, queries: ["Crispy Chicken Amman Jordan"] },
  { id: 454, queries: ["2 Bites restaurant Amman"] },
  { id: 455, queries: ["Bitcoin Restaurant Amman Jordan"] },
  { id: 456, queries: ["Tilia Leaves cafe Amman"] },
  { id: 457, queries: ["The Code Rooftop Amman"] },
  { id: 458, queries: ["San Rooftop Amman"] },
  { id: 459, queries: ["Antika restaurant Amman Jordan"] },
  { id: 460, queries: ["Shamsa Rooftop Amman"] },
  { id: 461, queries: ["BLK cafe Amman Jordan"] },
  { id: 462, queries: ["Q Light cafe Amman"] },
  { id: 463, queries: ["Llulu's Garden Amman", "Lulu Garden cafe Amman"] },
  { id: 464, queries: ["Olives Firewood restaurant Amman", "Olives Firewood pizza Amman"] },
  { id: 465, queries: ["مطعم الضيعة عمان", "Al Daya restaurant Amman"] },
  { id: 466, queries: ["Alia Central restaurant Amman"] },
  { id: 467, queries: ["Mood restaurant Amman Jordan"] },
  { id: 468, queries: ["Cerebro cafe Amman"] },
  { id: 469, queries: ["Bermuda Coffee Amman Jordan"] },
  { id: 470, queries: ["Coco's cafe Amman Jordan"] },
  { id: 471, queries: ["K Coffee House Amman"] },
  { id: 472, queries: ["Golden Gate Mall Amman", "Golden Gate shopping Amman Jordan"] },
  { id: 473, queries: ["Grand Cinemas Amman", "Grand Cinemas City Mall Jordan"] },
  { id: 474, queries: ["Prime Cinemas Amman", "Prime Cinemas Jordan"] },
  { id: 475, queries: ["Taj Cinemas Amman", "Taj Cinemas Mecca Mall"] },
  { id: 476, queries: ["bowling Amman Jordan", "Strike bowling Amman"] },
  { id: 477, queries: ["karting Mecca Mall Amman", "go-kart Mecca Mall Amman"] },
  { id: 478, queries: ["karting Jawad Club Amman", "Jawad Club go kart Amman"] },
  { id: 479, queries: ["FreshEye juice Amman", "Fresheye Amman"] },
  { id: 480, queries: ["فلفل وسماق مطعم عمان", "Filfil Sumac restaurant Amman"] },
  { id: 481, queries: ["Firefly Burger Amman", "Firefly burger Mecca Mall Amman"] },
  { id: 482, queries: ["Zii Lounge Amman"] },
  { id: 483, queries: ["Macera restaurant Amman Jordan"] },
  { id: 484, queries: ["Pergo restaurant Amman", "Pergo Italian Amman"] },
  { id: 485, queries: ["Mar Yohanna restaurant Amman", "Mar Youhanna Amman"] },
  { id: 486, queries: ["مأكل بلبل عمان", "Maakul Bulbul Amman"] },
  { id: 487, queries: ["Chapter 9 cafe Amman", "Chapter Nine coffee Amman"] },
  { id: 488, queries: ["Oliva restaurant Amman Jordan", "Oliva Mediterranean Amman"] },
];

const FALLBACK = { lat: 31.9539, lng: 35.9106 };

async function main() {
  const write = process.argv.includes("--write");
  const results = [];

  for (const item of ITEMS) {
    let hit = await photon(item.queries);
    if (!hit) {
      hit = { ...FALLBACK, query: null, areaHint: null };
    }
    results.push({
      id: item.id,
      lat: Math.round(hit.lat * 1e6) / 1e6,
      lng: Math.round(hit.lng * 1e6) / 1e6,
      areaHint: hit.areaHint,
      matchedQuery: hit.query,
    });
    process.stderr.write(`${item.id} → ${hit.lat.toFixed(5)}, ${hit.lng.toFixed(5)}${hit.query ? "" : " (fallback)"}\n`);
    await new Promise((res) => setTimeout(res, DELAY_MS));
  }

  const outPath = path.join(__dirname, "../src/data/extraPlaceCoords.geo.json");
  await fs.writeFile(outPath, JSON.stringify(results, null, 2), "utf8");
  process.stderr.write(`\nWrote ${outPath}\n`);

  if (!write) {
    process.stdout.write(JSON.stringify(results, null, 2));
    return;
  }

  let src = await fs.readFile(PLACES_FILE, "utf8");
  for (const r of results) {
    const blockRe = new RegExp(
      `(id: ${r.id},[\\s\\S]*?area: ")([^"]*)(")([\\s\\S]*?)(lat: )([0-9.]+)(,\\s*\\n\\s*lng: )([0-9.]+)`,
      "m"
    );
    const m = src.match(blockRe);
    if (!m) {
      process.stderr.write(`WARN: block id ${r.id}\n`);
      continue;
    }
    let newArea = m[2];
    if (
      r.areaHint &&
      (newArea === "عمان" || newArea === "عدة مناطق" || /^Amman$/i.test(newArea))
    ) {
      newArea = r.areaHint;
    }
    const fixed = `${m[1]}${newArea}${m[3]}${m[4]}${m[5]}${r.lat}${m[7]}${r.lng}`;
    src = src.replace(blockRe, fixed);
  }

  await fs.writeFile(PLACES_FILE, src, "utf8");
  process.stderr.write(`Patched ${PLACES_FILE}\n`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
