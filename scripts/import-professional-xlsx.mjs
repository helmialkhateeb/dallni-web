/**
 * يستورد Dalni_Professional_Readable.xlsx → src/data/placesFromProfessional.js
 *
 * التشغيل:
 *   npm run import:professional-xlsx
 *   npm run import:professional-xlsx -- "C:\path\to\file.xlsx"
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import XLSX from "xlsx";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultSrc = path.join(
  process.env.USERPROFILE || "",
  "Downloads",
  "Dalni_Professional_Readable.xlsx",
);
const src = process.argv[2] || defaultSrc;
const outFile = path.join(__dirname, "../src/data/placesFromProfessional.js");
const copyTo = path.join(__dirname, "../data-sources/Dalni_Professional_Readable.xlsx");

const CATEGORY_MAP = {
  restaurant: "restaurant",
  "fast food": "restaurant",
  "food court": "restaurant",
  cafe: "cafe",
  "coffee shop": "cafe",
  bakery: "cafe",
  "desserts & sweets": "cafe",
  "ice cream": "cafe",
  bar: "cafe",
  "beer garden": "cafe",
  pub: "cafe",
  "coworking space": "cafe",
  tourism: "tourism",
  "tourist attraction": "tourism",
  museum: "tourism",
  viewpoint: "tourism",
  "art gallery": "tourism",
  nature: "nature",
  park: "nature",
  garden: "nature",
  beach: "nature",
  camping: "nature",
  "hiking & trails": "nature",
  shopping: "shopping",
  "shopping mall": "shopping",
  entertainment: "entertainment",
  cinema: "entertainment",
  arcade: "entertainment",
  theatre: "entertainment",
  nightclub: "entertainment",
  "gaming venue": "entertainment",
  bowling: "entertainment",
  "water park": "entertainment",
};

const PRICE_MAP = {
  low: "cheap",
  medium: "medium",
  high: "expensive",
  expensive: "expensive",
  free: "cheap",
};

const GOV_HINTS = [
  ["البحر الميت", "البحر الميت"],
  ["dead sea", "البحر الميت"],
  ["العقبة", "العقبة"],
  ["عقبة", "العقبة"],
  ["aqaba", "العقبة"],
  ["إربد", "إربد"],
  ["اربد", "إربد"],
  ["irbid", "إربد"],
  ["الزرقاء", "الزرقاء"],
  ["zarqa", "الزرقاء"],
  ["البلقاء", "البلقاء"],
  ["السلط", "البلقاء"],
  ["salt", "البلقاء"],
  ["balqa", "البلقاء"],
  ["مادبا", "مادبا"],
  ["madaba", "مادبا"],
  ["الكرك", "الكرك"],
  ["karak", "الكرك"],
  ["kerak", "الكرك"],
  ["معان", "معان"],
  ["maan", "معان"],
  ["ma'an", "معان"],
  ["الطفيلة", "الطفيلة"],
  ["tafilah", "الطفيلة"],
  ["جرش", "جرش"],
  ["jerash", "جرش"],
  ["عجلون", "عجلون"],
  ["ajloun", "عجلون"],
  ["المفرق", "المفرق"],
  ["mafraq", "المفرق"],
  ["وادي موسى", "العقبة"],
  ["البتراء", "العقبة"],
  ["petra", "العقبة"],
  ["وادي رم", "معان"],
  ["wadi rum", "معان"],
  ["عمان", "عمان"],
  ["amman", "عمان"],
];

function hasArabic(s) {
  return /[\u0600-\u06FF]/.test(String(s || ""));
}

function normKey(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function mapCategory(raw) {
  return CATEGORY_MAP[normKey(raw)] || "restaurant";
}

function mapPrice(raw) {
  const p = PRICE_MAP[normKey(raw)];
  return p || "medium";
}

function parseCoords(url) {
  const m = String(url || "").match(/query=([\d.+-]+),([\d.+-]+)/i);
  if (!m) return null;
  const lat = Number(m[1]);
  const lng = Number(m[2]);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
}

function inferGovernorate(city, area) {
  const blob = `${city} ${area}`.toLowerCase();
  for (const [hint, gov] of GOV_HINTS) {
    if (blob.includes(hint.toLowerCase())) return gov;
  }
  return "عمان";
}

function pickNameAr(name, area, descriptionAr) {
  const n = String(name || "").trim();
  const a = String(area || "").trim();
  const d = String(descriptionAr || "").trim();
  if (hasArabic(n)) return n;
  if (hasArabic(a) && a.length <= 80) return a;
  if (hasArabic(d) && d.length <= 60) return d.split(/[.،\n]/)[0].trim();
  return n || a || "مكان";
}

function dedupeKey(r) {
  return [normKey(r.name), normKey(r.governorate), normKey(r.area), r.category].join("|");
}

function esc(s) {
  return JSON.stringify(String(s ?? ""));
}

if (!fs.existsSync(src)) {
  console.error("Missing file:", src);
  process.exit(1);
}

const wb = XLSX.readFile(src);
const sheet =
  wb.Sheets["Dalni Places"] ||
  wb.Sheets[wb.SheetNames.find((n) => /places/i.test(n))] ||
  wb.Sheets[wb.SheetNames[1]];
if (!sheet) {
  console.error("No places sheet found. Sheets:", wb.SheetNames);
  process.exit(1);
}

const rows = XLSX.utils.sheet_to_json(sheet, { defval: "" });
const seen = new Set();
const places = [];
let skipped = 0;

for (const row of rows) {
  const name = String(row.name || "").trim();
  if (!name) {
    skipped += 1;
    continue;
  }

  const category = mapCategory(row.category);
  const governorate = inferGovernorate(row.city, row.area);
  const area = String(row.area || row.city || "").trim() || governorate;
  const coords = parseCoords(row.google_maps_url);
  const lat = coords?.lat ?? 31.9539;
  const lng = coords?.lng ?? 35.9106;
  const descriptionAr = String(row.description_ar || "").trim();
  const vibe = String(row.vibe || "").trim();
  const bestFor = String(row.best_for || "").trim();
  const tags = [vibe, bestFor, row.category, row.price_level]
    .map((t) => String(t || "").trim())
    .filter(Boolean);

  const draft = {
    name,
    nameAr: pickNameAr(name, area, descriptionAr),
    category,
    priceRange: mapPrice(row.price_level),
    governorate,
    area,
    lat,
    lng,
    descriptionAr: descriptionAr || `${name} — ${area}`,
    description: descriptionAr
      ? descriptionAr
      : [name, area, vibe].filter(Boolean).join(" · "),
    tags: [...new Set(tags)].slice(0, 8),
    googleMapsUrl: String(row.google_maps_url || "").trim() || undefined,
    locationApproximate: true,
  };

  const key = dedupeKey(draft);
  if (seen.has(key)) {
    skipped += 1;
    continue;
  }
  seen.add(key);
  places.push(draft);
}

places.forEach((p, i) => {
  p.id = i + 1;
});

fs.mkdirSync(path.dirname(copyTo), { recursive: true });
if (path.resolve(src) !== path.resolve(copyTo)) {
  fs.copyFileSync(src, copyTo);
}

const header = `/** مولّد تلقائياً — لا تعدّل يدوياً. المصدر: Dalni_Professional_Readable.xlsx
 * التحديث: npm run import:professional-xlsx
 * السجلات: ${places.length} (من ${rows.length} صفاً، تخطي ${skipped})
 */
export const PROFESSIONAL_RAW = `;

const body = places
  .map((p) => {
    const fields = [
      `id:${p.id}`,
      `name:${esc(p.name)}`,
      `nameAr:${esc(p.nameAr)}`,
      `category:${esc(p.category)}`,
      `priceRange:${esc(p.priceRange)}`,
      `governorate:${esc(p.governorate)}`,
      `area:${esc(p.area)}`,
      `lat:${p.lat}`,
      `lng:${p.lng}`,
      `descriptionAr:${esc(p.descriptionAr)}`,
      `description:${esc(p.description)}`,
      `tags:${JSON.stringify(p.tags)}`,
      `locationApproximate:true`,
    ];
    if (p.googleMapsUrl) fields.push(`googleMapsUrl:${esc(p.googleMapsUrl)}`);
    return `  { ${fields.join(", ")} }`;
  })
  .join(",\n");

fs.writeFileSync(outFile, `${header}[\n${body}\n];\n`, "utf8");

console.log("Wrote", outFile);
console.log("Places:", places.length, "| Skipped:", skipped, "| Source copied to", copyTo);
