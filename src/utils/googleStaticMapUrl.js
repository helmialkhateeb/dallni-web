/**
 * رابط صورة Google Static Maps (يجب تفعيل Maps Static API للمفتاح).
 * @see https://developers.google.com/maps/documentation/maps-static/start
 */
const ALLOWED_TYPES = new Set(["roadmap", "satellite", "hybrid", "terrain"]);

export function buildGoogleStaticMapImageUrl({
  lat,
  lng,
  zoom,
  width = 640,
  height = 280,
  mapType,
  apiKey,
}) {
  const w = Math.min(640, Math.max(1, Math.round(Number(width)) || 640));
  const h = Math.min(640, Math.max(1, Math.round(Number(height)) || 280));
  const type =
    typeof mapType === "string" && ALLOWED_TYPES.has(mapType) ? mapType : "hybrid";
  const params = new URLSearchParams({
    center: `${lat},${lng}`,
    zoom: String(zoom),
    size: `${w}x${h}`,
    scale: "2",
    maptype: type,
    markers: `color:0xE53935|${lat},${lng}`,
    key: apiKey,
  });
  return `https://maps.googleapis.com/maps/api/staticmap?${params.toString()}`;
}
