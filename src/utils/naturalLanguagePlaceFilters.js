import { normalizeSearchQuery } from "./matchSearch.js";

/**
 * يفهم جمل عادية (عربي/إنجليزي) ويحوّلها إلى فلاتر مقترحة — بدون استدعاء نموذج خارجي.
 * يُستخدم مع شريط «دلّني فهمك هيك…» وزر تطبيق يدوي.
 */
export function interpretNaturalPlaceWish(raw) {
  const q = normalizeSearchQuery(raw);
  if (!q || q.length < 2) return null;
  const lower = q.toLowerCase();

  const chips = [];
  const mergeFeatureIds = [];

  if (/هادي|هادئ|هدوء|هادية|هادئه|quiet|chill|calm|study|كتب|دراسة/.test(lower)) {
    chips.push({ key: "quiet", ar: "هادي 😌", en: "Chill 😌" });
    mergeFeatureIds.push("study_quiet");
  }
  if (/رخيص|بسعر|مناسب|طلاب|طلابي|budget|cheap|affordable|ما بدي غالي/.test(lower)) {
    chips.push({ key: "cheap", ar: "رخيص 💸", en: "Budget 💸" });
  }
  if (/قريب|قريبة|بالقرب|قريبين|near|close|walking distance/.test(lower)) {
    chips.push({ key: "near", ar: "قريب 📍", en: "Nearby 📍" });
  }
  if (/ترند|رواج|شائع|شهير|trending|popular|buzz/.test(lower)) {
    chips.push({ key: "trend", ar: "ترند 🔥", en: "Trending 🔥" });
  }
  if (/سهر|ليل|متأخر|مفتوح.*ليل|open late|midnight|١٢|12\s*(ص|am)/i.test(lower)) {
    chips.push({ key: "late", ar: "مفتوح متأخر 🌙", en: "Late hours 🌙" });
    mergeFeatureIds.push("late_hours");
  }
  if (/عائلة|عائلي|عيال|أطفال|family|kids|children/.test(lower)) {
    chips.push({ key: "family", ar: "عائلي 👨‍👩‍👧", en: "Family 👨‍👩‍👧" });
    mergeFeatureIds.push("family_friendly");
  }
  if (/فاخر|غالي|لاونج|premium|luxury|upscale|vip/.test(lower)) {
    chips.push({ key: "premium", ar: "فاخر ✨", en: "Premium ✨" });
    mergeFeatureIds.push("premium");
  }

  if (!chips.length) return null;

  let sortMode = null;
  if (chips.some((c) => c.key === "near")) sortMode = "nearby";
  else if (chips.some((c) => c.key === "trend")) sortMode = "trending";

  const hasCheap = chips.some((c) => c.key === "cheap");
  const suggestClearSearch =
    /(بدي|أبي|ابي|ابغى|دور على|دوري|want|looking for|need|show me|find me)/i.test(q) &&
    chips.length > 0;

  return {
    chips,
    apply: {
      mergeFeatureIds: [...new Set(mergeFeatureIds)],
      /** إن وُجد «رخيص» نضبط السعر؛ وإلا لا نغيّر السعر عند التطبيق */
      priceFilter: hasCheap ? "cheap" : undefined,
      sortMode,
    },
    suggestClearSearch,
  };
}
