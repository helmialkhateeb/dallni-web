import { distanceKmToPlace } from "./geo.js";

/** كم مكاناً نأخذ من الأقرب عند «قريب مني» قبل العشوائية — أدق جغرافياً */
const NEAR_ME_TOP_K = 14;

/**
 * ترتيب تخفيف الشروط: نحافظ على الفئة والمحافظة والمنطقة أطول ما أمكن،
 * ثم الميزانية، ثم الخاصية — ولا نلغي فئة المستخدم إلا كملاذ أخير.
 */
function relaxationTries(answers) {
  const category = answers?.category ?? null;
  const governorate = answers?.governorate ?? null;
  const area = answers?.area ?? null;
  const priceRange = answers?.priceRange ?? null;
  const featureId = answers?.featureId ?? null;

  const hasC = Boolean(category);
  const hasG = Boolean(governorate);
  const hasA = Boolean(area);
  const hasPr = Boolean(priceRange);
  const hasF = Boolean(featureId);

  const tries = [];
  const key = (u) => `${u.c}|${u.g}|${u.a}|${u.pr}|${u.f}`;
  const add = (u) => {
    const k = key(u);
    if (!tries.some((x) => key(x) === k)) tries.push(u);
  };

  add({ c: hasC, g: hasG, a: hasA, pr: hasPr, f: hasF });
  if (hasF) add({ c: hasC, g: hasG, a: hasA, pr: hasPr, f: false });
  if (hasPr) add({ c: hasC, g: hasG, a: hasA, pr: false, f: false });
  if (hasA) add({ c: hasC, g: hasG, a: false, pr: false, f: false });
  if (hasG) add({ c: hasC, g: false, a: false, pr: false, f: false });
  add({ c: false, g: false, a: false, pr: false, f: false });

  return tries;
}

/**
 * يصفّي قائمة الأماكن حسب إجابات الاستبيان ثم يختار واحداً عشوائياً.
 * إذا ضاقت النتائج يخفّف الشروط تدريجياً (بدون كسر الفئة/المحافظة قبل أوانهما).
 *
 * @param {object[]} places
 * @param {object} answers
 * @param {{ excludeIds?: (number|string)[]; userLat?: number; userLng?: number }} [options]
 */
export function pickPlaceByQuiz(places, answers, options = {}) {
  const category = answers?.category ?? null;
  const governorate = answers?.governorate ?? null;
  const area = answers?.area ?? null;
  const priceRange = answers?.priceRange ?? null;
  const featureId = answers?.featureId ?? null;
  const nearMe = Boolean(answers?.nearMe);

  const excludeIds = new Set(
    (Array.isArray(options.excludeIds) ? options.excludeIds : [])
      .map((id) => Number(id))
      .filter((n) => Number.isFinite(n)),
  );

  const userLat = options.userLat;
  const userLng = options.userLng;
  const hasUser = Number.isFinite(userLat) && Number.isFinite(userLng);

  if (!Array.isArray(places) || places.length === 0) return null;

  /**
   * @param {typeof places} list
   * @param {{ c: boolean; g: boolean; a: boolean; pr: boolean; f: boolean }} u
   */
  function filterPool(list, u) {
    let p = list;
    if (u.c && category) p = p.filter((x) => x.category === category);
    if (u.g && governorate) p = p.filter((x) => x.governorate === governorate);
    if (u.a && area) p = p.filter((x) => String(x.area || "").trim() === area);
    if (u.pr && priceRange) p = p.filter((x) => x.priceRange === priceRange);
    if (u.f && featureId) {
      const withF = p.filter((x) => Array.isArray(x.features) && x.features.includes(featureId));
      if (withF.length) p = withF;
    }
    return p;
  }

  const tries = relaxationTries(answers);

  function applyExclude(list) {
    if (!excludeIds.size) return list;
    const out = list.filter((p) => !excludeIds.has(Number(p.id)));
    return out.length ? out : list;
  }

  let pool = [];
  for (const u of tries) {
    pool = applyExclude(filterPool(places, u));
    if (pool.length) break;
  }

  if (!pool.length) pool = applyExclude([...places]);
  if (!pool.length) pool = [...places];

  if (nearMe && hasUser && pool.length) {
    const sorted = [...pool].sort(
      (a, b) => distanceKmToPlace(userLat, userLng, a) - distanceKmToPlace(userLat, userLng, b),
    );
    const k = Math.min(NEAR_ME_TOP_K, sorted.length);
    pool = sorted.slice(0, k);
  }

  const i = Math.floor(Math.random() * pool.length);
  return pool[i] ?? null;
}
