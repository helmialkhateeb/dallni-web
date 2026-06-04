/**
 * يقرأ ملف الإثراء من Downloads (أو مسار تمريره) ويكتب إلى data-exports:
 * - dalni_enriched_deduped: بدون تكرار أماكن (place_id أولاً، ثم رابط خرائط مميز، ثم الاسم+المدينة)
 * - not_in_app_by_maps_url: صفوف برابط خرائط «مميز» لا يطابق أي مكان في PLACES
 * - not_in_app_but_name_collision: اسم إنجليزي مطابق لـ PLACES.name لكن الرابط المميز مختلف أو غائب
 * - summary / guide: من الملف الأصلي إن وُجدت
 *
 * ملاحظة: روابط `google.com/maps/search/` عامة لكل الصفوف — لا تُستخدم كمفتاح تفريق.
 *
 * التشغيل: npm run import:enriched-xlsx
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import XLSX from "xlsx";
import { PLACES } from "../src/data/places.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const defaultSrc = path.join(
  process.env.USERPROFILE || "",
  "Downloads",
  "Dalni_Enriched_No_Shopping_Expanded.xlsx",
);
const src = process.argv[2] || defaultSrc;
const outDir = path.join(__dirname, "../data-exports");
const outFile = path.join(outDir, "Dalni_Enriched_No_Shopping_Expanded.xlsx");

function normUrl(u) {
  if (!u || typeof u !== "string") return "";
  const s = u
    .trim()
    .toLowerCase()
    .replace(/^https?:\/\//, "");
  return s.replace(/\/$/, "").split("?")[0];
}

/** رابط عام لا يميّز مكاناً واحداً — لا يُستخدم لتفريق الصفوف */
function isGenericGoogleMapsUrl(u) {
  if (!u) return true;
  if (u.includes("google.com/maps/search")) return true;
  if (u === "maps.google.com" || u.startsWith("maps.google.com/?")) return true;
  return false;
}

function normName(s) {
  return String(s || "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function dedupeKey(r) {
  const id = String(r.place_id || "").trim();
  if (id) return `id:${id}`;
  const url = normUrl(r.google_maps_url);
  if (url && !isGenericGoogleMapsUrl(url)) return `url:${url}`;
  return `n:${normName(r.name)}|${normName(r.city)}|${normName(r.area)}`;
}

function appendSheetFromOtherWb(destWb, srcWb, name) {
  if (!srcWb.SheetNames.includes(name)) return;
  const rows = XLSX.utils.sheet_to_json(srcWb.Sheets[name], { defval: "" });
  if (!rows.length) return;
  XLSX.utils.book_append_sheet(destWb, XLSX.utils.json_to_sheet(rows), name);
}

if (!fs.existsSync(src)) {
  console.error("Missing file:", src);
  process.exit(1);
}

fs.mkdirSync(outDir, { recursive: true });

const wb = XLSX.readFile(src);
const sheetName = wb.SheetNames.includes("dalni_enriched_places")
  ? "dalni_enriched_places"
  : wb.SheetNames[0];
const rows = XLSX.utils.sheet_to_json(wb.Sheets[sheetName], { defval: "" });

const appMapUrls = new Set(
  PLACES.map((p) => normUrl(p.googleMapsUrl)).filter(
    (u) => u && !isGenericGoogleMapsUrl(u),
  ),
);
const appNames = new Set(
  PLACES.map((p) => normName(p.name)).filter(Boolean),
);

const seen = new Set();
const deduped = [];
for (const r of rows) {
  const k = dedupeKey(r);
  if (seen.has(k)) continue;
  seen.add(k);
  deduped.push(r);
}

const notInAppByUrl = deduped.filter((r) => {
  const u = normUrl(r.google_maps_url);
  if (!u || isGenericGoogleMapsUrl(u)) return false;
  return !appMapUrls.has(u);
});

const notInAppButNameCollision = deduped.filter((r) => {
  const n = normName(r.name);
  if (!n || !appNames.has(n)) return false;
  const u = normUrl(r.google_maps_url);
  if (!u || isGenericGoogleMapsUrl(u)) return true;
  return !appMapUrls.has(u);
});

const outWb = XLSX.utils.book_new();
XLSX.utils.book_append_sheet(
  outWb,
  XLSX.utils.json_to_sheet(deduped),
  "dalni_enriched_deduped",
);
XLSX.utils.book_append_sheet(
  outWb,
  XLSX.utils.json_to_sheet(notInAppByUrl),
  "not_in_app_by_maps_url",
);
XLSX.utils.book_append_sheet(
  outWb,
  XLSX.utils.json_to_sheet(notInAppButNameCollision),
  "not_in_app_but_name_collision",
);

appendSheetFromOtherWb(outWb, wb, "summary");
appendSheetFromOtherWb(outWb, wb, "guide");

XLSX.writeFile(outWb, outFile);

console.log("Wrote:", outFile);
console.log(
  "Rows: original",
  rows.length,
  "| deduped",
  deduped.length,
  "| not in app (distinct maps URL)",
  notInAppByUrl.length,
  "| name match app, URL differs/generic",
  notInAppButNameCollision.length,
);
