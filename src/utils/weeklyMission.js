/**
 * «مهمة الأسبوع» — اختيار حتمي أسبوعي من قائمة الأماكن (نفس الأسبوع = نفس الاختيار).
 * يفضّل تقييماً عالياً مع حركة مراجعات معقولة ضمن المحافظة المفلترة.
 */

function isoWeekYearKey(d = new Date()) {
  const date = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
  const dayNum = date.getUTCDay() || 7;
  date.setUTCDate(date.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(date.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((date - yearStart) / 86400000 + 1) / 7);
  return `${date.getUTCFullYear()}-W${String(weekNo).padStart(2, "0")}`;
}

function hashStr(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * @param {object[]} places — مفلترة مسبقاً (مثلاً حسب المحافظة)
 * @returns {object | null}
 */
export function pickWeeklyMissionPlace(places) {
  if (!Array.isArray(places) || places.length === 0) return null;

  const key = isoWeekYearKey();
  const scored = places
    .filter((p) => p.id != null)
    .map((p) => {
      const r = Number(p.rating) || 0;
      const n = Number(p.reviewCount) || 0;
      const quality = r * Math.log10(n + 12);
      return { p, quality };
    })
    .sort((a, b) => b.quality - a.quality);

  const top = scored.slice(0, Math.min(24, scored.length));
  if (top.length === 0) return null;

  const idx = hashStr(`${key}:${places[0]?.governorate || "all"}`) % top.length;
  return top[idx].p;
}

export function weeklyMissionLabel(lang) {
  return lang === "ar" ? "مهمة الأسبوع" : "Weekly mission";
}
