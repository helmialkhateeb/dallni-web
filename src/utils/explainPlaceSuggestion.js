/**
 * «سبب الاقتراح» — نص قصير يبني ثقة (بدون نموذج خارجي).
 */
export function explainPlaceSuggestion({
  ar,
  place,
  distanceKm,
  sortMode,
  featureFilterIds = [],
}) {
  const parts = [];
  const feats = new Set(place.features || []);

  if (distanceKm != null && Number.isFinite(distanceKm) && distanceKm <= 12) {
    parts.push(ar ? "قريب من موقعك" : "Near your location");
  }
  const r = Number(place.rating) || 0;
  const n = Number(place.reviewCount) || 0;
  if (r >= 4.3 && n >= 8) {
    parts.push(ar ? "تقييم عالي ومراجعات كافية" : "High rating & solid reviews");
  } else if (r >= 4 && n >= 3) {
    parts.push(ar ? "تقييم جيد" : "Good ratings");
  }

  if (sortMode === "trending") {
    parts.push(ar ? "ضمن الأكثر رواجاً الآن" : "Among what’s trending now");
  }
  if (sortMode === "nearby" && distanceKm != null && Number.isFinite(distanceKm)) {
    parts.push(ar ? "متقدّم في ترتيب «الأقرب»" : "Ranked high in «nearby» order");
  }

  const matched = (featureFilterIds || []).filter((id) => feats.has(id));
  if (matched.length) {
    parts.push(ar ? "يطابق فلاترك الحالية" : "Matches your active filters");
  }

  if (feats.has("study_quiet") && !matched.includes("study_quiet")) {
    parts.push(ar ? "مزاج هادي" : "Chill vibe");
  }

  if (!parts.length) return null;
  const head = ar ? "اخترناه لأنه: " : "Here because: ";
  const sep = ar ? " · " : " · ";
  return head + parts.slice(0, 3).join(sep);
}
