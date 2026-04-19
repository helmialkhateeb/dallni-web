import fs from "fs";

const p = "c:/Users/user/OneDrive/Desktop/html/html/dalni-app (5).jsx";
const s = fs.readFileSync(p, "utf8");
const key = "const PLACES = [";
const i = s.indexOf(key);
if (i < 0) throw new Error("not found");
let depth = 0;
const start = i + key.length - 1;
for (let k = start; k < s.length; k++) {
  const c = s[k];
  if (c === "[") depth++;
  else if (c === "]") {
    depth--;
    if (depth === 0) {
      let body = s.slice(start, k + 1);
      body = body.replace(/category:"chill"/g, 'category:"nature"');
      body = body.replace(/, color:"#[^"]+", accent:"#[^"]+"/g, "");
      const out = `export const LEGACY_RAW = ${body};\n`;
      fs.writeFileSync(new URL("../src/data/placesLegacy.js", import.meta.url), out, "utf8");
      console.log("OK", out.length);
      break;
    }
  }
}
