/** مرجع تقريبي لوسط عمان — يُستخدم إذا رفض المستخدم مشاركة الموقع */
export const AMMAN_CENTER = { lat: 31.9539, lng: 35.9106 };

/**
 * طلب موقع دقيق: GPS عالي، بدون إحداثيات مخزّنة قديمة، مهلة طويلة لالتقاط القمر الصناعي.
 * يُستخدم مع getCurrentPosition / watchPosition.
 */
export const PRECISE_GEO_OPTIONS = Object.freeze({
  enableHighAccuracy: true,
  maximumAge: 0,
  timeout: 120000,
});

/**
 * حدود تقريبية للمملكة الأردنية الهاشمية (زوايا جنوب-غرب وشمال-شرق).
 * تُستخدم مع Leaflet `maxBounds` لمنع سحب الخريطة خارج الأردن.
 */
export const JORDAN_BOUNDS_SW = [29.18, 34.88];
export const JORDAN_BOUNDS_NE = [33.42, 39.32];

/** نطاق تقريبي للأردن — لاكتشاف lat/lng المعكوسة في البيانات */
const J_LAT_MIN = 29.0;
const J_LAT_MAX = 33.85;
const J_LNG_MIN = 34.35;
const J_LNG_MAX = 39.95;

/**
 * يحوّل lat/lng لأرقام، ويعكسهما إذا بدا أن الحقلين مبدّلين (شائع في ملفات CSV/يدوية).
 * @returns {{ lat: number, lng: number } | null}
 */
export function normalizeLatLngJordan(lat, lng) {
  const a = Number(lat);
  const b = Number(lng);
  if (!Number.isFinite(a) || !Number.isFinite(b)) return null;
  const orderOk =
    a >= J_LAT_MIN && a <= J_LAT_MAX && b >= J_LNG_MIN && b <= J_LNG_MAX;
  const swappedOk =
    b >= J_LAT_MIN && b <= J_LAT_MAX && a >= J_LNG_MIN && a <= J_LNG_MAX;
  if (orderOk) return { lat: a, lng: b };
  if (swappedOk) return { lat: b, lng: a };
  return { lat: a, lng: b };
}

export function haversineKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * مسافة أدق إلى المكان: تُحسب إلى أقرب نقطة متاحة (الإحداثي الرئيسي أو أي فرع بإحداثيات).
 * @param {number} fromLat
 * @param {number} fromLng
 * @param {object} place
 */
export function distanceKmToPlace(fromLat, fromLng, place) {
  const src = normalizeLatLngJordan(fromLat, fromLng);
  if (!src || !place) return Infinity;

  const points = [];
  const main = normalizeLatLngJordan(place.lat, place.lng);
  if (main) points.push(main);

  if (Array.isArray(place.branches)) {
    for (const b of place.branches) {
      if (b && typeof b === "object") {
        const p = normalizeLatLngJordan(b.lat, b.lng);
        if (p) points.push(p);
      }
    }
  }

  if (!points.length) return Infinity;

  let best = Infinity;
  for (const p of points) {
    const d = haversineKm(src.lat, src.lng, p.lat, p.lng);
    if (d < best) best = d;
  }
  return best;
}
