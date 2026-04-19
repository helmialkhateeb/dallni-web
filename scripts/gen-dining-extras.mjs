import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.join(__dirname, "../src/data/placesDiningExtras.js");

const G = {
  amman: "عمان",
  maan: "معان",
  aqaba: "العقبة",
  irbid: "إربد",
  karak: "الكرك",
  ajloun: "عجلون",
  balqa: "البلقاء",
  deadSea: "البحر الميت",
  madaba: "مادبا",
  jerash: "جرش",
};

const BASE = {
  عمان: [31.955, 35.915],
  معان: [30.325, 35.445],
  العقبة: [29.531, 35.006],
  إربد: [32.652, 35.684],
  الكرك: [31.18, 35.705],
  عجلون: [32.333, 35.751],
  البلقاء: [31.558, 35.473],
  "البحر الميت": [31.42, 35.568],
  مادبا: [31.717, 35.793],
  جرش: [32.272, 35.891],
};

function ll(gov, i) {
  const [a, b] = BASE[gov] || BASE["عمان"];
  return {
    lat: +(a + (i % 19) * 0.0018).toFixed(6),
    lng: +(b + (i % 23) * 0.0016).toFixed(6),
  };
}

function row(
  id,
  name,
  nameAr,
  area,
  gov,
  tags,
  cat,
  price,
  emoji,
  descAr,
  descEn,
) {
  const { lat, lng } = ll(gov, id);
  const rc = 80 + (id % 400);
  const rt = +(4 + (id % 7) / 10).toFixed(1);
  return {
    id,
    name,
    nameAr,
    category: cat,
    priceRange: price,
    governorate: gov,
    area,
    rating: rt,
    reviewCount: rc,
    descriptionAr: descAr,
    description: descEn,
    tags: [...tags],
    openingHours: "١٢:٠٠ م - ١١:٠٠ م",
    phone: null,
    lat,
    lng,
    emoji,
  };
}

let id = 156;
const out = [];

const fast = [
  [
    "Boston Fried Chicken",
    "بوسطن فرايد تشكن",
    "شارع المدينة المنورة",
    ["وجبات سريعة", "دجاج"],
    "🍗",
  ],
  ["Chili House", "تشيلي هاوس", "الشميساني", ["وجبات سريعة", "عالمي"], "🍔"],
  [
    "Al Ghadwa Restaurant",
    "مطعم الغدوة",
    "وادي صقرة",
    ["وجبات سريعة", "محلي"],
    "🍽️",
  ],
  ["Jollibee", "جولي بي", "الشميساني", ["وجبات سريعة"], "🍗"],
  ["KFC", "دجاج كنتاكي", "الشميساني", ["وجبات سريعة", "دجاج"], "🍗"],
  ["Popeyes", "بوبايز", "الشميساني", ["وجبات سريعة", "دجاج"], "🍗"],
  ["McDonald's", "ماكدونالدز", "الصويفية", ["وجبات سريعة", "برجر"], "🍔"],
  ["Subway", "صب واي", "شارع مكة", ["سندويشات", "صحي"], "🥪"],
  ["Blue Fig", "بلو فيج", "عبدون", ["مطعم", "عالمي"], "🥗"],
];

const arab = [
  ["Abu Ahmad", "أبو أحمد", "الدوار الثالث", ["مأكولات عربية", "شعبي"], "🍽️"],
  ["Al Bustan", "البستان", "طريق الجامعة الأردنية", ["مأكولات عربية"], "🍽️"],
  ["Al Biader", "البيادر", "طريق المطار", ["مأكولات عربية", "مشاوي"], "🍖"],
  ["Al Kulha", "الكلحة", "الشميساني", ["مأكولات عربية"], "🍽️"],
  [
    "Al Quds Restaurant",
    "مطعم القدس",
    "شارع الملك حسين",
    ["فلسطيني", "شعبي"],
    "🍽️",
  ],
  [
    "Al Diwan Restaurant",
    "مطعم الديوان",
    "فندق الشرق الأوسط",
    ["مأكولات عربية", "فندقي"],
    "🍽️",
  ],
  [
    "Al Mansaf Restaurant",
    "مطعم المنسف",
    "فندق الماريوت",
    ["منسف", "أردني"],
    "🍽️",
  ],
  ["Al Zawada", "الزوادة", "الفحيص", ["مأكولات عربية", "شعبي"], "🍽️"],
  ["Ata Ali", "عطا علي", "الشميساني", ["مأكولات عربية"], "🍽️"],
  ["Dar Otel", "دار أوتيل", "الشميساني", ["مأكولات عربية"], "🍽️"],
  ["Faisal Al-Qadi", "فيصل القاضي", "جبل الحسين", ["مأكولات عربية"], "🍽️"],
  [
    "Jabri Restaurant",
    "مطعم جبري",
    "شارع الجاردنز",
    ["مأكولات عربية", "مشاوي"],
    "🍖",
  ],
  ["Kan Zaman", "كان زمان", "طريق المطار", ["مأكولات عربية", "تراثي"], "🍽️"],
  ["Qariat Al Nakhil", "قرية النخيل", "طريق المطار", ["مأكولات عربية"], "🌴"],
  ["Reem Al Bawadi", "ريم البوادي", "دوار الواحة", ["مشاوي", "لبناني"], "🍖"],
  [
    "Terrace Okaz",
    "تراس عكاظ",
    "فندق الأردن",
    ["مأكولات عربية", "فندقي"],
    "🍽️",
  ],
];

const daily = [
  ["Champions", "شامبيونز", "الشميساني", ["أمريكي", "ستيك"], "🥩"],
  ["Garfield Restaurant", "جارفيلد", "الرابية", ["عالمي", "عائلي"], "🍽️"],
  ["Houstons", "هيوستنز", "الشميساني", ["أمريكي", "ستيك"], "🥩"],
  [
    "Little Caesars",
    "القيصر الصغير",
    "شارع مكة",
    ["بيتزا", "وجبات سريعة"],
    "🍕",
  ],
  ["Mama Mia", "ماما ميا", "الشميساني", ["إيطالي", "بيتزا"], "🍕"],
  ["Milano Restaurant", "ميلانو", "الشميساني", ["إيطالي", "بيتزا"], "🍕"],
  ["Napoli Restaurant", "نابولي", "الشميساني", ["إيطالي", "بيتزا"], "🍕"],
  ["New York New York", "نيويورك نيويورك", "الشميساني", ["أمريكي"], "🍽️"],
  ["Papazzi", "باباتزي", "الشميساني", ["عالمي"], "🍽️"],
  ["Pizza Hut", "بيتزا هت", "الشميساني", ["بيتزا"], "🍕"],
  [
    "Philadelphia Corner",
    "فيلادلفيا كورنر",
    "الشميساني",
    ["سندويشات", "أمريكي"],
    "🥪",
  ],
  ["Torino", "تورينو", "الشميساني", ["إيطالي"], "🍝"],
  ["Hunters Restaurant", "هنترز", "الشميساني", ["ستيك", "عالمي"], "🥩"],
];

const pastry = [
  [
    "Al Farouqi",
    "الفاروقي",
    "الشميساني",
    ["معجنات", "حلويات"],
    "🥐",
    "restaurant",
  ],
  [
    "Al Mawardi",
    "الماوردي",
    "الرابية",
    ["معجنات", "حلويات"],
    "🥐",
    "restaurant",
  ],
  [
    "Al Numani Cafe",
    "النعماني كافيه",
    "شارع مكة",
    ["قهوة", "معجنات"],
    "☕",
    "cafe",
  ],
  ["Al Sanabel", "السنابل", "عبدون", ["معجنات", "حلويات"], "🥐", "restaurant"],
  [
    "Arabesque",
    "أرابيسك",
    "الشميساني",
    ["معجنات", "حلويات"],
    "🥐",
    "restaurant",
  ],
  ["Bamboo Cafe", "بامبو كافيه", "الشميساني", ["قهوة", "حلويات"], "☕", "cafe"],
  ["Papish", "بابيش", "الشميساني", ["معجنات"], "🥐", "restaurant"],
  ["Paris Cafe", "باريس كافيه", "عبدون", ["قهوة", "حلويات"], "☕", "cafe"],
  ["Moka Cafe", "موكا كافيه", "عبدون", ["قهوة", "معجنات"], "☕", "cafe"],
  ["Shaheelda", "شاهيلدا", "الصويفية", ["حلويات", "قهوة"], "🍰", "cafe"],
  ["Dunieh", "دونيه", "الرابية", ["معجنات", "حلويات"], "🥐", "restaurant"],
  ["Geneva", "جنيفا", "الدوار السابع", ["قهوة", "حلويات"], "☕", "cafe"],
  [
    "Layali Al Sultan",
    "ليالي السلطان",
    "الشميساني",
    ["معجنات", "حلويات"],
    "🥐",
    "restaurant",
  ],
  ["Strand", "ستراند", "الشميساني", ["قهوة", "معجنات"], "☕", "cafe"],
];

const lebanese = [
  ["Al Firdaws", "الفردوس", "مرج الحمام", ["لبناني", "مشاوي"], "🍽️"],
  ["Tannourin", "تنورين", "سوق أم اذينة", ["لبناني"], "🍽️"],
  ["Mays Al-Reem", "ميس الريم", "أم اذينة", ["لبناني"], "🍽️"],
  [
    "Tawahin Al-Hawa Restaurant",
    "مطعم طواحين الهواء",
    "شارع الجاردنز",
    ["لبناني", "مشاوي"],
    "🍽️",
  ],
];

const indian = [
  [
    "Kashmir Restaurant and Hookah",
    "كشمير – الأرجيلة",
    "جبل عمان",
    ["هندي", "أرجيلة"],
    "🍛",
  ],
  ["The Indian Restaurant", "المطعم الهندي", "الدوار الثامن", ["هندي"], "🍛"],
];

const fine = [
  ["Al Madafa", "المدفا", "فندق الريجنسي", ["فاخر", "عربي"], "🍽️", "expensive"],
  [
    "Bonita Cafe",
    "بونيتا كافيه",
    "الدوار الثالث",
    ["فاخر", "كافيه"],
    "☕",
    "expensive",
  ],
  ["Sawani", "صواني", "فندق حياة عمان", ["فاخر", "عربي"], "🍽️", "expensive"],
  [
    "Amigo Nabil",
    "أميجو نبيل",
    "جبل عمان",
    ["فاخر", "عالمي"],
    "🍽️",
    "expensive",
  ],
  ["Whispers", "ويسبرز", "الدوار الخامس", ["فاخر", "عالمي"], "🍽️", "expensive"],
];

const italian = [
  ["Alfredo", "ألفريدو", "شارع مكة", ["إيطالي", "باستا"], "🍝"],
  ["La Cucina", "لا كوسينا", "عبدون", ["إيطالي"], "🍝"],
  ["Romero", "روميرو", "الدوار الثالث", ["إيطالي"], "🍝"],
  ["Casariccio", "كازاريشو", "عبدون", ["إيطالي"], "🍝"],
  ["Garaba", "جرابا", "الدوار الثالث", ["إيطالي"], "🍝"],
];

const french = [
  ["La Terrasse", "لاتراس", "الشميساني", ["فرنسي"], "🍽️"],
  ["La Maison Verte", "لاميزون فيرت", "الشميساني", ["فرنسي"], "🍽️"],
];

const spanish = [
  ["Bonita Restaurant", "مطعم بونيتا", "الدوار الثالث", ["إسباني"], "🍽️"],
];

const chinese = [
  ["Chen Restaurant", "تشن", "الدوار الأول", ["صيني"], "🥢"],
  ["Sichuan Gardens", "حدائق سيتشوان", "الدوار الثالث", ["صيني", "حار"], "🥢"],
  ["China Restaurant", "مطعم الصين", "الشميساني", ["صيني"], "🥢"],
];

/** مطاعم منطقة البتراء — مدرجة تحت محافظة العقبة في التطبيق؛ الإحداثيات تبقى قرب وادي موسى */
const petra = [
  [
    "Al Iwan Restaurant",
    "الإيوان – منتجع موفنبيك البتراء",
    "وادي موسى",
    ["فندقي", "عربي"],
    "🍽️",
  ],
  [
    "Maqad Bar",
    "بار المقعد – منتجع موفنبيك البتراء",
    "وادي موسى",
    ["بار", "فندقي"],
    "🍸",
  ],
  [
    "The Cave Bar",
    "بار الكهف – فندق البتراء فورم",
    "وادي موسى",
    ["بار", "فندقي"],
    "🍸",
  ],
  ["Taybet Zaman Restaurant", "طيبة زمان", "البتراء", ["تراثي", "أردني"], "🍽️"],
  [
    "Al Saraya Restaurant",
    "السرايا – منتجع موفنبيك البتراء",
    "وادي موسى",
    ["فندقي", "بوفيه"],
    "🍽️",
  ],
];

const aqaba = [
  [
    "Patio Restaurant",
    "مطعم باتيو – فندق راديسون ساس",
    "العقبة",
    ["فندقي", "عالمي"],
    "🍽️",
  ],
  [
    "Red Sea Grill",
    "مشاوي البحر الأحمر – منتجع موفنبيك العقبة",
    "العقبة",
    ["مشاوي", "بحري", "فندقي"],
    "🐟",
  ],
  [
    "Al Sofra Restaurant",
    "السفرة – منتجع موفنبيك العقبة",
    "العقبة",
    ["عربي", "فندقي"],
    "🍽️",
  ],
  [
    "Abu Nawas",
    "أبو نواس – منتجع موفنبيك العقبة",
    "العقبة",
    ["عربي", "فندقي"],
    "🍽️",
  ],
  [
    "Bridge Cafe",
    "كافيه الجسر – منتجع موفنبيك العقبة",
    "العقبة",
    ["كافيه", "فندقي"],
    "☕",
  ],
  ["Al Nafoura", "النافورة – منتجع موفنبيك العقبة", "العقبة", ["فندقي"], "🍽️"],
  [
    "Palm Square",
    "ساحة النخيل – منتجع موفنبيك العقبة",
    "العقبة",
    ["فندقي", "ليلي"],
    "🍽️",
  ],
  [
    "Aqaba Cafe",
    "مقهى العقبة – فندق خليج العقبة",
    "العقبة",
    ["كافيه", "فندقي"],
    "☕",
  ],
  [
    "Petra Restaurant Aqaba",
    "مطعم البتراء – فندق خليج العقبة",
    "العقبة",
    ["فندقي", "عربي"],
    "🍽️",
  ],
  ["Ram Bar", "بار رم – فندق خليج العقبة", "العقبة", ["بار", "فندقي"], "🍸"],
  ["Ali Baba Restaurant", "علي باب", "العقبة", ["مشاوي", "شعبي"], "🍖"],
  [
    "The Captain Restaurant",
    "الكابتن (القبطان)",
    "العقبة",
    ["بحري", "مشاوي"],
    "🐟",
  ],
  ["Al Far Restaurant", "الفار", "العقبة", ["مأكولات بحرية"], "🐟"],
  ["Royal Yacht Club", "نادي اليخوت الملكي", "العقبة", ["فاخر", "بحري"], "⛵"],
];

const ummQais = [
  [
    "Umm Qais Rest House",
    "استراحة أم قيس",
    "أم قيس",
    ["استراحة", "شعبي"],
    "🍽️",
    G.irbid,
  ],
  ["Beil Rest House", "استراحة بيل", "أم قيس", ["استراحة"], "🍽️", G.irbid],
];

const karak = [
  [
    "Karak Rest House",
    "استراحة الكرك",
    "الكرك",
    ["استراحة", "شعبي"],
    "🍽️",
    G.karak,
  ],
  ["Lozan", "لوزان", "الكرك", ["مأكولات عربية"], "🍽️", G.karak],
  ["Al Yusuf", "اليوسف", "الكرك", ["مأكولات عربية"], "🍽️", G.karak],
];

const ajloun = [
  ["Bounit Ajloun", "بونيت", "عجلون", ["مطعم", "محلي"], "🍽️", G.ajloun],
];

const deadSea = [
  [
    "Al Mashawi Restaurant",
    "المشاوي – منتجع موفنبيك البحر الميت",
    "البحر الميت",
    ["مشاوي", "فندقي"],
    "🍖",
    G.deadSea,
  ],
  [
    "Wadi Cafe",
    "كافيه الوادي – منتجع موفنبيك البحر الميت",
    "البحر الميت",
    ["كافيه", "فندقي"],
    "☕",
    G.deadSea,
  ],
  [
    "Luigi Restaurant",
    "مطعم لويجي – منتجع موفنبيك البحر الميت",
    "البحر الميت",
    ["إيطالي", "فندقي"],
    "🍝",
    G.deadSea,
  ],
];

const madaba = [
  ["Harat Jdoudna", "حارة جدودن", "مادبا", ["أردني", "تراثي"], "🍽️", G.madaba],
  ["Madaba Zaman", "مادبا زمان", "مادبا", ["أردني", "تراثي"], "🍽️", G.madaba],
];

const jerash = [
  [
    "Lebanese House Restaurant",
    "البيت اللبناني",
    "جرش",
    ["لبناني"],
    "🍽️",
    G.jerash,
  ],
  [
    "Jerash Rest House",
    "استراحة جرش",
    "جرش",
    ["استراحة", "شعبي"],
    "🍽️",
    G.jerash,
  ],
];

for (const [en, ar, area, tags, em] of fast) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      "medium",
      em,
      "وجبات سريعة وخدمة سريعة.",
      "Quick-service meals and fast casual dining.",
    ),
  );
}
for (const [en, ar, area, tags, em] of arab) {
  const gov = ar === "الزوادة" ? G.balqa : G.amman;
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      gov,
      tags,
      "restaurant",
      "medium",
      em,
      "أطباق عربية وأردنية متنوعة.",
      "Arabic and Jordanian-style dishes.",
    ),
  );
}
for (const [en, ar, area, tags, em] of daily) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      "medium",
      em,
      "مأكولات يومية وعالمية.",
      "Casual international dining.",
    ),
  );
}
for (const [en, ar, area, tags, em, cat] of pastry) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      cat,
      "medium",
      em,
      cat === "cafe" ? "قهوة ومعجنات وحلويات." : "معجنات وحلويات ومخبوزات.",
      cat === "cafe"
        ? "Coffee, pastries, and desserts."
        : "Pastries, desserts, and baked goods.",
    ),
  );
}
for (const [en, ar, area, tags, em] of lebanese) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      "medium",
      em,
      "مقبلات ومشاوي على الطريقة اللبنانية.",
      "Lebanese mezze and grills.",
    ),
  );
}
for (const [en, ar, area, tags, em] of indian) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      "medium",
      em,
      "مأكولات هندية ونكهات توابل تقليدية.",
      "Indian cuisine with classic spices.",
    ),
  );
}
for (const [en, ar, area, tags, em, pr] of fine) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      pr,
      em,
      "تجربة طعام راقية بأجواء مميزة.",
      "Upscale dining in a refined setting.",
    ),
  );
}
for (const [en, ar, area, tags, em] of italian) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      "medium",
      em,
      "بيتزا وباستا وأطباق إيطالية.",
      "Pizza, pasta, and Italian favourites.",
    ),
  );
}
for (const [en, ar, area, tags, em] of french) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      "medium",
      em,
      "مطبخ فرنسي بلمسة عصرية.",
      "French-inspired cuisine.",
    ),
  );
}
for (const [en, ar, area, tags, em] of spanish) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      "medium",
      em,
      "نكهات إسبانية ومتوسطية.",
      "Spanish and Mediterranean flavours.",
    ),
  );
}
for (const [en, ar, area, tags, em] of chinese) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.amman,
      tags,
      "restaurant",
      "medium",
      em,
      "مأكولات صينية متنوعة.",
      "Chinese dishes and classics.",
    ),
  );
}
for (const [en, ar, area, tags, em] of petra) {
  const rec = row(
    id++,
    en,
    ar,
    area,
    G.aqaba,
    [...tags, "البتراء", "سياحة", "العقبة"],
    "restaurant",
    "expensive",
    em,
    "تجربة ضيافة ضمن أجواء سياحية بمحاذاة البتراء.",
    "Hospitality dining near Petra visitor sites.",
  );
  const { lat, lng } = ll(G.maan, rec.id);
  rec.lat = lat;
  rec.lng = lng;
  out.push(rec);
}
for (const [en, ar, area, tags, em] of aqaba) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      G.aqaba,
      [...tags, "العقبة"],
      "restaurant",
      "medium",
      em,
      "مأكولات ضمن أجواء سياحية وساحلية.",
      "Dining in a seaside resort setting.",
    ),
  );
}
for (const [en, ar, area, tags, em, gov] of ummQais) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      gov,
      [...tags, "أم قيس"],
      "restaurant",
      "cheap",
      em,
      "استراحة ومأكولات بسيطة للزوار.",
      "Rest stop and simple meals for visitors.",
    ),
  );
}
for (const [en, ar, area, tags, em, gov] of karak) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      gov,
      [...tags, "الكرك"],
      "restaurant",
      "cheap",
      em,
      "مأكولات محلية واستراحة للمسافرين.",
      "Local food and traveller rest stop.",
    ),
  );
}
for (const [en, ar, area, tags, em, gov] of ajloun) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      gov,
      [...tags, "عجلون"],
      "restaurant",
      "medium",
      em,
      "مطعم محلي بأجواء مريحة.",
      "Relaxed local restaurant.",
    ),
  );
}
for (const [en, ar, area, tags, em, gov] of deadSea) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      gov,
      [...tags, "البحر الميت"],
      "restaurant",
      "expensive",
      em,
      "مأكولات ضمن منتجع على البحر الميت.",
      "Resort dining by the Dead Sea.",
    ),
  );
}
for (const [en, ar, area, tags, em, gov] of madaba) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      gov,
      [...tags, "مادبا"],
      "restaurant",
      "medium",
      em,
      "أطباق أردنية وتراثية.",
      "Jordanian heritage-style dishes.",
    ),
  );
}
for (const [en, ar, area, tags, em, gov] of jerash) {
  out.push(
    row(
      id++,
      en,
      ar,
      area,
      gov,
      [...tags, "جرش"],
      "restaurant",
      "medium",
      em,
      "مأكولات للزوار بعد جولة في الموقع الأثري.",
      "Dining for visitors near ancient Jerash.",
    ),
  );
}

{
  const b = row(
    id++,
    "Bab Al Yemen Al-Saeed Restaurants",
    "مطاعم باب اليمن السعيد",
    "عدة فروع",
    G.amman,
    ["يمني", "خليجي", "مندي", "كبسة"],
    "restaurant",
    "medium",
    "🍖",
    "مندي وكبسة ومظبي وأطباق يمنية وخليجية بجلسات عائلية.",
    "Mandi, kabsa, madbi, and Yemeni–Gulf classics with family-style seating.",
  );
  b.branches = ["الجبيهة", "شارع عبد الله غوشة", "ماركا"];
  b.openingHours =
    "١١:٠٠ ص - ٢:٠٠ ص (الجبيهة) · ٩:٠٠ ص - ١٢:٠٠ ص (غوشة وماركا)";
  b.rating = 4.6;
  b.reviewCount = 2800;
  out.push(b);
}

{
  const s = row(
    id++,
    "Zuhoor Al-Shafa",
    "زهور الشفا",
    "عدة فروع",
    G.amman,
    ["مشاوي", "عربي", "لحوم", "مقبلات"],
    "restaurant",
    "medium",
    "🍖",
    "مشاوي ومقبلات بأسلوب عربي شعبي، فروع معروفة للعائلات والعزائم.",
    "Arabic grills and mezze — popular multi-branch spot for families and gatherings.",
  );
  s.branches = ["تلاع العلي", "أبو نصير", "مرج الحمام"];
  s.openingHours = "١٢:٠٠ م - ١٢:٠٠ ص";
  s.rating = 4.5;
  s.reviewCount = 3200;
  out.push(s);
}

/** مطاعم وكافيهات إضافية في العقبة (غير المكررة مع places.js EXTRA_RAW) */
const aqabaExtra = [
  [
    "Maria Specialty Coffee House",
    "ماريا كوفي سبيشالتي",
    "cafe",
    ["قهوة", "سبيشالتي"],
    "☕",
    "قهوة مختصة ووجبات خفيفة.",
    "Specialty coffee and light bites.",
  ],
  [
    "Calma Cafe",
    "كالما كافيه",
    "cafe",
    ["قهوة", "هادئ"],
    "☕",
    "قهوة ومشروبات بأجواء هادئة.",
    "Coffee and drinks in a calm setting.",
  ],
  [
    "Joy House",
    "جوي هاوس",
    "cafe",
    ["قهوة", "شبابي"],
    "☕",
    "كافيه للجلسات والمشروبات.",
    "Café hangout with drinks and bites.",
  ],
  [
    "Pulse Cafe",
    "بالس كافيه",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة ومشروبات ساخنة وباردة.",
    "Coffee and hot & cold drinks.",
  ],
  [
    "Lacosta Bakery & Cafe",
    "لاكوستا مخبز وكافيه",
    "cafe",
    ["قهوة", "معجنات"],
    "🥐",
    "مخبوزات وقهوة بجانب مجموعة لاكوستا.",
    "Bakery and coffee alongside the Lacosta group.",
  ],
  [
    "Yaffi Coffee House",
    "يافي كوفي هاوس",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة وجلسات يومية.",
    "Everyday coffee and seating.",
  ],
  [
    "V60 Specialty Coffee Roasters",
    "في٦٠ مختصة لتحميص القهوة",
    "cafe",
    ["قهوة", "سبيشالتي"],
    "☕",
    "تحميص وقهوة مختصة وإعداد يدوي.",
    "Roasting and hand-poured specialty coffee.",
  ],
  [
    "Cafe Mokha Coffee",
    "كافيه موكا",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة ومشروبات تقليدية وعصرية.",
    "Classic and modern coffee drinks.",
  ],
  [
    "Dolce",
    "دولتشي",
    "cafe",
    ["قهوة", "حلويات"],
    "🍰",
    "قهوة وحلويات ووجبات خفيفة.",
    "Coffee, desserts, and light snacks.",
  ],
  [
    "Kava Coffee",
    "كافا كوفي",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة وجلسات عمل أو صداقة.",
    "Coffee for work or casual meetups.",
  ],
  [
    "Dimitri's Coffee — Aqaba",
    "ديمتري كوفي — العقبة",
    "cafe",
    ["قهوة", "سبيشالتي"],
    "☕",
    "فرع ساحلي لقهوة مختصة ووجبات خفيفة.",
    "Coastal branch for specialty coffee and bites.",
  ],
  [
    "Uncle Osaka — Aqaba",
    "أنكل أوساكا — العقبة",
    "cafe",
    ["قهوة", "ياباني"],
    "🍵",
    "لمسة يابانية خفيفة مع قهوة ومشروبات.",
    "Light Japanese-inspired coffee and drinks.",
  ],
  [
    "Comma — Aqaba",
    "كوما — العقبة",
    "cafe",
    ["قهوة", "شبابي"],
    "☕",
    "كافيه حيوي للجلسات والسهرات.",
    "Lively café for hangouts.",
  ],
  [
    "Zain Restaurant & Cafe",
    "زين مطعم وكافيه",
    "restaurant",
    ["مطعم", "كافيه"],
    "🍽️",
    "فطور وغداء وعشاء مع قهوة.",
    "Breakfast through dinner with coffee.",
  ],
  [
    "Melange Specialty Coffee House",
    "ميلانش كوفي سبيشالتي",
    "cafe",
    ["قهوة", "سبيشالتي"],
    "☕",
    "قهوة مختصة وتجربة إعداد.",
    "Specialty coffee and brewing focus.",
  ],
  [
    "Rakeen Cafe",
    "ركين كافيه",
    "cafe",
    ["قهوة"],
    "☕",
    "جلسات مريحة ومشروبات ساخنة وباردة.",
    "Cozy seating with hot and cold drinks.",
  ],
  [
    "La Firma Cafe",
    "لا فيرما كافيه",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة ووجبات خفيفة بأسلوب عصري.",
    "Modern café with coffee and snacks.",
  ],
  [
    "Aurjwan Cafe & Restaurant",
    "أرجوان كافيه ومطعم",
    "restaurant",
    ["مطعم", "كافيه"],
    "🍽️",
    "أطباق متنوعة مع قهوة ومشروبات.",
    "Full plates plus coffee and drinks.",
  ],
  [
    "Veranda Cafe by Lacosta",
    "فيرندا كافيه من لاكوستا",
    "cafe",
    ["قهوة", "إطلالة"],
    "☕",
    "كافيه بإطلالة ضمن تجربة لاكوستا.",
    "View-friendly café within the Lacosta experience.",
  ],
  [
    "Buzz Coffee Bar",
    "باز كوفي بار",
    "cafe",
    ["قهوة", "بار"],
    "☕",
    "بار قهوة ومشروبات سريعة التحضير.",
    "Coffee bar with quick drinks.",
  ],
  [
    "Al Ameed Coffee — Aqaba",
    "العميد كوفي — العقبة",
    "cafe",
    ["قهوة", "تراثي"],
    "☕",
    "قهوة عربية ومشروبات تقليدية.",
    "Arabic coffee and traditional drinks.",
  ],
  [
    "Ella Restaurant & Cafe",
    "إيلا مطعم وكافيه",
    "restaurant",
    ["مطعم", "كافيه"],
    "🍽️",
    "قائمة مطعم مع ركن قهوة.",
    "Restaurant menu with a café corner.",
  ],
  [
    "Mirwas Cafe & Restaurant",
    "مرواس كافيه ومطعم",
    "restaurant",
    ["مطعم", "كافيه"],
    "🍽️",
    "أطباق عربية وعالمية مع قهوة.",
    "Arabic and international dishes with coffee.",
  ],
  [
    "Watermelon Juice Corner",
    "ركن عصير البطيخ",
    "cafe",
    ["عصائر", "صحي"],
    "🍉",
    "عصائر طازجة وخيارات صيفية.",
    "Fresh juices and summer-friendly options.",
  ],
  [
    "Gaadet Jeerna",
    "قعدة جرنا",
    "cafe",
    ["قهوة", "جلسات"],
    "☕",
    "جلسات خارجية أو داخلية بقهوة ومشروبات.",
    "Indoor or outdoor seating with drinks.",
  ],
  [
    "Tche Tche — Aqaba",
    "تشي تشي — العقبة",
    "cafe",
    ["قهوة", "شبابي"],
    "☕",
    "فرع سلسلة تشي تشي المعروفة.",
    "Branch of the popular Tche Tche chain.",
  ],
  [
    "Renee's",
    "رينيز",
    "cafe",
    ["قهوة", "حلويات"],
    "☕",
    "قهوة وحلويات بأسلوب كافيه مريح.",
    "Coffee and desserts in a relaxed café.",
  ],
  [
    "Taras Cafe",
    "طاراس كافيه",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة ومشروبات ولقاءات يومية.",
    "Coffee, drinks, and daily meetups.",
  ],
  [
    "Seven Wonders",
    "سفن وندرز",
    "restaurant",
    ["عالمي", "عائلي"],
    "🍽️",
    "قائمة متنوعة بأجواء سياحية.",
    "Varied menu in a tourist-friendly setting.",
  ],
  [
    "Silica Restaurant",
    "سيليكا",
    "restaurant",
    ["عالمي"],
    "🍽️",
    "مطعم بقائمة عصرية.",
    "Contemporary dining menu.",
  ],
  [
    "Al Kokh Cafe",
    "الخوخ كافيه",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة ووجبات خفيفة.",
    "Coffee and light food.",
  ],
  [
    "Mohja Express by Rise",
    "مهجا إكسبرس باي رايز",
    "restaurant",
    ["سريع", "عصري"],
    "🍽️",
    "وجبات سريعة بأسلوب عصري.",
    "Quick modern-style bites.",
  ],
  [
    "Murasaki",
    "موراساكي",
    "restaurant",
    ["آسيوي", "سوشي"],
    "🍣",
    "أطباق يابانية وآسيوية.",
    "Japanese and Asian-inspired dishes.",
  ],
  [
    "Trio",
    "تريو",
    "restaurant",
    ["عالمي"],
    "🍽️",
    "تنوع في القائمة والأجواء.",
    "Diverse menu and atmosphere.",
  ],
  [
    "Marouf Coffee — Kasasbeh Complex",
    "معروف كوفي — مجمع القصاصبة",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة في مجمع القصاصبة.",
    "Coffee at Kasasbeh complex.",
  ],
  [
    "Cuts by the Sea",
    "كتس باي ذا سي",
    "restaurant",
    ["بحري", "ستيك"],
    "🥩",
    "لحوم ومأكولات بإطلالة بحرية.",
    "Steaks and plates with a sea view.",
  ],
  [
    "Indianish Resto Cafe",
    "انديانش مطعم وكافيه",
    "restaurant",
    ["هندي", "كافيه"],
    "🍛",
    "نكهات هندية مع ركن قهوة.",
    "Indian flavours with a café side.",
  ],
  [
    "AM PM Restaurant — Kempinski",
    "آي إم بي إم — كمبنسكي",
    "restaurant",
    ["فندقي", "فاخر"],
    "🍽️",
    "مطعم ضمن فندق كمبنسكي.",
    "Hotel dining at Kempinski.",
    "expensive",
  ],
  [
    "Rehan Lebanese",
    "ريحان لبناني",
    "restaurant",
    ["لبناني", "مشاوي"],
    "🍽️",
    "مقبلات ومشاوي على الطريقة اللبنانية.",
    "Lebanese mezze and grills.",
  ],
];

const aqabaExtra2 = [
  [
    "Mermaid Joanna Restaurant",
    "ميرميد جوانا",
    "restaurant",
    ["عالمي", "وسط البلد"],
    "🍽️",
    "مطعم بوسط المدينة بقائمة متنوعة.",
    "Downtown restaurant with a varied menu.",
  ],
  [
    "Calla Cafe",
    "كالا كافيه",
    "cafe",
    ["قهوة"],
    "☕",
    "قهوة ومشروبات بجلسات يومية.",
    "Coffee and drinks for everyday visits.",
  ],
  [
    "Diwan The View Rooftop Lounge",
    "ديوان ذا فيو — روفتوب",
    "restaurant",
    ["روفتوب", "إطلالة"],
    "🌅",
    "لاونج سطحي بإطلالة على البحر أو المدينة.",
    "Rooftop lounge with sea or city views.",
  ],
  [
    "Khashoka Aqaba",
    "خاشوكة العقبة",
    "restaurant",
    ["عربي", "شعبي"],
    "🍽️",
    "أطباق منزلية وشرق أوسطية.",
    "Home-style and Middle Eastern plates.",
  ],
  [
    "Hattouteh",
    "حتوتة",
    "restaurant",
    ["شعبي", "مشاوي"],
    "🍖",
    "مشاوي وأطباق شعبية.",
    "Grills and popular local dishes.",
  ],
  [
    "Tipsy Cow Aqaba",
    "تبسي كاو العقبة",
    "restaurant",
    ["برجر", "عالمي"],
    "🍔",
    "برجر ومشروبات بأسلوب كاجوال.",
    "Casual burgers and drinks.",
  ],
  [
    "Corniche Restaurant — Intercontinental Aqaba",
    "مطعم الكورنيش — إنتركونتيننتال",
    "restaurant",
    ["فندقي", "كورنيش", "بحري"],
    "🐟",
    "مطعم فندقي بإطلالة كورنيش.",
    "Hotel dining on the corniche.",
    "expensive",
  ],
  [
    "Crunchy Aqaba",
    "كرانشي العقبة",
    "restaurant",
    ["وجبات سريعة", "دجاج"],
    "🍗",
    "دجاج مقرمش ووجبات سريعة.",
    "Crispy chicken and fast bites.",
  ],
  [
    "Fruit Salad Aqaba",
    "فروت سالاد العقبة",
    "cafe",
    ["عصائر", "سلطات فواكه"],
    "🥗",
    "سلطات فواكه وعصائر طازجة.",
    "Fruit salads and fresh juices.",
  ],
  [
    "Olea The Grill — Kempinski",
    "أوليا ذا جريل — كمبنسكي",
    "restaurant",
    ["فندقي", "مشاوي", "فاخر"],
    "🥩",
    "شواء فاخر ضمن فندق كمبنسكي.",
    "Upscale grill dining at Kempinski.",
    "expensive",
  ],
  [
    "Al Shami Restaurant",
    "مطعم الشامي",
    "restaurant",
    ["شامي", "عربي"],
    "🍽️",
    "مأكولات شامية تقليدية.",
    "Traditional Levantine cuisine.",
  ],
  [
    "Amdo Aqaba",
    "أمدو العقبة",
    "restaurant",
    ["عالمي"],
    "🍽️",
    "قائمة متنوعة بأجواء مريحة.",
    "Comfortable dining with a broad menu.",
  ],
  [
    "Red Restaurant & Lounge",
    "ريد مطعم ولاونج",
    "restaurant",
    ["لاونج", "ليل"],
    "🍸",
    "عشاء ومشروبات بأجواء مسائية.",
    "Dinner and drinks with evening lounge vibes.",
  ],
  [
    "Funky Street Treat Aqaba",
    "فانكي ستريت تريت",
    "restaurant",
    ["شارع", "وجبات سريعة"],
    "🌮",
    "وجبات خفيفة وأكل شارع بأسلوب مرح.",
    "Fun street-food style treats.",
  ],
  [
    "Maerinis Lounge",
    "مارينيز لاونج",
    "restaurant",
    ["لاونج", "بحر"],
    "🌊",
    "لاونج بمشروبات وأطباق خفيفة.",
    "Lounge with drinks and light bites.",
  ],
  [
    "Bayt Al Sayyad — Aqaba Central Fish Market",
    "بيت الصياد — سوق السمك المركزي",
    "restaurant",
    ["سمك", "سوق"],
    "🐟",
    "سمك طازج من السوق المركزي ومأكولات بحرية.",
    "Fresh fish from the central market and seafood plates.",
  ],
  [
    "Aqaba Nawras Restaurant",
    "مطعم النورس العقبة",
    "restaurant",
    ["بحري", "عربي"],
    "🐟",
    "مأكولات بحرية وأطباق محلية.",
    "Seafood and local favourites.",
  ],
  [
    "Mun & Me",
    "من آند مي",
    "restaurant",
    ["عائلي", "عالمي"],
    "🍽️",
    "قائمة مناسبة للعائلة والأطفال.",
    "Family-friendly international menu.",
  ],
  [
    "Mama Gaia",
    "ماما غايا",
    "restaurant",
    ["صحي", "عالمي"],
    "🥗",
    "خيارات أخف ووجبات متوازنة.",
    "Lighter options and balanced plates.",
  ],
  [
    "Desert Rose Cafe",
    "ديزرت روز كافيه",
    "cafe",
    ["قهوة", "حلويات"],
    "🌹",
    "قهوة وحلويات بأجواء هادئة.",
    "Coffee and desserts in a calm setting.",
  ],
  [
    "Neptune Grill & Beer",
    "نبتون جريل آند بيرة",
    "restaurant",
    ["مشاوي", "بار"],
    "🍺",
    "شواء ومشروبات بجانب البحر أو الكورنيش.",
    "Grills and drinks near the waterfront.",
  ],
  [
    "The Lebanese Restaurant",
    "المطعم اللبناني",
    "restaurant",
    ["لبناني"],
    "🍽️",
    "مقبلات ومشاوي لبنانية كلاسيكية.",
    "Classic Lebanese mezze and grills.",
  ],
  [
    "Route 65",
    "راوت ٦٥",
    "restaurant",
    ["أمريكي", "عصري"],
    "🍽️",
    "أطباق مستوحاة من أسلوب الطرق الأمريكية.",
    "American road-trip inspired eats.",
  ],
  [
    "Sushi Corner",
    "سوشي كورنر",
    "restaurant",
    ["سوشي", "ياباني"],
    "🍣",
    "سوشي وأطباق يابانية سريعة.",
    "Sushi and quick Japanese bites.",
  ],
  [
    "Juice Corner",
    "جوس كورنر",
    "cafe",
    ["عصائر"],
    "🧃",
    "عصائر طازجة وخلطات فواكه.",
    "Fresh juices and fruit blends.",
  ],
  [
    "Gelato Uno",
    "جيلاتو أونو",
    "cafe",
    ["آيس كريم", "حلويات"],
    "🍨",
    "جيلاتو إيطالي وأصناف باردة.",
    "Italian-style gelato and cold treats.",
  ],
  [
    "Kubba Levantine",
    "كبة ليفانتين",
    "restaurant",
    ["شامي", "كبة"],
    "🥟",
    "كبة ومأكولات ليفانتينية.",
    "Kubba and Levantine specialties.",
  ],
  [
    "Hashem's Sons",
    "أبناء هاشم",
    "restaurant",
    ["أردني", "شعبي"],
    "🍽️",
    "مأكولات أردنية بإرث عائلي معروف.",
    "Jordanian food from a well-known family legacy.",
  ],
  [
    "Wazzup Dog Aqaba",
    "وازاب دوغ العقبة",
    "restaurant",
    ["هوت دوغ", "سريع"],
    "🌭",
    "هوت دوغ ووجبات سريعة مرحة.",
    "Hot dogs and playful fast bites.",
  ],
  [
    "Arabic Moon",
    "القمر العربي",
    "restaurant",
    ["عربي", "ليل"],
    "🌙",
    "عشاء ومشروبات بأجواء عربية.",
    "Arabic-style dinner and evening drinks.",
  ],
  [
    "Tatbileh Restaurant",
    "مطعم تطبيلة",
    "restaurant",
    ["لبناني", "شامي"],
    "🍽️",
    "أطباق لبنانية وشامية تقليدية.",
    "Traditional Lebanese and Levantine dishes.",
  ],
  [
    "Waffle & Crepe",
    "وافل آند كريب",
    "cafe",
    ["حلويات", "فطور"],
    "🧇",
    "وافل وكريب حلو ومالح.",
    "Sweet and savoury waffles and crepes.",
  ],
  [
    "Formosa Chinese Restaurant",
    "فورموزا — مطعم صيني",
    "restaurant",
    ["صيني"],
    "🥢",
    "مأكولات صينية بقائمة متنوعة.",
    "Chinese menu with classic dishes.",
  ],
  [
    "Pizzeria del Corso",
    "بيتزيريا ديل كورسو",
    "restaurant",
    ["بيتزا", "إيطالي"],
    "🍕",
    "بيتزا إيطالية style.",
    "Italian-style pizza.",
  ],
  [
    "Walid Fish",
    "وليد فيش",
    "restaurant",
    ["سمك", "بحري"],
    "🐟",
    "أسماك طازجة ومشوية ومقلية.",
    "Fresh grilled and fried fish.",
  ],
  [
    "Azaa Restaurant — Seafood",
    "مطعم أزا — مأكولات بحرية",
    "restaurant",
    ["بحري", "سلطعون"],
    "🦀",
    "أسماك وسلطعون ومأكولات بحرية.",
    "Fish, crab, and seafood plates.",
  ],
  [
    "Your Home Restaurant",
    "يور هوم",
    "restaurant",
    ["منزلي", "عربي"],
    "🍽️",
    "أطباق تشبه أكل البيت بأجواء دافئة.",
    "Home-style plates in a welcoming setting.",
  ],
];

for (const item of [...aqabaExtra, ...aqabaExtra2]) {
  const [en, ar, cat, tags, em, dAr, dEn, pr] = item;
  const price = pr === "expensive" ? "expensive" : "medium";
  out.push(
    row(
      id++,
      en,
      ar,
      "العقبة",
      G.aqaba,
      [...tags, "العقبة"],
      cat,
      price,
      em,
      dAr,
      dEn,
    ),
  );
}

// Fix coords for الزوادة (الفحيص — البلقاء)
const z = out.find((o) => o.nameAr === "الزوادة");
if (z) {
  const { lat, lng } = ll(G.balqa, z.id);
  z.lat = lat;
  z.lng = lng;
}

const body =
  "/** مطاعم من قوائم دليلية — أرقام الهواتف غير مخزّنة بناءً على الطلب */\nexport const DINING_EXTRAS_RAW = " +
  JSON.stringify(out, null, 2) +
  ";\n";

fs.writeFileSync(outPath, body, "utf8");
console.log(
  "Wrote",
  out.length,
  "rows, ids",
  out[0].id,
  "..",
  out[out.length - 1].id,
);
