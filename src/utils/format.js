import { CATEGORIES } from "../data/categories.js";
import { formatGovernorateLabel, GOVERNORATE_OPTIONS } from "../data/places.js";

export const toAr = (n) => String(n).replace(/[0-9]/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

/** تقييم: منزلة عشرية واحدة عند الحاجة، بأرقام عربية عند lang === "ar" */
export function formatRating(rating, lang) {
  if (rating == null || rating === "") return "";
  const n = Number(rating);
  if (!Number.isFinite(n)) return String(rating);
  const rounded = Math.round(n * 10) / 10;
  const asInt = Math.round(rounded);
  const s = Math.abs(rounded - asInt) < 1e-9 ? String(asInt) : rounded.toFixed(1);
  return lang === "ar" ? toAr(s) : s;
}

/** عدد صحيح للعرض حسب اللغة */
export function formatIntForLang(n, lang) {
  if (n == null || n === "") return "";
  const num = Number(n);
  if (!Number.isFinite(num)) return String(n);
  const s = String(Math.round(num));
  return lang === "ar" ? toAr(s) : s;
}

/** تقييم رقمي صالح للعرض (يشمل ٠؛ لا يعتمد على صدقية القيمة في JS) */
export function shouldShowPlaceRating(rating) {
  if (rating == null || rating === "") return false;
  return Number.isFinite(Number(rating));
}

export const priceStr = (p) => ({ cheap: "$", medium: "$$", expensive: "$$$" }[p] || "$$");

export const catInfo = (v) => CATEGORIES.find((c) => c.value === v) || {};

const AR_DIGITS = "٠١٢٣٤٥٦٧٨٩";

/** تحويل الأرقام العربية الهندية إلى أرقام لاتينية */
export function toWesternDigits(str) {
  if (str == null || str === "") return "";
  return String(str).replace(/[٠-٩]/g, (c) => String(AR_DIGITS.indexOf(c)));
}

/** عرض رقم الهاتف: أرقام هندية عربية عند lang === "ar" */
export function formatPhoneForDisplay(phone, lang) {
  if (phone == null || String(phone).trim() === "") return "";
  const s = String(phone).trim();
  if (lang !== "ar") return s;
  return s.replace(/[0-9]/g, (d) => AR_DIGITS[d]);
}

/**
 * رابط اتصال (tel:) بأرقام لاتينية فقط — لا تستخدم النص المعروض هنا في href.
 */
export function phoneToTelHref(phone) {
  if (phone == null || String(phone).trim() === "") return null;
  let s = toWesternDigits(String(phone).trim());
  s = s.replace(/[\s().-]/g, "");
  if (!/^\+?\d{6,20}$/.test(s)) return null;
  return `tel:${s}`;
}

/** جمل أوقات شائعة بالعربي → إنجليزي (أطول مطابقة أولاً) */
const OPENING_PHRASES_EN = [
  ["طوال اليوم (المحال حسب كل نشاط)", "All day (hours vary by place)"],
  ["يُرجى التحقق من أوقات الزيارة (قد تتغير)", "Check visiting hours (may change)"],
  ["مفتوح نهاراً حسب الموسم", "Daytime (seasonal hours)"],
  ["حسب الموسم — تحقق مع النادي", "Seasonal — check with the venue"],
  ["حسب الموسم — راجع الموقع", "Seasonal — check the website"],
  ["مع مراكز غوص معتمدة فقط", "Through certified dive centres only"],
  ["حسب رحلات المراكز", "Depends on operator trips"],
  ["الصباح حتى المساء", "Morning through evening"],
  ["حسب الحجز والموسم", "By booking and season"],
  ["حسب الفعاليات", "Depends on events"],
  ["طوال اليوم", "All day"],
  ["٢٤ ساعة", "Open 24 hours"],
];

/**
 * عرض أوقات العمل: بالعربي كما في البيانات، وبالإنجليزي أرقام لاتينية + AM/PM + ترجمة الجمل الشائعة.
 */
export function formatOpeningHours(raw, lang) {
  if (raw == null || raw === "") return "";
  const t = String(raw).trim();
  if (lang === "ar") return t;

  const western = toWesternDigits(t);

  for (const [arPhrase, enPhrase] of OPENING_PHRASES_EN) {
    if (t === arPhrase || western === toWesternDigits(arPhrase)) return enPhrase;
  }

  if (/^24\s*ساعة$/u.test(western.replace(/\s+/g, " "))) return "Open 24 hours";

  let s = western;
  s = s.replace(/(\d{1,2}:\d{2})\s+ص(?=\s|[·.\-()]|$)/gu, "$1 AM");
  s = s.replace(/(\d{1,2}:\d{2})\s+م(?=\s|[·.\-()]|$)/gu, "$1 PM");
  return s;
}

/** وسوم «أجواء» عربي → إنجليزي (المحافظات تُعرض عبر formatGovernorateLabel) */
const VIBE_TAG_EN = {
  آثار: "Heritage",
  آسيوي: "Asian",
  "آيس كريم": "Ice cream",
  أرجيلة: "Shisha",
  أردني: "Jordanian",
  أصدقاء: "Social",
  أكل: "Food",
  ألعاب: "Games",
  "ألعاب بحرية": "Water sports",
  "ألعاب مائية": "Water park",
  "أم قيس": "Umm Qais",
  أمريكي: "American",
  أنيق: "Elegant",
  أوتلت: "Outlet",
  أيلة: "Ayla",
  إسباني: "Spanish",
  إطلالة: "Views",
  إيراني: "Iranian",
  إيطالي: "Italian",
  احترافي: "Pro / serious",
  استراحة: "Lounge",
  استرخاء: "Relaxation",
  استوائي: "Tropical",
  البتراء: "Petra",
  الدابوق: "Dabouq",
  الرابية: "Al Rabieh",
  الشميساني: "Shmesani",
  الياسمين: "Al Yasmeen",
  بار: "Bar",
  باستا: "Pasta",
  بحر: "Sea",
  بحري: "Seafood",
  برجر: "Burger",
  بريميوم: "Premium",
  بسيط: "Simple",
  بوفيه: "Buffet",
  بولينج: "Bowling",
  بيتزا: "Pizza",
  تاريخ: "History",
  تجمع: "Gatherings",
  "تحت الماء": "Underwater",
  تخفيضات: "Deals",
  تخييم: "Camping",
  تراث: "Heritage",
  تراثي: "Heritage",
  ترفيه: "Entertainment",
  "ترفيه داخلي": "Indoor fun",
  ترندي: "Trendy",
  تسوق: "Shopping",
  تصوير: "Photo spot",
  تقليدي: "Traditional",
  تمشية: "Stroll",
  ثقافة: "Culture",
  جاردنز: "Gardens",
  "جبل عمان": "Jabal Amman",
  جلسات: "Seating",
  "جو شبابي": "Youth vibe",
  جودة: "Quality",
  جولة: "Tour",
  "جيت سكي": "Jet ski",
  حار: "Spicy",
  حديقة: "Park",
  حلويات: "Sweets",
  حيوي: "Lively",
  خليجي: "Gulf",
  دجاج: "Chicken",
  دراسة: "Study",
  ديني: "Religious",
  راقي: "Upscale",
  رخيص: "Budget",
  روفتوب: "Rooftop",
  رومانسي: "Romantic",
  روماني: "Roman",
  ساج: "Saj",
  ساحة: "Plaza",
  سبيشالتي: "Specialty coffee",
  ستيك: "Steak",
  سريع: "Quick",
  سفري: "Takeaway",
  سلطات: "Salads",
  "سلطات فواكه": "Fruit salads",
  سلطعون: "Crab",
  سمك: "Fish",
  سندويشات: "Sandwiches",
  سنوبر: "Snobar area",
  سنوركلينج: "Snorkelling",
  سوشي: "Sushi",
  سوق: "Souq",
  سياحة: "Tourism",
  شارع: "Street",
  "شارع الرينبو": "Rainbow St.",
  "شارع مكة": "Mecca St.",
  شاطئ: "Beach",
  شامي: "Levantine",
  شاورما: "Shawarma",
  شاي: "Tea",
  شباب: "Youth",
  شبابي: "Youthful",
  شرقي: "Eastern",
  شعاب: "Reefs",
  شعبي: "Local favourite",
  شمال: "North",
  شين: "Chinese",
  صحراء: "Desert",
  صحي: "Healthy",
  صيني: "Chinese",
  طبيعة: "Nature",
  طعام: "Food",
  طلاب: "Students",
  عائلي: "Family-friendly",
  عالمي: "International",
  عبدالي: "Abdali",
  عبدلي: "Abdali",
  عبدون: "Abdoun",
  "عجيبة دنيا": "World wonder",
  عربي: "Arabic",
  عصائر: "Juices",
  عصري: "Modern",
  "غرب عمان": "West Amman",
  غروب: "Sunset",
  غطس: "Diving",
  غوص: "Diving",
  فاخر: "Fine dining",
  فحم: "Charcoal grill",
  فخار: "Pottery",
  فرنسي: "French",
  فروع: "Branches",
  فريد: "Unique",
  فطور: "Breakfast",
  فعاليات: "Events",
  فلافل: "Falafel",
  فلسطيني: "Palestinian",
  فن: "Art",
  فندقي: "Hotel",
  قدر: "Pot dishes",
  قعدة: "Hangout",
  قلعة: "Castle",
  قهوة: "Coffee",
  "قهوة عربية": "Arabic coffee",
  كاجوال: "Casual",
  كافيه: "Café",
  كافيهات: "Cafés",
  كباب: "Kebab",
  كبة: "Kibbeh",
  كبسة: "Kabsa",
  كتب: "Books",
  كورنيش: "Corniche",
  لاونج: "Lounge",
  لبناني: "Lebanese",
  لحوم: "Meats",
  ليل: "Night",
  ليلي: "Nightlife",
  "مأكولات بحرية": "Seafood",
  "مأكولات عربية": "Arabic cuisine",
  ماركات: "Brands",
  مبدع: "Creative",
  متحف: "Museum",
  متوسطي: "Mediterranean",
  محلي: "Local",
  محمية: "Reserve",
  مرجان: "Coral",
  مريح: "Cozy",
  مشاوي: "Grill",
  مشي: "Hiking",
  مطاعم: "Restaurants",
  مطعم: "Restaurant",
  معجنات: "Pastries",
  مغامرة: "Adventure",
  مقبلات: "Mezze",
  مملوكي: "Mamluk-era",
  مندي: "Mandi",
  منزلي: "Homestyle",
  منسف: "Mansaf",
  منوع: "Varied",
  مول: "Mall",
  نادر: "Rare",
  نجوم: "Stargazing",
  نشاط: "Activities",
  هادئ: "Quiet",
  هادي: "Calm",
  هندي: "Indian",
  "هوت دوغ": "Hot dog",
  وجبات: "Meals",
  "وجبات سريعة": "Fast food",
  "وسط البلد": "Downtown",
  "وسط عمان": "Central Amman",
  ياباني: "Japanese",
  يمني: "Yemeni",
  جسور: "Bridges",
  سد: "Dam",
  مقام: "Shrine",
  مسرح: "Theatre",
  عسكري: "Military",
  سيارات: "Automotive",
  أطفال: "Kids",
  برلماني: "Parliament",
  إسلامي: "Islamic",
};

export function formatVibeTag(tag, lang) {
  if (lang === "ar" || tag == null || tag === "") return String(tag ?? "");
  const t = String(tag).trim();
  if (GOVERNORATE_OPTIONS.some((o) => o.value === t)) return formatGovernorateLabel(lang, t);
  return VIBE_TAG_EN[t] ?? t;
}

export function formatVibeTags(tags, lang) {
  if (!tags?.length) return [];
  return tags.map((x) => formatVibeTag(x, lang));
}
