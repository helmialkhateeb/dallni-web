import { PLACE_FEATURE_DEFS } from "../data/placeFeatures.js";

/** تطبيع نص البحث: إزالة الفراغات الزائدة */
export function normalizeSearchQuery(q) {
  return (q ?? "").trim().replace(/\s+/g, " ");
}

const FEATURE_BLOB_CACHE = new WeakMap();

function featureBlobForPlace(place) {
  if (FEATURE_BLOB_CACHE.has(place)) return FEATURE_BLOB_CACHE.get(place);
  const ids = new Set(place.features || []);
  let s = "";
  for (const def of PLACE_FEATURE_DEFS) {
    if (ids.has(def.id)) {
      s += ` ${def.labelAr} ${def.labelEn} ${def.keywords.join(" ")}`;
    }
  }
  FEATURE_BLOB_CACHE.set(place, s);
  return s;
}

/** مرادفات شائعة لتحسين دقة البحث بالعربي/الإنجليزي */
const TOKEN_SYNONYMS = {
  كوفي: ["cafe", "coffee", "قهوة", "coffee shop"],
  قهوة: ["coffee", "cafe", "كوفي"],
  coffee: ["cafe", "قهوة", "كوفي"],
  cafe: ["coffee", "قهوة", "كافيه"],
  مطعم: ["restaurant", "food", "أكل"],
  restaurant: ["مطعم", "food"],
  دراسة: ["study", "هدوء", "quiet", "كتب"],
  study: ["دراسة", "هادي", "quiet"],
  هادي: ["quiet", "calm", "هدوء", "دراسة"],
  رووف: ["rooftop", "roof", "سطح", "إطلالة"],
  rooftop: ["رووف", "سطح", "view"],
  عائلي: ["family", "kids", "عائلة"],
  family: ["عائلي", "عائلة"],
  ترند: ["trending", "popular", "شهير"],
  حلويات: ["dessert", "sweet", "cake", "حلا"],
  طبيعة: ["nature", "outdoor", "hiking"],
  سياحة: ["tourism", "visit", "sightseeing"],
};

function expandToken(tok) {
  const tl = tok.toLowerCase();
  const syn = TOKEN_SYNONYMS[tok] || TOKEN_SYNONYMS[tl] || [];
  return new Set([tok, tl, ...syn]);
}

function buildSearchBlob(place) {
  const fields = [
    place.nameAr,
    place.name,
    place.area,
    place.descriptionAr || "",
    place.description || "",
    ...(place.tags || []),
    featureBlobForPlace(place),
  ];
  return fields
    .filter((f) => typeof f === "string" && f)
    .join(" ")
    .toLowerCase();
}

/**
 * مطابقة بحث: كل الكلمات (AND) — كل كلمة قد تطابق المرادفات أو الحقول أو خصائص المكان.
 */
export function placeMatchesSearch(place, rawQuery) {
  const q = normalizeSearchQuery(rawQuery);
  if (!q) return true;
  const tokens = q.split(" ").filter(Boolean);
  if (!tokens.length) return true;

  const blob = buildSearchBlob(place);

  return tokens.every((tok) => {
    const variants = expandToken(tok);
    for (const v of variants) {
      const vl = v.toLowerCase();
      if (vl && blob.includes(vl)) return true;
    }
    return false;
  });
}
