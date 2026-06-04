import { getHomeTimeSuggestion } from "./homeTimeSuggestion.js";

/**
 * اقتراحات استباقية بسيطة (وقت + آخر فئة تصفّحتها).
 * يمكن لاحقاً ربطها بـ API جو/توصيات.
 */
export function getProactiveDalniPrompt(ar, { hour, lastCategory, hasLocation }) {
  const s = getHomeTimeSuggestion({ hour, lastCategory, hasLocation });
  const title = ar ? s.titleAr : s.titleEn;
  const primary = s.primary;
  const emoji =
    s.slotId === "night"
      ? "🌙"
      : s.slotId.startsWith("morning")
        ? "☕"
        : s.slotId === "afternoon"
          ? "🌤️"
          : s.slotId.includes("restaurant")
            ? "🍽️"
            : s.slotId.includes("nearby")
              ? "📍"
              : "🌆";
  return {
    emoji,
    title,
    actionLabel: ar ? primary.labelAr : primary.labelEn,
    to: primary.to,
  };
}
