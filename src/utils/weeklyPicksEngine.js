import { derivePlaceMoodTags } from "./placeMoodTags.js";

/** @typedef {'sunny'|'rainy'|'cloudy'|'auto'} WeatherHint */

/**
 * @param {object} ctx
 * @param {Date} ctx.now
 * @param {WeatherHint} ctx.weather
 * @param {string|null|undefined} ctx.selectedMoodAr
 * @param {object[]} catalog
 */
export function resolveWeeklyPicks(ctx, catalog) {
  const now = ctx.now instanceof Date ? ctx.now : new Date();
  const h = now.getHours();
  const wd = now.getDay();
  const isWeekend = wd === 5 || wd === 6;
  const weather = ctx.weather || "auto";
  const moodPick = ctx.selectedMoodAr || null;

  const withTags = catalog.map((p) => ({
    place: p,
    moods: derivePlaceMoodTags(p),
  }));

  function prefer(pred) {
    const yes = withTags.filter((x) => pred(x.place, x.moods));
    if (yes.length >= 3) return yes.map((x) => x.place);
    const rest = withTags.filter((x) => !pred(x.place, x.moods));
    return [...yes, ...rest].map((x) => x.place);
  }

  function containsAny(moods, keys) {
    return keys.some((k) => moods.includes(k));
  }

  let headlineAr = "";
  let headlineEn = "";
  let pool = [...catalog];

  if (weather === "rainy") {
    headlineAr = "جو مطرّي — دفاية وقعدة داخل";
    headlineEn = "Rainy mood — cozy indoor picks";
    pool = prefer((p, moods) =>
      containsAny(moods, ["رايق", "عائلي"]) || p.category === "restaurant" || p.category === "cafe",
    );
  } else if (weather === "sunny") {
    headlineAr = "شمس حلوة — سطح وبرّا";
    headlineEn = "Sunny day — rooftops & outdoors";
    pool = prefer((p, moods) =>
      containsAny(moods, ["مع الأصدقاء", "مغامرة"]) || p.category === "nature" || p.category === "tourism",
    );
  } else if (isWeekend) {
    headlineAr = "ويكند — أنشطة وطلعات";
    headlineEn = "Weekend — activities & outings";
    pool = prefer((p, moods) =>
      containsAny(moods, ["مع الأصدقاء", "عائلي"]) || p.category === "entertainment" || p.category === "tourism",
    );
  } else if (h >= 21 || h <= 3) {
    headlineAr = "وقت سهر — أماكن تفتح متأخر";
    headlineEn = "Late night — places that stay open";
    pool = prefer((p, moods) => moods.includes("مع الأصدقاء") || p.category === "entertainment" || p.category === "cafe");
  } else {
    const month = now.getMonth() + 1;
    const seasonAr =
      month >= 3 && month <= 5 ? "ربيع" : month >= 6 && month <= 8 ? "صيف" : month >= 9 && month <= 11 ? "خريف" : "شتاء";
    const seasonEn =
      month >= 3 && month <= 5 ? "spring" : month >= 6 && month <= 8 ? "summer" : month >= 9 && month <= 11 ? "autumn" : "winter";
    headlineAr = `اختيارات الأسبوع — ${seasonAr}`;
    headlineEn = `This week — ${seasonEn}`;
  }

  if (moodPick) {
    const filtered = withTags.filter((x) => x.moods.includes(moodPick)).map((x) => x.place);
    if (filtered.length >= 2) {
      pool = filtered;
      headlineAr = `مناسب لمزاجك: ${moodPick}`;
      headlineEn = `Matched to your vibe: ${moodPick}`;
    }
  }

  const subtitleAr = "تتغير كل أسبوع حسب الجو والمزاج";
  const subtitleEn = "Refreshes with weather, season, and your mood";

  const picks = pool.slice(0, 4);
  const fallback = [...catalog].sort(
    (a, b) => (Number(b.reviewCount) || 0) - (Number(a.reviewCount) || 0) || (Number(b.rating) || 0) - (Number(a.rating) || 0),
  );
  const finalPicks = picks.length >= 3 ? picks : fallback.slice(0, 4);

  return {
    headlineAr,
    headlineEn,
    subtitleAr,
    subtitleEn,
    places: finalPicks,
  };
}
