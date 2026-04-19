import fs from "fs";

const s = fs.readFileSync("src/data/places.js", "utf8");
const m = [
  ...s.matchAll(/photo\("([0-9]+-[a-f0-9]+)"\)/g),
  ...s.matchAll(/"([0-9]{13}-[a-f0-9]+)"/g),
].map((x) => x[1]);
const ids = [...new Set(m)];
const q = "?auto=format&fit=crop&w=400&q=88";
const results = await Promise.all(
  ids.map((id) =>
    fetch(`https://images.unsplash.com/photo-${id}${q}`).then((r) => ({ id, status: r.status, ok: r.ok }))
  )
);
for (const r of results.filter((x) => !x.ok)) console.log("FAIL", r.id, r.status);
const ok = results.filter((x) => x.ok).map((x) => x.id);
console.log("ok", ok.length, "/", results.length);
console.log(ok.join("\n"));
