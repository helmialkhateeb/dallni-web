/**
 * يقسّم EXTRA_RAW إلى ملفات تحت src/data/places/extra/
 * (يقرأ التجميع الحالي من index.js ثم يعيد كتابة الملفات).
 *
 *   node scripts/split-extra-raw-amman.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { EXTRA_RAW } from "../src/data/places/extra/index.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "../src/data/places/extra");

const AMMAN = "عمان";

/** ترتيب دمج ملفات عمّان */
const AMMAN_CATEGORY_ORDER = [
  ["restaurant", "AMMAN_RESTAURANT_RAW", "ammanRestaurant.js"],
  ["cafe", "AMMAN_CAFE_RAW", "ammanCafe.js"],
  ["shopping", "AMMAN_SHOPPING_RAW", "ammanShopping.js"],
  ["entertainment", "AMMAN_ENTERTAINMENT_RAW", "ammanEntertainment.js"],
  ["tourism", "AMMAN_TOURISM_RAW", "ammanTourism.js"],
  ["nature", "AMMAN_NATURE_RAW", "ammanNature.js"],
];

function prettyItem(obj) {
  const s = JSON.stringify(obj, null, 2);
  return s
    .split("\n")
    .map((line) => `  ${line}`)
    .join("\n");
}

function writeModule(filePath, exportName, titleAr, items) {
  const inner = items.length ? `${items.map((o) => prettyItem(o)).join(",\n")}\n` : "";
  const head = `/**\n * ${titleAr}\n * مولّد من scripts/split-extra-raw-amman.mjs — عدد السجلات: ${items.length}\n */\n`;
  const body = `${head}export const ${exportName} = [\n${inner}];\n`;
  fs.writeFileSync(filePath, body, "utf8");
}

fs.mkdirSync(outDir, { recursive: true });

const amman = EXTRA_RAW.filter((p) => p.governorate === AMMAN);
const jordan = EXTRA_RAW.filter((p) => p.governorate !== AMMAN);

const byCat = new Map();
for (const [, , fname] of AMMAN_CATEGORY_ORDER) {
  byCat.set(fname, []);
}
for (const p of amman) {
  const cat = p.category === "chill" ? "nature" : p.category;
  const row = AMMAN_CATEGORY_ORDER.find(([c]) => c === cat);
  const fname = row ? row[2] : null;
  if (!fname) {
    console.warn("Unknown category for Amman place id", p.id, p.category);
    const fallback = "ammanNature.js";
    byCat.get(fallback).push(p);
    continue;
  }
  byCat.get(fname).push(p);
}

const titles = {
  "ammanRestaurant.js": "أماكن إضافية — عمّان — مطاعم",
  "ammanCafe.js": "أماكن إضافية — عمّان — كافيهات",
  "ammanShopping.js": "أماكن إضافية — عمّان — تسوق",
  "ammanEntertainment.js": "أماكن إضافية — عمّان — ترفيه",
  "ammanTourism.js": "أماكن إضافية — عمّان — سياحة",
  "ammanNature.js": "أماكن إضافية — عمّان — طبيعة",
};

for (const [cat, exportName, fname] of AMMAN_CATEGORY_ORDER) {
  const items = byCat.get(fname) || [];
  writeModule(path.join(outDir, fname), exportName, titles[fname] || fname, items);
  console.log(fname, items.length);
}

writeModule(
  path.join(outDir, "extraJordan.js"),
  "EXTRA_JORDAN_RAW",
  "أماكن إضافية — خارج عمّان (كل المحافظات الأخرى)",
  jordan
);
console.log("extraJordan.js", jordan.length);
console.log("Total EXTRA_RAW", EXTRA_RAW.length, "=", amman.length + jordan.length);
