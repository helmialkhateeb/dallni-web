import { buildGoogleStaticMapImageUrl } from "./googleStaticMapUrl.js";

function mapsApiKey() {
  const v = import.meta.env?.VITE_GOOGLE_MAPS_API_KEY;
  return typeof v === "string" ? v.trim() : "";
}

function staticMapTypeFromEnv() {
  const v = import.meta.env?.VITE_GOOGLE_STATIC_MAP_TYPE;
  if (typeof v !== "string" || !v.trim()) return undefined;
  return v.trim();
}

/**
 * صورة رأس البطاقة / المربع الجانبي: لقطة Google Static عند وجود المفتاح، وإلا `place.image`.
 * @param {"banner"|"square"} shape — banner ≈ 640×240، square للبطاقة المضغوطة
 */
export function placeListHeroImage(place, shape) {
  const key = mapsApiKey();
  const lat = Number(place?.lat);
  const lng = Number(place?.lng);
  if (key && Number.isFinite(lat) && Number.isFinite(lng)) {
    const mapType = staticMapTypeFromEnv();
    if (shape === "square") {
      return buildGoogleStaticMapImageUrl({
        lat,
        lng,
        zoom: 14,
        width: 400,
        height: 400,
        mapType,
        apiKey: key,
      });
    }
    return buildGoogleStaticMapImageUrl({
      lat,
      lng,
      zoom: 15,
      width: 640,
      height: 240,
      mapType,
      apiKey: key,
    });
  }
  const img = place?.image;
  if (typeof img === "string" && img.trim()) return img.trim();
  return null;
}
