/**
 * يصفّي قائمة الأماكن حسب إجابات الاستبيان ثم يختار واحداً عشوائياً.
 * إذا ضاقت النتائج يخفّف الشروط تدريجياً حتى لا يبقى فارغاً.
 */
export function pickPlaceByQuiz(places, answers) {
  const category = answers?.category ?? null;
  const priceRange = answers?.priceRange ?? null;
  const featureId = answers?.featureId ?? null;

  if (!Array.isArray(places) || places.length === 0) return null;

  function filterPool(list, useCategory, usePrice, useFeature) {
    let p = list;
    if (useCategory && category) p = p.filter((x) => x.category === category);
    if (usePrice && priceRange) p = p.filter((x) => x.priceRange === priceRange);
    if (useFeature && featureId) {
      const withF = p.filter((x) => (x.features || []).includes(featureId));
      if (withF.length) p = withF;
    }
    return p;
  }

  let pool = filterPool(places, true, true, true);
  if (!pool.length) pool = filterPool(places, true, true, false);
  if (!pool.length) pool = filterPool(places, true, false, false);
  if (!pool.length) pool = filterPool(places, false, true, false);
  if (!pool.length) pool = [...places];

  const i = Math.floor(Math.random() * pool.length);
  return pool[i] ?? null;
}
