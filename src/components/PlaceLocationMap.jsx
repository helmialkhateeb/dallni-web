import { MapContainer, TileLayer, Marker } from "react-leaflet";
import L from "leaflet";
import { T } from "../theme.js";
import { normalizeLatLngJordan } from "../utils/geo.js";
import { MAP_TILE_ATTRIBUTION, MAP_TILE_URL, MAP_MAX_ZOOM } from "../utils/mapBasemap.js";
import { buildGoogleStaticMapImageUrl } from "../utils/googleStaticMapUrl.js";
import { LeafletInvalidateSize } from "./LeafletInvalidateSize.jsx";
import markerIconUrl from "leaflet/dist/images/marker-icon.png";
import markerIcon2xUrl from "leaflet/dist/images/marker-icon-2x.png";
import markerShadowUrl from "leaflet/dist/images/marker-shadow.png";

const icon = L.icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function isHttpUrl(s) {
  return typeof s === "string" && /^https?:\/\//i.test(s.trim());
}

export function PlaceLocationMap({
  lat,
  lng,
  theme,
  lang,
  approximate = false,
  /** نفس رابط زر «خرائط جوجل» في صفحة التفاصيل (فرع / رابط يدوي / إحداثيات) */
  openInGoogleMapsUrl = null,
}) {
  const ar = lang === "ar";
  const t = T[theme];
  const googleMapsKey =
    typeof import.meta.env?.VITE_GOOGLE_MAPS_API_KEY === "string"
      ? import.meta.env.VITE_GOOGLE_MAPS_API_KEY.trim()
      : "";
  const staticMapType =
    typeof import.meta.env?.VITE_GOOGLE_STATIC_MAP_TYPE === "string"
      ? import.meta.env.VITE_GOOGLE_STATIC_MAP_TYPE.trim()
      : "";
  const fixed = normalizeLatLngJordan(lat, lng);
  const nLat = fixed?.lat ?? Number(lat);
  const nLng = fixed?.lng ?? Number(lng);
  const pos = [nLat, nLng];
  const zoom = approximate ? 15 : 17;
  const minZ = approximate ? 11 : 12;
  const googleOpenHref = isHttpUrl(openInGoogleMapsUrl)
    ? openInGoogleMapsUrl.trim()
    : `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${nLat},${nLng}`)}`;
  /** إعادة إنشاء الخريطة عند كل تغيير إحداثي — يضمن تطابق الدبوس والمركز (فروع / بيانات) */
  const mapKey =
    Number.isFinite(nLat) && Number.isFinite(nLng)
      ? `p-${nLat.toFixed(6)}-${nLng.toFixed(6)}-${zoom}`
      : "p-empty";

  if (!Number.isFinite(nLat) || !Number.isFinite(nLng)) {
    return (
      <div style={{ marginBottom: 22 }}>
        <p style={{ fontSize: "0.88rem", color: t.muted, fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif" }}>
          {ar ? "لا تتوفر إحداثيات خريطة لهذا المكان." : "No map coordinates for this place."}
        </p>
      </div>
    );
  }

  return (
    <div style={{ marginBottom: 22 }}>
      <div
        style={{
          fontSize: "0.93rem",
          fontWeight: 800,
          color: t.text,
          fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
          marginBottom: 6,
        }}
      >
        🗺️ {ar ? "الموقع على الخريطة" : "Location on map"}
      </div>
      {approximate && (
        <p
          style={{
            fontSize: "0.78rem",
            lineHeight: 1.55,
            color: t.muted,
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            marginBottom: 10,
          }}
        >
          {ar
            ? "الدبوس تقريبي. للوصول الدقيق استخدم زر خرائط جوجل أسفل الصفحة."
            : "Pin is approximate. Use the Google Maps button below for exact directions."}
        </p>
      )}
      <div
        className="place-detail-map"
        style={{
          height: 320,
          width: "100%",
          minHeight: 260,
          borderRadius: 16,
          overflow: "hidden",
          border: `1px solid ${t.border}`,
          boxShadow: theme === "light" ? "0 6px 24px rgba(0,0,0,0.06)" : "none",
          position: "relative",
          zIndex: 2,
          isolation: "isolate",
        }}
      >
        {googleMapsKey ? (
          <a
            href={googleOpenHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{ display: "block", height: "100%", lineHeight: 0 }}
          >
            <img
              key={`gmimg-${nLat.toFixed(5)}-${nLng.toFixed(5)}-${zoom}-${googleOpenHref.slice(0, 48)}`}
              src={buildGoogleStaticMapImageUrl({
                lat: nLat,
                lng: nLng,
                zoom,
                width: 640,
                height: 320,
                mapType: staticMapType || undefined,
                apiKey: googleMapsKey,
              })}
              alt=""
              width={640}
              height={320}
              decoding="async"
              fetchPriority="low"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                display: "block",
              }}
            />
          </a>
        ) : (
          <div style={{ position: "relative", height: "100%", width: "100%" }}>
            <MapContainer
              key={mapKey}
              center={pos}
              zoom={zoom}
              minZoom={minZ}
              maxZoom={MAP_MAX_ZOOM}
              scrollWheelZoom={false}
              zoomSnap={0.25}
              style={{ height: "100%", width: "100%" }}
            >
              <LeafletInvalidateSize />
              <TileLayer attribution={MAP_TILE_ATTRIBUTION} url={MAP_TILE_URL} maxZoom={MAP_MAX_ZOOM} />
              <Marker key={mapKey} position={pos} icon={icon} />
            </MapContainer>
            <a
              href={googleOpenHref}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                position: "absolute",
                bottom: 10,
                [ar ? "left" : "right"]: 10,
                zIndex: 1000,
                padding: "6px 11px",
                borderRadius: 10,
                background: "rgba(14,17,23,0.82)",
                color: "#fff",
                fontSize: "0.72rem",
                fontWeight: 800,
                textDecoration: "none",
                fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              {ar ? "خرائط Google" : "Google Maps"}
            </a>
          </div>
        )}
      </div>
      {googleMapsKey && (
        <p
          style={{
            fontSize: "0.72rem",
            color: t.muted,
            marginTop: 8,
            marginBottom: 0,
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
          }}
        >
          {ar
            ? "صورة من خرائط Google — اضغط الصورة لفتح الموقع في التطبيق."
            : "Google Maps image — tap the map to open in Google Maps."}
        </p>
      )}
    </div>
  );
}
