export const CATEGORIES = [
  { value: "", slug: "all", labelAr: "الكل", labelEn: "All", icon: "🗺️" },
  { value: "tourism", slug: "tourism", labelAr: "سياحة", labelEn: "Tourism", icon: "⛰️" },
  { value: "nature", slug: "nature", labelAr: "طبيعة", labelEn: "Nature", icon: "🌿" },
  { value: "restaurant", slug: "restaurant", labelAr: "مطاعم", labelEn: "Restaurants", icon: "🍽️" },
  { value: "cafe", slug: "cafe", labelAr: "كافيهات", labelEn: "Cafés", icon: "☕" },
  { value: "shopping", slug: "shopping", labelAr: "تسوق", labelEn: "Shopping", icon: "🛍️" },
  { value: "entertainment", slug: "entertainment", labelAr: "ترفيه", labelEn: "Entertainment", icon: "🎭" },
];

export const PRICES = [
  { value: "", labelAr: "كل الأسعار", labelEn: "All Prices" },
  { value: "cheap", labelAr: "رخيص $", labelEn: "Budget $" },
  { value: "medium", labelAr: "متوسط $$", labelEn: "Mid $$" },
  { value: "expensive", labelAr: "فاخر $$$", labelEn: "Luxury $$$" },
];

export const PAGE_SIZE = 9;

export function categoryBySlug(slug) {
  if (!slug) return null;
  return CATEGORIES.find((c) => c.slug === slug) || null;
}
