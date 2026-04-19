/**
 * يحمّل صوراً فوتوغرافية (Pexels / Unsplash) إلى public/places/
 * لتعرض محلياً — أوضح وأقرب لواقعية ثابتة دون اعتماد على hotlink فقط.
 *
 * تشغيل: node scripts/download-place-photos.mjs
 */
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outDir = path.join(__dirname, "..", "public", "places");

const unsplash = (id) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1600&q=86`;
const pexels = (id) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=1600&dpr=2`;

/** [ملف محلي, رابط] */
const ASSETS = [
  ["petra.jpg", pexels(4388292)],
  ["wadi-rum.jpg", unsplash("1509316975850-ff9c5deb0cd9")],
  ["dead-sea.jpg", pexels(2253829)],
  ["jerash.jpg", pexels(2901209)],
  ["roman-ruins.jpg", pexels(2901211)],
  ["castle-karak.jpg", unsplash("1515542622106-78bda8ba0e5b")],
  ["castle-ajloun.jpg", unsplash("1596484552834-6a58f850e0a1")],
  ["mountain-panorama.jpg", unsplash("1464822759023-fed622ff2c3b")],
  ["red-sea-aqaba.jpg", unsplash("1559827260-dc66d52bef19")],
  ["reserve-nature.jpg", unsplash("1506905925346-21bda4d32df4")],
  ["coastal-sky.jpg", pexels(1450360)],
  ["sea-horizon.jpg", pexels(1546776)],
  ["falafel-meze.jpg", pexels(1640772)],
  ["feast-table.jpg", pexels(1640777)],
  ["restaurant-dining.jpg", unsplash("1544025162-d76694265947")],
  ["grill-meat.jpg", unsplash("1555939594-58d7cb561ad1")],
  ["grill-restaurant.jpg", unsplash("1558030006-450675393462")],
  ["fine-dining.jpg", unsplash("1414235077428-338989a2e8c0")],
  ["lebanese-food.jpg", unsplash("1551218808-94e220e084d2")],
  ["mall-modern.jpg", pexels(2382665)],
  ["mall-interior.jpg", pexels(1267320)],
  ["shopping-arcade.jpg", unsplash("1441986300917-64674bd600d8")],
  ["entertainment-venue.jpg", unsplash("1514565131-fce0801e5785")],
  ["funfair-night.jpg", unsplash("1449824913935-59a10b8d2000")],
  ["dessert-cafe.jpg", unsplash("1555507036-ab1f4038808a")],
  ["juice-fresh.jpg", pexels(2292953)],
  ["rooftop-view.jpg", unsplash("1469474968028-56623f02e42e")],
  ["art-studio.jpg", pexels(7689720)],
  ["books-cafe.jpg", pexels(1029243)],
  ["italian-food.jpg", pexels(1449775)],
  ["japanese-food.jpg", pexels(1007657)],
  ["tropical-green.jpg", pexels(1366919)],
  ["latte-specialty.jpg", pexels(674574)],
  ["coffee-bar.jpg", unsplash("1495474472287-4d71bcdd2085")],
  ["coffee-latte.jpg", unsplash("1511920170033-f8396924c348")],
  ["coffee-pour.jpg", unsplash("1509042239860-f550ce710b93")],
  ["coffee-shop.jpg", unsplash("1445116572660-236099ec97a0")],
  ["coffee-interior.jpg", unsplash("1517248135467-4c7edcad34c4")],
  ["coffee-dark.jpg", unsplash("1559925393-8be0ec4767c8")],
  ["coffee-cosy.jpg", unsplash("1554118811-1e0d58224f24")],
  ["drinks-cold.jpg", pexels(3184183)],
  ["cafe-pastries.jpg", pexels(3184193)],
];

fs.mkdirSync(outDir, { recursive: true });

let ok = 0;
for (const [name, url] of ASSETS) {
  const dest = path.join(outDir, name);
  const res = await fetch(url, {
    headers: {
      "User-Agent": "DalniPlaceAssets/1.0 (place listing app; educational)",
    },
  });
  if (!res.ok) {
    console.error("FAIL", name, res.status, url.slice(0, 70));
    process.exitCode = 1;
    continue;
  }
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(dest, buf);
  console.log("ok", name, (buf.length / 1024).toFixed(0), "KB");
  ok++;
}
console.log("done", ok, "/", ASSETS.length);
