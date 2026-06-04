import "leaflet/dist/leaflet.css";
import { useEffect, useMemo } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap, CircleMarker, Circle } from "react-leaflet";
import L from "leaflet";
import { Link } from "react-router-dom";
import { T } from "../theme.js";
import { buildGoogleMapsDestinationUrl, buildGoogleMapsPlaceUrl, formatGovernorateLabel } from "../data/places.js";
import { JORDAN_BOUNDS_SW, JORDAN_BOUNDS_NE } from "../utils/geo.js";
import { MAP_TILE_ATTRIBUTION, MAP_TILE_URL, MAP_MAX_ZOOM } from "../utils/mapBasemap.js";
import { LeafletInvalidateSize } from "./LeafletInvalidateSize.jsx";
import markerIconUrl from "leaflet/dist/images/marker-icon.png";
import markerIcon2xUrl from "leaflet/dist/images/marker-icon-2x.png";
import markerShadowUrl from "leaflet/dist/images/marker-shadow.png";

const jordanBounds = L.latLngBounds(JORDAN_BOUNDS_SW, JORDAN_BOUNDS_NE);

function sameLatLng(a, b) {
  if (!a || !b) return false;
  return Math.abs(a.lat - b.lat) < 1e-5 && Math.abs(a.lng - b.lng) < 1e-5;
}

function FitBounds({ places, userPin, urlPin }) {
  const map = useMap();
  useEffect(() => {
    const pts = places.map((p) => [p.lat, p.lng]);
    if (userPin?.lat != null && userPin?.lng != null) {
      pts.push([userPin.lat, userPin.lng]);
    }
    if (urlPin?.lat != null && urlPin?.lng != null && !sameLatLng(urlPin, userPin)) {
      pts.push([urlPin.lat, urlPin.lng]);
    }
    if (!pts.length) return;

    if (pts.length === 1) {
      const onlyUserGps = userPin && places.length === 0 && !urlPin;
      map.setView(pts[0], onlyUserGps ? 15 : 17);
      return;
    }

    const b = L.latLngBounds(pts);
    const n = places.length;
    let maxZoom = 12;
    if (userPin || urlPin) maxZoom = 16;
    if (n === 1) maxZoom = Math.max(maxZoom, 18);
    else if (n <= 4) maxZoom = Math.max(maxZoom, 15);
    else if (n <= 12) maxZoom = Math.max(maxZoom, 14);
    map.fitBounds(b, { padding: [28, 28], maxZoom: Math.min(maxZoom, MAP_MAX_ZOOM) });
  }, [map, places, userPin, urlPin]);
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

/** `urlPin`: إحداثيات من شريط العنوان `?lat=&lng=` تُعرض كدبوس وترتب عليها الإطار. */
export function MapView({ places, lang, theme, height = "min(78vh, 680px)", userPin = null, urlPin = null }) {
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
        maxZoom={MAP_MAX_ZOOM}
        maxBounds={jordanBounds}
        maxBoundsViscosity={0.85}
        scrollWheelZoom
        zoomSnap={0.25}
        style={{ height: "100%", width: "100%" }}
      >
        <LeafletInvalidateSize />
        <TileLayer attribution={MAP_TILE_ATTRIBUTION} url={MAP_TILE_URL} maxZoom={MAP_MAX_ZOOM} />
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
        {urlPin && !sameLatLng(urlPin, userPin) && (
          <CircleMarker
            center={[urlPin.lat, urlPin.lng]}
            radius={12}
            pathOptions={{
              color: "#c2410c",
              fillColor: "#fb923c",
              fillOpacity: 0.55,
              weight: 2,
            }}
          >
            <Popup>
              <div style={{ fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif", fontSize: 13 }} dir={ar ? "rtl" : "ltr"}>
                <div style={{ marginBottom: 6 }}>{ar ? "موقع من الرابط" : "Location from link"}</div>
                {buildGoogleMapsPlaceUrl(urlPin.lat, urlPin.lng) && (
                  <a
                    href={buildGoogleMapsPlaceUrl(urlPin.lat, urlPin.lng)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ color: "#1a73e8", fontWeight: 700 }}
                  >
                    Google Maps
                  </a>
                )}
              </div>
            </Popup>
          </CircleMarker>
        )}
        <FitBounds places={placesOk} userPin={userPin} urlPin={urlPin} />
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
