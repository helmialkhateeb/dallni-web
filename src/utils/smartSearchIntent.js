/** تحليل نية بحث بالعربية (تصنيف، مزاج، سعر، موقع، نشاط) — للعرض وتوسيع استعلام التصفّح. */

function uniq(xs) {
  return [...new Set(xs.filter(Boolean))];
}

function hit(map, q, bucket) {
  for (const [key, vals] of Object.entries(map)) {
    if (q.includes(key)) bucket.push(...vals);
  }
}

const CATEGORY_HITS = {
  مطعم: ["مطعم"],
  مطاعم: ["مطعم"],
  مقهى: ["مقهى"],
  كوفي: ["مقهى"],
  قهوة: ["مقهى"],
  سينما: ["ترفيه"],
  ترفيه: ["ترفيه"],
  تسوق: ["تسوق"],
  مول: ["تسوق"],
  طبيعة: ["طبيعة"],
  برا: ["طبيعة"],
  برّا: ["طبيعة"],
  عائلي: ["عائلي"],
};

const MOOD_HITS = {
  هادي: ["رايق"],
  هادئ: ["رايق"],
  رايق: ["رايق"],
  فخم: ["فخم"],
  فخمة: ["فخم"],
  أصدقاء: ["مع الأصدقاء"],
  صحاب: ["مع الأصدقاء"],
  صحبة: ["مع الأصدقاء"],
  طلعة: ["مع الأصدقاء"],
  عائلي: ["عائلي"],
  مغامرة: ["مغامرة"],
  مغامر: ["مغامرة"],
  مميز: ["جديد ومميز"],
  جديد: ["جديد ومميز"],
};

const PRICE_HITS = {
  رخيص: ["رخيص"],
  ارخص: ["رخيص"],
  توفير: ["رخيص"],
  غالي: ["غالي"],
};

const LOCATION_HITS = {
  عمان: ["عمان"],
  الزرقاء: ["الزرقاء"],
  اربد: ["إربد"],
  إربد: ["إربد"],
  البحر: ["البحر الميت"],
  البترا: ["البترا"],
  "وادي رم": ["وادي رم"],
  العقبة: ["العقبة"],
};

const ACTIVITY_HITS = {
  دراسة: ["دراسة"],
  اطلع: ["مشاهدة"],
  سهر: ["سهر"],
  ليل: ["سهر"],
  صباح: ["صباح"],
};

/**
 * @param {string} input
 * @returns {{
 *   categoryKeywords: string[],
 *   moodKeywords: string[],
 *   priceKeywords: string[],
 *   locationKeywords: string[],
 *   activityKeywords: string[],
 *   raw: string,
 * }}
 */
export function parseSearchIntent(input) {
  const raw = String(input ?? "").trim();
  const q = raw.toLowerCase();
  if (!q) {
    return {
      categoryKeywords: [],
      moodKeywords: [],
      priceKeywords: [],
      locationKeywords: [],
      activityKeywords: [],
      raw,
    };
  }
  const cats = [];
  const moods = [];
  const prices = [];
  const locs = [];
  const acts = [];
  hit(CATEGORY_HITS, q, cats);
  hit(MOOD_HITS, q, moods);
  hit(PRICE_HITS, q, prices);
  hit(LOCATION_HITS, q, locs);
  hit(ACTIVITY_HITS, q, acts);
  return {
    categoryKeywords: uniq(cats),
    moodKeywords: uniq(moods),
    priceKeywords: uniq(prices),
    locationKeywords: uniq(locs),
    activityKeywords: uniq(acts),
    raw,
  };
}

export function intentHasAny(intent) {
  return (
    intent.categoryKeywords.length > 0 ||
    intent.moodKeywords.length > 0 ||
    intent.priceKeywords.length > 0 ||
    intent.locationKeywords.length > 0 ||
    intent.activityKeywords.length > 0
  );
}

/** يضيف كلمات مفتاحية خفيفة لتحسين نتائج التصفّح (لا يستبدل نص المستخدم). */
export function enrichQueryWithIntent(raw, intent) {
  const base = String(raw ?? "").trim();
  const extra = [
    ...intent.categoryKeywords,
    ...intent.moodKeywords,
    ...intent.priceKeywords,
    ...intent.locationKeywords,
    ...intent.activityKeywords,
  ];
  if (!extra.length) return base;
  const tail = extra.join(" ");
  if (!base) return tail;
  if (base.includes(tail)) return base;
  return `${base} ${tail}`.replace(/\s+/g, " ").trim();
}
