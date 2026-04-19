/**
 * خصائص للفلترة والبحث — تُستنتج من النصوص والوسوم إن لم تُحدَّد يدوياً في البيانات.
 */
export const PLACE_FEATURE_DEFS = [
  {
    id: "study_quiet",
    labelAr: "هدوء / دراسة",
    labelEn: "Quiet / study",
    keywords: ["study", "quiet", "reading", "work", "laptop", "دراسة", "هادي", "كتب", "قراءة"],
  },
  {
    id: "rooftop",
    labelAr: "رووف / إطلالة",
    labelEn: "Rooftop / view",
    keywords: ["rooftop", "skycoffee", "view", "panoramic", "روفتوب", "سطح", "إطلالة", "بانوراما"],
  },
  {
    id: "specialty_coffee",
    labelAr: "قهوة سبيشالتي",
    labelEn: "Specialty coffee",
    keywords: ["specialty", "سبيشالتي", "barista", "single origin", "pour"],
  },
  {
    id: "desserts",
    labelAr: "حلويات قوية",
    labelEn: "Great desserts",
    keywords: ["dessert", "pastry", "sweet", "cake", "حلويات", "حلا", "باتيس"],
  },
  {
    id: "family_friendly",
    labelAr: "مناسب للعائلة",
    labelEn: "Family-friendly",
    keywords: ["family", "kids", "عائلي", "عائلة", "أطفال"],
  },
  {
    id: "groups",
    labelAr: "جلسات جماعية",
    labelEn: "Good for groups",
    keywords: ["group", "friends", "hangout", "أصدقاء", "جمعات", "قعدة", "شبابي"],
  },
  {
    id: "budget",
    labelAr: "أسعار مناسبة",
    labelEn: "Budget-friendly",
    keywords: ["cheap", "budget", "affordable", "رخيص", "طلاب", "مناسب", "سعر"],
  },
  {
    id: "premium",
    labelAr: "تجربة فاخرة",
    labelEn: "Premium / upscale",
    keywords: ["premium", "luxury", "fine", "upscale", "فاخر", "راقي", "بريميوم", "لاونج"],
  },
  {
    id: "late_hours",
    labelAr: "مفتوح متأخر",
    labelEn: "Late hours",
    keywords: ["late", "midnight", "24", "١٢:٠٠ ص", "سهر", "متأخر", "ليل"],
  },
  {
    id: "mall",
    labelAr: "داخل مول",
    labelEn: "In a mall",
    keywords: ["mall", "مول", "سيتي", "ميكا"],
  },
  {
    id: "traditional",
    labelAr: "أكل تراثي / شعبي",
    labelEn: "Traditional food",
    keywords: ["traditional", "mansaf", "falafel", "تراثي", "شعبي", "منسف", "فلافل", "أردني"],
  },
  {
    id: "romantic",
    labelAr: "مناسب لموعد",
    labelEn: "Date-night vibe",
    keywords: ["romantic", "date", "رومانسي", "عشاء", "هادئ للزوج"],
  },
  {
    id: "nature_outdoor",
    labelAr: "طبيعة / outdoor",
    labelEn: "Nature / outdoor",
    keywords: ["hiking", "trail", "camping", "beach", "sea", "صحراء", "بحر", "تخييم", "محمية", "وادي"],
  },
  {
    id: "photo_spot",
    labelAr: "تصوير / إنستغرام",
    labelEn: "Photo-worthy",
    keywords: ["photo", "instagram", "view", "sunset", "تصوير", "غروب", "إنستغرام"],
  },
  {
    id: "cultural",
    labelAr: "ثقافة / فن",
    labelEn: "Culture / art",
    keywords: ["art", "museum", "culture", "فن", "ثقافة", "متحف", "آثار"],
  },
];

const DEF_BY_ID = Object.fromEntries(PLACE_FEATURE_DEFS.map((d) => [d.id, d]));

const CATEGORY_DEFAULTS = {
  cafe: ["study_quiet", "groups", "specialty_coffee"],
  restaurant: ["traditional", "family_friendly", "groups"],
  nature: ["nature_outdoor", "photo_spot", "family_friendly"],
  tourism: ["cultural", "photo_spot", "family_friendly"],
  shopping: ["mall", "groups", "budget"],
  entertainment: ["groups", "late_hours", "family_friendly"],
};

function norm(s) {
  return (s || "").toLowerCase();
}

/**
 * @param {object} p — مكان خام أو بعد row()
 * @returns {string[]}
 */
export function inferPlaceFeatures(p) {
  const manual = Array.isArray(p.features) ? p.features.filter((x) => typeof x === "string" && DEF_BY_ID[x]) : [];
  if (manual.length) return [...new Set(manual)];

  const cat = p.category === "chill" ? "nature" : p.category;
  const blob = norm(
    [
      p.nameAr,
      p.name,
      p.descriptionAr,
      p.description,
      ...(p.tags || []),
      p.area,
    ].join(" "),
  );

  const hit = new Set();
  for (const def of PLACE_FEATURE_DEFS) {
    const ok = def.keywords.some((kw) => {
      const k = norm(kw);
      return k && blob.includes(k);
    });
    if (ok) hit.add(def.id);
  }

  const defaults = CATEGORY_DEFAULTS[cat] || ["groups", "budget"];
  for (const id of defaults) {
    if (hit.size < 5) hit.add(id);
  }

  return [...hit].slice(0, 8);
}

export function featureLabel(id, lang) {
  const d = DEF_BY_ID[id];
  if (!d) return id;
  return lang === "ar" ? d.labelAr : d.labelEn;
}

export function featureIdsForSearchText() {
  return PLACE_FEATURE_DEFS.flatMap((d) => [d.labelAr, d.labelEn, ...d.keywords]);
}
