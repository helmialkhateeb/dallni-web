import { PLACES } from "../data/places.js";
import { distanceKmToPlace } from "../utils/geo.js";

/** أسماء مجموعات Firestore المقترحة */
export const FIRESTORE = {
  places: "places",
  users: "users",
  reviews: "reviews",
  offers: "offers",
};

/**
 * شكل مستند `places` في Firestore (مرجع). التطبيق يخزّن اليوم حقولاً إضافية مثل nameAr.
 * @typedef {object} FirestorePlaceDoc
 * @property {string} id
 * @property {string} name
 * @property {string} category
 * @property {string} description
 * @property {{ city: string, lat: number, lng: number }} location
 * @property {"cheap"|"medium"|"expensive"} price_level
 * @property {string[]} tags
 * @property {number} rating
 * @property {number} reviews_count
 * @property {string[]} images
 * @property {string[]} videos
 * @property {boolean} [is_featured]
 * @property {object|Date|null} [created_at] Firestore Timestamp أو Date
 */

/** مطابقة ?price=low مع cheap في البيانات الحالية */
const PRICE_QUERY = { low: "cheap", mid: "medium", high: "expensive" };

function normalizePrice(price) {
  if (price == null || price === "") return "";
  return PRICE_QUERY[price] ?? price;
}

/**
 * GET /places — نسخة محلية (لاحقًا: استدعاء Cloud Function أو Firestore مباشرة).
 * @param {{ category?: string, price?: string, sort?: "popular" }} [q]
 */
export function listPlaces(q = {}) {
  let list = [...PLACES];
  if (q.category) list = list.filter((p) => p.category === q.category);
  const pr = normalizePrice(q.price);
  if (pr) list = list.filter((p) => p.priceRange === pr);
  if (q.sort === "popular") {
    list.sort(
      (a, b) =>
        (b.reviewCount || 0) - (a.reviewCount || 0) || (b.rating || 0) - (a.rating || 0)
    );
  }
  return list;
}

/**
 * GET /places/near?lat=&lng=
 * @param {number} lat
 * @param {number} lng
 * @param {{ maxKm?: number }} [opts]
 */
export function listPlacesNear(lat, lng, opts = {}) {
  const { maxKm } = opts;
  const withD = PLACES.map((p) => ({
    p,
    d: distanceKmToPlace(lat, lng, p),
  }))
    .filter(({ d }) => maxKm == null || d <= maxKm)
    .sort((a, b) => a.d - b.d);
  return withD.map(({ p }) => p);
}

/**
 * GET /places/random — اختيار عشوائي من قائمة ممرَّرة (مثلاً بعد فلتر المحافظة في الواجهة).
 * @param {typeof PLACES} pool
 */
export function pickRandomPlace(pool) {
  if (!pool?.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

/**
 * تحويل صف العرض الحالي إلى شكل قريب من مستند Firestore (للتصدير أو المزامنة لاحقًا).
 * @param {object} p صف من `PLACES` بعد `row()`
 */
export function appPlaceToFirestoreShape(p) {
  return {
    id: String(p.id),
    name: p.name,
    name_ar: p.nameAr,
    category: p.category,
    description: p.description,
    description_ar: p.descriptionAr,
    location: {
      city: p.governorate,
      area: p.area,
      lat: p.lat,
      lng: p.lng,
    },
    price_level: p.priceRange,
    tags: p.tags ?? [],
    rating: p.rating,
    reviews_count: p.reviewCount ?? 0,
    images: p.image ? [p.image] : [],
    videos: [],
    is_featured: Boolean(p.is_featured),
    created_at: p.created_at ?? null,
  };
}
