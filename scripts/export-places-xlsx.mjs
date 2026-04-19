/**
 * يصدّر كل الأماكن من src/data/places.js إلى Excel:
 * - «ملخص المحافظات»
 * - «ملخص التصنيفات»
 * - «ملخص محافظة وتصنيف» — عدد السجلات لكل (محافظة × تصنيف) غير الفارغ
 * - ورقة لكل (محافظة × تصنيف) مثل: كافيهات عمان، مطاعم عمان، سياحة العقبة…
 * - ورقات «أخرى» للتصنيفات غير الستة المعروفة (إن وُجدت)
 *
 * التشغيل: npm run export:xlsx
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import XLSX from "xlsx";
import { PLACES, GOVERNORATE_OPTIONS } from "../src/data/places.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "../data-exports");
const outFile = path.join(outDir, "places-by-category.xlsx");

/** ترتيب التصنيفات — المفتاح يطابق `place.category` */
const CATEGORY_ORDER = [
  ["restaurant", "مطاعم"],
  ["cafe", "كافيهات"],
  ["nature", "طبيعة"],
  ["tourism", "سياحة"],
  ["shopping", "تسوق"],
  ["entertainment", "ترفيه"],
];

/** أسماء أوراق Excel: بدون : \ / * ? [ ] — طول ≤ 31 */
function sanitizeSheetName(name) {
  const cleaned = String(name || "غير_معروف").replace(/[:\\/*?\[\]]/g, " ").trim();
  const short = cleaned.slice(0, 31).trim();
  return short || "Sheet";
}

function placeToRow(p) {
  const branches =
    Array.isArray(p.branches) && p.branches.length
      ? p.branches
          .map((b) =>
            typeof b === "string" ? b : [b.label, b.lat, b.lng].filter((x) => x != null && x !== "").join(" ")
          )
          .join("؛ ")
      : "";
  return {
    id: p.id,
    name: p.name,
    nameAr: p.nameAr,
    governorate: p.governorate,
    area: p.area ?? "",
    category: p.category,
    priceRange: p.priceRange ?? "",
    rating: p.rating ?? "",
    reviewCount: p.reviewCount ?? "",
    lat: p.lat ?? "",
    lng: p.lng ?? "",
    openingHours: p.openingHours ?? "",
    phone: p.phone ?? "",
    emoji: p.emoji ?? "",
    description: p.description ?? "",
    descriptionAr: p.descriptionAr ?? "",
    tags: Array.isArray(p.tags) ? p.tags.join("، ") : "",
    branches,
    image: p.image ?? "",
    color: p.color ?? "",
    accent: p.accent ?? "",
    locationApproximate: p.locationApproximate === true ? "نعم" : p.locationApproximate === false ? "لا" : "",
  };
}

function sortByName(a, b) {
  return (a.nameAr || a.name || "").localeCompare(b.nameAr || b.name || "", "ar");
}

const usedNames = new Set();
function uniqueSheetName(base) {
  let name = sanitizeSheetName(base);
  if (!usedNames.has(name)) {
    usedNames.add(name);
    return name;
  }
  let i = 2;
  while (i < 99) {
    const suffix = ` (${i})`;
    const n = sanitizeSheetName(base.slice(0, 31 - suffix.length) + suffix);
    if (!usedNames.has(n)) {
      usedNames.add(n);
      return n;
    }
    i += 1;
  }
  const fallback = sanitizeSheetName(`${base}-${Date.now()}`);
  usedNames.add(fallback);
  return fallback;
}

/** محافظات مرتبة */
const byGov = new Map();
for (const p of PLACES) {
  const g = p.governorate || "غير مصنّف";
  if (!byGov.has(g)) byGov.set(g, []);
  byGov.get(g).push(p);
}
const govOrder = GOVERNORATE_OPTIONS.map((x) => x.value);
const allGovKeys = [...byGov.keys()];
const sortedGovs = [
  ...govOrder.filter((g) => byGov.has(g)),
  ...allGovKeys.filter((g) => !govOrder.includes(g)).sort((a, b) => a.localeCompare(b, "ar")),
];

const byCat = new Map();
for (const p of PLACES) {
  const c = p.category || "other";
  if (!byCat.has(c)) byCat.set(c, []);
  byCat.get(c).push(p);
}

const knownKeys = new Set(CATEGORY_ORDER.map(([k]) => k));

const wb = XLSX.utils.book_new();

const govSummaryRows = sortedGovs.map((g) => ({
  governorate: g,
  count: byGov.get(g).length,
}));
govSummaryRows.push({ governorate: "الإجمالي", count: PLACES.length });
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(govSummaryRows), uniqueSheetName("ملخص المحافظات"));

const catSummaryRows = [];
for (const [key, labelAr] of CATEGORY_ORDER) {
  const list = byCat.get(key) || [];
  catSummaryRows.push({ category: labelAr, categoryKey: key, count: list.length });
}
let otherTotal = 0;
for (const [key, list] of byCat) {
  if (!knownKeys.has(key)) otherTotal += list.length;
}
if (otherTotal > 0) {
  catSummaryRows.push({ category: "أخرى", categoryKey: "(غير مذكور أعلاه)", count: otherTotal });
}
catSummaryRows.push({ category: "الإجمالي", categoryKey: "", count: PLACES.length });
XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(catSummaryRows), uniqueSheetName("ملخص التصنيفات"));

/** ملخص كل زوج (محافظة × تصنيف) */
const detailSummaryRows = [];
for (const gov of sortedGovs) {
  for (const [key, labelAr] of CATEGORY_ORDER) {
    const list = byGov.get(gov).filter((p) => p.category === key);
    if (!list.length) continue;
    detailSummaryRows.push({
      governorate: gov,
      category: labelAr,
      categoryKey: key,
      count: list.length,
    });
  }
  for (const [key, list] of byCat) {
    if (knownKeys.has(key)) continue;
    const inGov = list.filter((p) => (p.governorate || "غير مصنّف") === gov);
    if (!inGov.length) continue;
    detailSummaryRows.push({
      governorate: gov,
      category: `أخرى (${key})`,
      categoryKey: key,
      count: inGov.length,
    });
  }
}
XLSX.utils.book_append_sheet(
  wb,
  XLSX.utils.json_to_sheet(detailSummaryRows),
  uniqueSheetName("ملخص محافظة وتصنيف")
);

/** ورقة لكل (محافظة × تصنيف) */
for (const gov of sortedGovs) {
  for (const [key, labelAr] of CATEGORY_ORDER) {
    const list = byGov.get(gov).filter((p) => p.category === key);
    if (!list.length) continue;
    const sorted = list.slice().sort(sortByName);
    const title = `${labelAr} ${gov}`;
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sorted.map(placeToRow)), uniqueSheetName(title));
  }
  for (const [key, list] of byCat) {
    if (knownKeys.has(key)) continue;
    const inGov = list.filter((p) => (p.governorate || "غير مصنّف") === gov);
    if (!inGov.length) continue;
    const sorted = inGov.slice().sort(sortByName);
    const title = `أخرى ${gov} ${key}`;
    XLSX.utils.book_append_sheet(wb, XLSX.utils.json_to_sheet(sorted.map(placeToRow)), uniqueSheetName(title));
  }
}

fs.mkdirSync(outDir, { recursive: true });
XLSX.writeFile(wb, outFile);

console.log("Wrote", outFile);
console.log("Sheets:", wb.SheetNames.length, "| Places:", PLACES.length);
