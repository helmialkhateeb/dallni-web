import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker, Circle } from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";
import { T } from "../theme.js";
import { buildGoogleMapsDestinationUrl, formatGovernorateLabel } from "../data/places.js";
import { JORDAN_BOUNDS_SW, JORDAN_BOUNDS_NE } from "../utils/geo.js";
import { LeafletInvalidateSize } from "./LeafletInvalidateSize.jsx";
import markerIconUrl from "leaflet/dist/images/marker-icon.png";
import markerIcon2xUrl from "leaflet/dist/images/marker-icon-2x.png";
import markerShadowUrl from "leaflet/dist/images/marker-shadow.png";

const jordanBounds = L.latLngBounds(JORDAN_BOUNDS_SW, JORDAN_BOUNDS_NE);

function FitBounds({ places, userPin }) {
  const map = useMap();
  useEffect(() => {
    const pts = places.map((p) => [p.lat, p.lng]);
    if (userPin?.lat != null && userPin?.lng != null) {
      pts.push([userPin.lat, userPin.lng]);
    }
    if (!pts.length) return;

    if (pts.length === 1) {
      const onlyUser = userPin && places.length === 0;
      map.setView(pts[0], onlyUser ? 13 : 15);
      return;
    }

    const b = L.latLngBounds(pts);
    const n = places.length;
    let maxZoom = 11;
    if (userPin) maxZoom = 14;
    if (n === 1) maxZoom = Math.max(maxZoom, 16);
    else if (n <= 4) maxZoom = Math.max(maxZoom, 14);
    else if (n <= 12) maxZoom = Math.max(maxZoom, 13);
    map.fitBounds(b, { padding: [36, 36], maxZoom });
  }, [map, places, userPin]);
  return null;
}

function placeMapsHref(p) {
  const raw = p?.googleMapsUrl;
  if (typeof raw === "string" && /^https?:\/\//i.test(raw.trim())) return raw.trim();
  return buildGoogleMapsDestinationUrl(p);
}

const icon = L.icon({
  iconUrl: markerIconUrl,
  iconRetinaUrl: markerIcon2xUrl,
  shadowUrl: markerShadowUrl,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export function MapView({ places, lang, theme, height = "min(70vh, 560px)", userPin = null }) {
  const ar = lang === "ar";
  const t = T[theme];
  const center = [31.963158, 35.930359];
  const placesOk = useMemo(
    () => places.filter((p) => Number.isFinite(Number(p.lat)) && Number.isFinite(Number(p.lng))),
    [places]
  );

  return (
    <div
      style={{
        height,
        width: "100%",
        borderRadius: 16,
        overflow: "hidden",
        border: `1px solid ${t.border}`,
        boxShadow: theme === "light" ? "0 8px 32px rgba(0,0,0,0.08)" : "none",
      }}
    >
      <MapContainer
        center={center}
        zoom={8}
        minZoom={7}
        maxBounds={jordanBounds}
        maxBoundsViscosity={0.85}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <LeafletInvalidateSize />
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/">OSM</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {userPin && (
          <>
            {userPin.accuracy != null && userPin.accuracy > 8 && Number.isFinite(userPin.accuracy) && (
              <Circle
                center={[userPin.lat, userPin.lng]}
                radius={Math.min(userPin.accuracy, 2500)}
                pathOptions={{
                  color: "#38bdf8",
                  fillColor: "#38bdf8",
                  fillOpacity: 0.12,
                  weight: 1,
                  opacity: 0.55,
                }}
              />
            )}
            <CircleMarker
              center={[userPin.lat, userPin.lng]}
              radius={11}
              pathOptions={{
                color: "#0284c7",
                fillColor: "#38bdf8",
                fillOpacity: 0.4,
                weight: 2,
              }}
            />
          </>
        )}
        <FitBounds places={placesOk} userPin={userPin} />
        {placesOk.map((p) => {
          const gmaps = placeMapsHref(p);
          const popupImg = typeof p.image === "string" && p.image.trim() ? p.image.trim() : null;
          return (
            <Marker key={p.id} position={[p.lat, p.lng]} icon={icon}>
              <Popup>
                <div
                  style={{ minWidth: 150, fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif" }}
                  dir={ar ? "rtl" : "ltr"}
                >
                  {popupImg && (
                    <img
                      src={popupImg}
                      alt=""
                      width={220}
                      height={120}
                      loading="lazy"
                      decoding="async"
                      style={{
                        width: "100%",
                        height: 112,
                        objectFit: "cover",
                        borderRadius: 10,
                        marginBottom: 8,
                        display: "block",
                      }}
                    />
                  )}
                  <strong>{ar ? p.nameAr : p.name}</strong>
                  <div style={{ fontSize: 12, marginTop: 4, color: "#555" }}>
                    {ar ? p.area : formatGovernorateLabel(lang, p.governorate)}
                  </div>
                  <div style={{ display: "flex", flexDirection: "column", gap: 6, marginTop: 8 }}>
                    <Link to={`/place/${p.id}`} style={{ color: "#00a87e", fontWeight: 700, fontSize: 13 }}>
                      {ar ? "التفاصيل" : "Details"}
                    </Link>
                    {gmaps && (
                      <a
                        href={gmaps}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ color: "#1a73e8", fontWeight: 700, fontSize: 13 }}
                      >
                        {ar ? "الاتجاهات في خرائط Google" : "Directions in Google Maps"}
                      </a>
                    )}
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}
