import { LEGACY_RAW } from "./placesLegacy.js";
import { DINING_EXTRAS_RAW } from "./placesDiningExtras.js";
import { EXTRA_RAW } from "./places/extra/index.js";
import { normalizeLatLngJordan } from "../utils/geo.js";
import { inferPlaceFeatures } from "./placeFeatures.js";

/**
 * صور فوتوغرافية محفوظة في `public/places/` (واقعية، ثابتة، تعمل مع CSP وبدون إنترنت بعد التحميل).
 * إعادة توليد الملفات: `node scripts/download-place-photos.mjs`
 */
const PLACE_IMG = `${import.meta.env?.BASE_URL ?? "/"}places/`;
function loc(name) {
  return `${PLACE_IMG}${name}`;
}

const TOURISM_POOL = [
  loc("roman-ruins.jpg"),
  loc("jerash.jpg"),
  loc("mountain-panorama.jpg"),
  loc("castle-karak.jpg"),
  loc("castle-ajloun.jpg"),
  loc("petra.jpg"),
];

const NATURE_POOL = [
  loc("dead-sea.jpg"),
  loc("coastal-sky.jpg"),
  loc("sea-horizon.jpg"),
  loc("wadi-rum.jpg"),
  loc("red-sea-aqaba.jpg"),
  loc("reserve-nature.jpg"),
];

const COFFEE_POOL = [
  loc("coffee-bar.jpg"),
  loc("coffee-latte.jpg"),
  loc("coffee-pour.jpg"),
  loc("coffee-shop.jpg"),
  loc("coffee-interior.jpg"),
  loc("coffee-dark.jpg"),
  loc("coffee-cosy.jpg"),
  loc("latte-specialty.jpg"),
  loc("drinks-cold.jpg"),
  loc("cafe-pastries.jpg"),
];

const CAT_THEME = {
  tourism: ["#2d1a0e", "#8b4513"],
  nature: ["#0a1a2d", "#1a5276"],
  restaurant: ["#1a3320", "#2d6e42"],
  cafe: ["#1a1a2d", "#4a4a9e"],
  shopping: ["#2d1a2d", "#7a3a7a"],
  entertainment: ["#1a0a2d", "#5a1a9e"],
};

function pickImage(p) {
  const cat = p.category;
  const t = `${p.name} ${p.nameAr}`.toLowerCase();
  const id = p.id;

  if (cat === "tourism") {
    if (id === 1 || t.includes("petra") || t.includes("البتراء"))
      return loc("petra.jpg");
    if (id === 2 || t.includes("wadi rum") || t.includes("وادي رم"))
      return loc("wadi-rum.jpg");
    if (id === 4 || t.includes("jerash") || t.includes("جرش"))
      return loc("jerash.jpg");
    if (id === 6 || t.includes("karak") || t.includes("كرك"))
      return loc("castle-karak.jpg");
    if (t.includes("عجلون") || t.includes("ajloun"))
      return loc("castle-ajloun.jpg");
    if (t.includes("nebo") || t.includes("نيبو"))
      return loc("mountain-panorama.jpg");
    if (
      /museum|متحف|archaeolog|أثري|آثار|heritage|castle|قلعة|قلعه|citadel|مدرج|roman/i.test(
        t,
      )
    )
      return loc("roman-ruins.jpg");
    if (/madaba|مادبا|mosaic/i.test(t)) return loc("jerash.jpg");
    if (/umm qais|أم قيس|غور|gadara/i.test(t))
      return loc("mountain-panorama.jpg");
    return TOURISM_POOL[id % TOURISM_POOL.length];
  }

  if (cat === "nature") {
    if (t.includes("dead") || t.includes("ميت")) return loc("dead-sea.jpg");
    if (t.includes("عقبة") || t.includes("شاطئ") || t.includes("aqaba"))
      return loc("red-sea-aqaba.jpg");
    if (t.includes("ضانا") || t.includes("dana"))
      return loc("reserve-nature.jpg");
    if (t.includes("وادي رم")) return loc("wadi-rum.jpg");
    if (/مياه|وادي|محمية|غابة|forest|reserve|واحة/i.test(t))
      return NATURE_POOL[(id * 3) % NATURE_POOL.length];
    return NATURE_POOL[id % NATURE_POOL.length];
  }

  if (cat === "restaurant") {
    if (t.includes("هاشم") || t.includes("hashem"))
      return loc("falafel-meze.jpg");
    if (t.includes("جبارة") || t.includes("jbara") || t.includes("أبو جب"))
      return loc("restaurant-dining.jpg");
    if (
      t.includes("بوادي") ||
      t.includes("bawadi") ||
      t.includes("ريم البوادي")
    )
      return loc("grill-restaurant.jpg");
    if (t.includes("سفرة") || t.includes("sufra"))
      return loc("fine-dining.jpg");
    if (t.includes("فخر") || t.includes("fakhr") || t.includes("لبناني"))
      return loc("lebanese-food.jpg");
    if (t.includes("أردني") || t.includes("urduni") || t.includes("منسف"))
      return loc("feast-table.jpg");
    if (t.includes("حسن") || t.includes("فلافل") || t.includes("haj hassan"))
      return loc("grill-meat.jpg");
    if (/مشاوي|grill|bbq|برجر|burger|بيتزا|pizza|سوشي|sushi/i.test(t))
      return loc("restaurant-dining.jpg");
    return loc("restaurant-dining.jpg");
  }

  if (cat === "shopping") {
    if (t.includes("تاج") || t.includes("taj")) return loc("mall-modern.jpg");
    if (/مول|mall|boutique|سوق|market/i.test(t))
      return loc("mall-interior.jpg");
    return loc("shopping-arcade.jpg");
  }

  if (cat === "entertainment") {
    if (t.includes("رينبو") || t.includes("rainbow"))
      return loc("funfair-night.jpg");
    if (/سينما|cinema|theatre|مسرح|bowling|bowl|games|ألعاب/i.test(t))
      return loc("entertainment-venue.jpg");
    return loc("entertainment-venue.jpg");
  }

  if (cat === "cafe") {
    if (
      /حلو|باتيس|sugar|moka|maisha|la fole|dot sugar|cocos|nommers|مايش|شوقر|دوت|كوكوس|نومرز/i.test(
        t,
      ) ||
      /Sugar|Moka|Maisha|La Fole|Dot Sugar|Cocos|Nommers/i.test(p.name)
    ) {
      return loc("dessert-cafe.jpg");
    }
    if (/juice|عصير|بانق|bang bang/i.test(t)) return loc("juice-fresh.jpg");
    if (/skycoffee|سكاي|rooftop|روفتوب|إطلالة/i.test(t))
      return loc("rooftop-view.jpg");
    if (/art|فن|gilgamesh|جيلجامش/i.test(t)) return loc("art-studio.jpg");
    if (/book|بوكس/i.test(t)) return loc("books-cafe.jpg");
    if (/segafredo|padova|إيطال|italian/i.test(t))
      return loc("italian-food.jpg");
    if (/osaka|يابان|japan|أوساكا/i.test(t)) return loc("japanese-food.jpg");
    if (/jungle|استوائي|coco jungle/i.test(t)) return loc("tropical-green.jpg");
    if (/سبيشالتي|specialty|geisha|drp|architect|جيشا|دروب|آركيتكت/i.test(t))
      return loc("latte-specialty.jpg");
    return COFFEE_POOL[id % COFFEE_POOL.length];
  }

  return loc("coffee-bar.jpg");
}

/**
 * أسماء فروع/مناطق شائعة في البيانات — عربي → إنجليزي لعرض الفرع حسب لغة الواجهة.
 * يمكن توسيع الخريطة عند إضافة فروع جديدة.
 */
const AR_TO_EN_BRANCH = {
  عبدون: "Abdoun",
  "الجاردنز": "Al Gardens",
  "شارع مكة": "Mecca Street",
  "سيتي مول": "City Mall",
  "مكة مول": "Mecca Mall",
  عبدلي: "Abdali",
  الجبيهة: "Al Jubayha",
  الشميساني: "Al Shmeisani",
  طبربور: "Tabarbour",
  العقبة: "Aqaba",
  إربد: "Irbid",
  "تلاع العلي": "Tla' Al-Ali",
  "أبو نصير": "Abu Nusair",
  "مرج الحمام": "Marj Al-Hamam",
  "شارع عبد الله غوشة": "Abdullah Ghosheh Street",
  ماركا: "Marqa",
  "وسط البلد": "Downtown",
  السيفييه: "Al Swefieh",
  الياسمين: "Al Yasmeen",
  "جبل عمان": "Jabal Amman",
  "أم أذينة": "Umm Uthaina",
  الرابية: "Al Rabiah",
  رغدان: "Raghadan",
  عمان: "Amman",
  "شمالي عبدون": "North Abdoun",
  "شمال عبدون": "North Abdoun",
  "وادي السير": "Wadi Al-Seer",
  "عدة فروع": "Multiple branches",
  "عدة مناطق": "Multiple areas",
  الموقع: "Location",
};

/** عبارات بالإنجليزية تظهر في الحقول — إن وُجدت نعرض العربية في واجهة ar */
const EN_TO_AR_BRANCH = {
  "northern abdoun": "شمال عبدون",
  "north abdoun": "شمال عبدون",
  "jabal amman": "جبل عمان",
  amman: "عمان",
  "wadi al-seer": "وادي السير",
  marouf: "معروف",
  "al jubayha": "الجبيهة",
  "marj al-hamam": "مرج الحمام",
  "marj al hamam": "مرج الحمام",
  location: "الموقع",
};

function looksArabicScript(text) {
  return /[\u0600-\u06FF]/.test(String(text || ""));
}

function branchEnFromAr(ar) {
  const t = String(ar || "").trim();
  if (!t) return "";
  if (AR_TO_EN_BRANCH[t]) return AR_TO_EN_BRANCH[t];
  return t
    .split(/\s*[·•|]\s*/)
    .map((p) => {
      const s = p.trim();
      return AR_TO_EN_BRANCH[s] || s;
    })
    .join(" · ");
}

function branchArFromEn(en) {
  const t = String(en || "").trim();
  if (!t) return "";
  const key = t.toLowerCase();
  if (EN_TO_AR_BRANCH[key]) return EN_TO_AR_BRANCH[key];
  for (const [ar, e] of Object.entries(AR_TO_EN_BRANCH)) {
    if (String(e).toLowerCase() === key) return ar;
  }
  return "";
}

/** يضمن وجود `labelAr` و`labelEn` لكل فرع لعرضهما حسب `lang`. */
function ensureBranchLocales(b) {
  if (!b || typeof b !== "object") return b;
  let labelAr = String(b.labelAr ?? "").trim();
  let labelEn = String(b.labelEn ?? "").trim();
  const legacy = String(b.label ?? b.name ?? "").trim();

  if (labelAr && labelEn) {
    return { ...b, labelAr, labelEn, label: labelAr };
  }
  if (labelAr && !labelEn) {
    labelEn = branchEnFromAr(labelAr) || labelAr;
  } else if (labelEn && !labelAr) {
    labelAr = branchArFromEn(labelEn) || labelEn;
  } else if (legacy) {
    if (looksArabicScript(legacy)) {
      labelAr = legacy;
      labelEn = branchEnFromAr(legacy) || legacy;
    } else {
      labelEn = legacy;
      labelAr = branchArFromEn(legacy) || legacy;
    }
  } else {
    labelAr = "الموقع";
    labelEn = "Location";
  }
  return { ...b, labelAr, labelEn, label: labelAr };
}

/** تسمية فرع للعرض — يُفضّل `labelAr` / `labelEn` بعد `ensureBranchLocales`. */
export function branchLabel(b, lang = "en") {
  if (b == null) return "";
  if (typeof b === "string") return b;
  const ar = lang === "ar";
  if (ar && typeof b.labelAr === "string" && b.labelAr.trim()) return b.labelAr.trim();
  if (!ar && typeof b.labelEn === "string" && b.labelEn.trim()) return b.labelEn.trim();
  const single = (b.label ?? b.name ?? "").trim();
  if (single) return single;
  return ar ? "الموقع" : "Location";
}

/**
 * رابط Google Maps للاتجاهات: يُفضّل الإحداثيات (`destination=lat,lng`) لأنها ثابتة عبر الأجهزة.
 * إن لم تتوفر إحداثيات صالحة يُبنى الوجهة من الاسم + المنطقة + المحافظة.
 * روابط `googleMapsUrl` اليدوية على المكان/الفرع تُستخدم في الواجهة قبل استدعاء هذه الدالة.
 */
export function buildGoogleMapsDestinationUrl(p) {
  const lat = Number(p?.lat);
  const lng = Number(p?.lng);
  if (Number.isFinite(lat) && Number.isFinite(lng)) {
    return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
  }
  const name = String(p?.nameAr || p?.name || "").trim();
  if (!name) return undefined;
  const area = String(p?.area || "").trim();
  const gov = String(p?.governorate || "").trim();
  const q = [name, area, gov, "الأردن"]
    .filter(Boolean)
    .join(" ")
    .replace(/\s+/g, " ");
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}`;
}

/**
 * فرع: `{ label, lat, lng }` أو نص — النص يستخدم إحداثيات المكان الرئيسية.
 * اختياري لكل فرع: `googleMapsUrl`, `locationApproximate` (boolean).
 */
function normalizeBranches(p) {
  const raw = p.branches;
  if (!Array.isArray(raw) || raw.length === 0) return [];
  const baseLat = Number(p.lat);
  const baseLng = Number(p.lng);
  return raw
    .map((item) => {
      if (typeof item === "string") {
        return { label: item, lat: baseLat, lng: baseLng };
      }
      if (item && typeof item === "object") {
        const label = item.label ?? item.name ?? "";
        let lat = item.lat != null ? Number(item.lat) : baseLat;
        let lng = item.lng != null ? Number(item.lng) : baseLng;
        const fixed = normalizeLatLngJordan(lat, lng);
        if (fixed) {
          lat = fixed.lat;
          lng = fixed.lng;
        }
        const out = { label, lat, lng };
        const arIn = typeof item.labelAr === "string" ? item.labelAr.trim() : "";
        const enIn = typeof item.labelEn === "string" ? item.labelEn.trim() : "";
        if (arIn) out.labelAr = arIn;
        if (enIn) out.labelEn = enIn;
        const g = item.googleMapsUrl;
        if (typeof g === "string") {
          const u = g.trim();
          if (/^https?:\/\//i.test(u)) out.googleMapsUrl = u;
        }
        if (item.locationApproximate === true) out.locationApproximate = true;
        return out;
      }
      return { label: "", lat: baseLat, lng: baseLng };
    })
    .map(ensureBranchLocales);
}

function row(p) {
  const category = p.category === "chill" ? "nature" : p.category;
  const [color, accent] = CAT_THEME[category] || ["#1a1a20", "#5a5a7a"];
  const rawImage = typeof p.image === "string" ? p.image.trim() : "";
  const image = rawImage || pickImage({ ...p, category });
  const userBatchApprox =
    typeof p.id === "number" && p.id >= 425 && p.id <= 523;
  const coordFix = normalizeLatLngJordan(p.lat, p.lng);
  const lat = coordFix?.lat ?? Number(p.lat);
  const lng = coordFix?.lng ?? Number(p.lng);
  const pCoords = { ...p, lat, lng };
  const normalizedBranches = normalizeBranches(pCoords);
  const hasValidCoords = Number.isFinite(lat) && Number.isFinite(lng);
  const branches =
    normalizedBranches.length > 0
      ? normalizedBranches
      : hasValidCoords
        ? [
            ensureBranchLocales(
              String(p.area || "").trim()
                ? { label: String(p.area).trim(), lat, lng }
                : { labelAr: "الموقع", labelEn: "Location", lat, lng },
            ),
          ]
        : [];
  const multiBranch = Array.isArray(p.branches) && p.branches.length > 1;
  const hasManualMaps =
    typeof p.googleMapsUrl === "string" &&
    /^https?:\/\//i.test(p.googleMapsUrl.trim());
  const googleMapsUrl = hasManualMaps
    ? p.googleMapsUrl.trim()
    : multiBranch
      ? undefined
      : buildGoogleMapsDestinationUrl(p);

  const features = inferPlaceFeatures({ ...p, category });

  return {
    ...p,
    lat,
    lng,
    category,
    color,
    accent,
    image,
    branches,
    features,
    tags: p.tags?.length ? p.tags : [category],
    /** أماكن مضافة يدوياً: الإحداثيات غالباً تقريبية — الوصول الدقيق عبر بحث جوجل بالاسم */
    locationApproximate: p.locationApproximate ?? userBatchApprox,
    googleMapsUrl,
  };
}

const LEGACY_PATCHED = LEGACY_RAW.map((p) =>
  p.id === 16
    ? {
        ...p,
        area: "عدة مناطق",
        /** فروع بإحداثيات منفصلة — يتغيّر الدبوس وخرائط Google حسب الفرع المختار */
        branches: [
          { label: "سيتي مول", lat: 31.9883, lng: 35.9917 },
          { label: "عبدون", lat: 31.9489, lng: 35.8881 },
          { label: "مكة مول", lat: 31.9907, lng: 35.8648 },
        ],
        lat: 31.9883,
        lng: 35.9917,
      }
    : p,
);

const MERGED = [...LEGACY_PATCHED, ...EXTRA_RAW, ...DINING_EXTRAS_RAW];

/**
 * حماية ضد تضخيم العدد بسبب تكرار ID بين المصادر.
 * نحتفظ بآخر نسخة من نفس الـ ID (عادةً المصدر الأحدث).
 */
const MERGED_UNIQUE = Array.from(
  new Map(MERGED.map((p) => [String(p.id), p])).values(),
);

export const PLACES = MERGED_UNIQUE.map(row);

/** ترتيب عرض محافظات المملكة في الفلاتر — `value` يطابق حقل governorate في البيانات */
export const GOVERNORATE_OPTIONS = [
  { value: "إربد", labelAr: "إربد", labelEn: "Irbid" },
  { value: "عجلون", labelAr: "عجلون", labelEn: "Ajloun" },
  { value: "جرش", labelAr: "جرش", labelEn: "Jerash" },
  { value: "المفرق", labelAr: "المفرق", labelEn: "Mafraq" },
  { value: "البلقاء", labelAr: "البلقاء", labelEn: "Balqa" },
  { value: "البحر الميت", labelAr: "البحر الميت", labelEn: "Dead Sea" },
  { value: "عمان", labelAr: "العاصمة (عمّان)", labelEn: "Capital (Amman)" },
  { value: "الزرقاء", labelAr: "الزرقاء", labelEn: "Zarqa" },
  { value: "مادبا", labelAr: "مادبا", labelEn: "Madaba" },
  { value: "الكرك", labelAr: "الكرك", labelEn: "Karak" },
  { value: "الطفيلة", labelAr: "الطفيلة", labelEn: "Tafilah" },
  { value: "معان", labelAr: "معان", labelEn: "Ma'an" },
  { value: "العقبة", labelAr: "العقبة", labelEn: "Aqaba" },
];

export function formatGovernorateLabel(lang, governorateValue) {
  const o = GOVERNORATE_OPTIONS.find((x) => x.value === governorateValue);
  if (!o) return governorateValue;
  return lang === "ar" ? o.labelAr : o.labelEn;
}

/** محافظات موجودة فعلياً في البيانات (ترتيب أبجدي) */
export const GOVS = [...new Set(PLACES.map((p) => p.governorate))].sort(
  (a, b) => a.localeCompare(b, "ar"),
);
