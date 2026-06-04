/**
 * وسوم مزاج/فايب مشتقة من بيانات المكان (بدون الاعتماد على حقول مخصّصة جديدة في JSON).
 * تُستخدم لاختيارات الأسبوع الديناميكية ومزامنة «مزاجك».
 * @param {object} place
 * @returns {string[]}
 */
export function derivePlaceMoodTags(place) {
  const tags = new Set();
  const ar = `${place.descriptionAr || ""} ${(place.tags || []).join(" ")}`.toLowerCase();
  const en = `${place.description || ""}`.toLowerCase();
  const blob = `${ar} ${en}`;
  const cat = place.category;
  const pr = place.priceRange;
  const rc = Number(place.reviewCount) || 0;

  if (cat === "cafe") {
    tags.add("رايق");
    if (/شباب|مزدحم|حمس|مساء|ليل|عبدلي|abdali|lively|evening|night/i.test(blob)) tags.add("مع الأصدقاء");
    if (/دراسة|هادي|هدوء|قراءة|study|quiet|books/i.test(blob)) tags.add("رايق");
  }
  if (cat === "restaurant") {
    if (pr === "expensive" || /راقي|فاخر|fine|villa|romantic|رومانسي/i.test(blob)) tags.add("فخم");
    else if (pr === "cheap" || /شعبي|رخيص|cheap|فلافل/i.test(blob)) tags.add("رايق");
    else tags.add("رايق");
    if (/عائلي|family|أطفال|kids|منسف|مجموعات/i.test(blob)) tags.add("عائلي");
    if (/شباب|سهر|مساء|late/i.test(blob)) tags.add("مع الأصدقاء");
  }
  if (cat === "nature" || cat === "tourism") {
    tags.add("مغامرة");
    if (/استرخاء|هادي|float|طفو|سبا|spa|هدوء/i.test(blob)) tags.add("رايق");
    if (/عائلي|family|شاطئ|kids/i.test(blob)) tags.add("عائلي");
  }
  if (cat === "entertainment") {
    tags.add("مع الأصدقاء");
    tags.add("فخم");
  }
  if (cat === "shopping") {
    tags.add("مع الأصدقاء");
    tags.add("جديد ومميز");
  }
  if (pr === "expensive") tags.add("فخم");
  if (/عائلي|family|أطفال/i.test(blob)) tags.add("عائلي");
  if (rc > 2000 || /مشهور|شهير|مميز|أيقونة|wonder/i.test(blob)) tags.add("جديد ومميز");

  return [...tags];
}
