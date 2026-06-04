import { useState, useEffect, useMemo, lazy, Suspense } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { usePreciseUserLocation } from "../hooks/usePreciseUserLocation.js";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { usePlaceFilter } from "../hooks/usePlaceFilter.js";
import { CATEGORIES, PRICES } from "../data/categories.js";
import { GOVERNORATE_OPTIONS, buildGoogleMapsPlaceUrl } from "../data/places.js";
const MapView = lazy(() => import("../components/MapView.jsx").then((m) => ({ default: m.MapView })));
import { directorySession } from "../utils/directorySession.js";
import { normalizeLatLngJordan } from "../utils/geo.js";
import { usePageMeta } from "../seo/usePageMeta.js";

export function MapPage() {
  const { lang, theme } = useSettings();
  const location = useLocation();
  const ar = lang === "ar";
  const t = T[theme];
  const [searchParams] = useSearchParams();

  usePageMeta({
    title: ar ? "الخريطة | دلّني" : "Map | Dallni",
    description: ar
      ? "خريطة أماكن في الأردن — تصفّح المطاعم والمقاهي والأنشطة حسب المحافظة والبحث."
      : "Map of places in Jordan — browse restaurants, cafés and activities by governorate and search.",
    canonicalPath: `${location.pathname}${location.search || ""}`,
  });

  const [catFilter, setCatFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [govFilter, setGovFilter] = useState(() => directorySession.loadGov() || "عمان");
  const [search, setSearch] = useState("");
  const userPin = usePreciseUserLocation();

  /** موقع من عنوان الصفحة: `/map?lat=31.95&lng=35.91` */
  const urlPin = useMemo(() => {
    const n = normalizeLatLngJordan(searchParams.get("lat"), searchParams.get("lng"));
    return n;
  }, [searchParams]);

  const urlAndGpsSame =
    userPin &&
    urlPin &&
    Math.abs(userPin.lat - urlPin.lat) < 1e-5 &&
    Math.abs(userPin.lng - urlPin.lng) < 1e-5;

  useEffect(() => {
    directorySession.saveGov(govFilter);
  }, [govFilter]);

  const places = usePlaceFilter({ categoryValue: catFilter, priceFilter, govFilter, search });

  return (
    <div
      style={{
        maxWidth: 1100,
        margin: "0 auto",
        padding: `24px max(14px, env(safe-area-inset-left, 0px)) 64px max(14px, env(safe-area-inset-right, 0px))`,
        boxSizing: "border-box",
        width: "100%",
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <h1
        style={{
          fontFamily: "'Cairo',sans-serif",
          fontSize: "clamp(1.4rem,4vw,2rem)",
          fontWeight: 900,
          color: t.text,
          marginBottom: 8,
        }}
      >
        🗺️ {ar ? "خريطة الأماكن" : "Places map"}
      </h1>
      <p style={{ color: t.muted, fontSize: "0.9rem", marginBottom: 20, lineHeight: 1.65 }}>
        {ar
          ? "اختر المحافظة أولاً، ثم صفِّ الفئة والسعر إن رغبت، واضغط على الدبوس للتفاصيل. يمكن مشاركة نقطة من الرابط: إضافة ?lat=…&lng=… إلى عنوان الصفحة."
          : "Choose a governorate first, then optional category and price — tap a pin for details. Share a point via URL: add ?lat=…&lng=… to this page’s address."}
      </p>

      <div className="map-filter-row" style={{ marginBottom: 16 }}>
        <select
          className="map-filter-select"
          value={catFilter}
          onChange={(e) => setCatFilter(e.target.value)}
          style={{
            height: 36,
            padding: "0 12px",
            borderRadius: 100,
            border: `1px solid ${t.border}`,
            background: t.surface,
            color: t.text,
            fontFamily: "'Cairo',sans-serif",
            fontSize: "0.78rem",
          }}
        >
          {CATEGORIES.map((c) => (
            <option key={c.slug} value={c.value}>
              {ar ? c.labelAr : c.labelEn}
            </option>
          ))}
        </select>
        <select
          className="map-filter-select"
          value={priceFilter}
          onChange={(e) => setPriceFilter(e.target.value)}
          style={{
            height: 36,
            padding: "0 12px",
            borderRadius: 100,
            border: `1px solid ${t.border}`,
            background: t.surface,
            color: t.text,
            fontFamily: "'Cairo',sans-serif",
            fontSize: "0.78rem",
          }}
        >
          {PRICES.map((p) => (
            <option key={p.value || "p"} value={p.value}>
              {ar ? p.labelAr : p.labelEn}
            </option>
          ))}
        </select>
        <select
          className="map-filter-select"
          value={govFilter}
          onChange={(e) => setGovFilter(e.target.value)}
          aria-label={ar ? "المحافظة" : "Governorate"}
          style={{
            height: 36,
            padding: "0 12px",
            borderRadius: 100,
            border: govFilter ? `1px solid ${t.border}` : "2px solid #00c896",
            background: t.surface,
            color: t.text,
            fontFamily: "'Cairo',sans-serif",
            fontSize: "0.78rem",
            boxShadow: govFilter ? "none" : "0 0 0 1px rgba(0,200,150,0.2)",
          }}
        >
          <option value="">{ar ? "— اختر المحافظة —" : "— Choose governorate —"}</option>
          {GOVERNORATE_OPTIONS.map((g) => (
            <option key={g.value} value={g.value}>
              {ar ? g.labelAr : g.labelEn}
            </option>
          ))}
        </select>
        <input
          className="map-filter-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={ar ? "بحث سريع..." : "Quick search..."}
          style={{
            flex: 1,
            minWidth: 160,
            height: 36,
            padding: "0 14px",
            borderRadius: 100,
            border: `1px solid ${t.border}`,
            background: t.surface,
            color: t.text,
            fontFamily: "'Cairo',sans-serif",
            fontSize: "0.8rem",
          }}
        />
      </div>

      {!govFilter ? (
        <div
          style={{
            textAlign: "center",
            padding: "48px 20px",
            background: t.surface,
            borderRadius: 16,
            border: `1px solid ${t.border}`,
            color: t.muted,
            fontFamily: "'Cairo',sans-serif",
            fontSize: "0.95rem",
            lineHeight: 1.65,
          }}
        >
          <div style={{ fontSize: "2.5rem", marginBottom: 10 }}>📍</div>
          {ar ? "اختر محافظة من القائمة لعرض الأماكن على الخريطة." : "Pick a governorate to show places on the map."}
        </div>
      ) : (
        <>
          {(userPin || urlPin) && (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
                marginBottom: 12,
                fontFamily: "'Cairo',sans-serif",
                fontSize: "0.85rem",
              }}
            >
              {urlAndGpsSame && userPin && buildGoogleMapsPlaceUrl(userPin.lat, userPin.lng) && (
                <a
                  href={buildGoogleMapsPlaceUrl(userPin.lat, userPin.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#1a73e8", fontWeight: 700 }}
                >
                  {ar ? "📍 فتح الموقع في Google Maps" : "📍 Open in Google Maps"}
                </a>
              )}
              {!urlAndGpsSame && userPin && buildGoogleMapsPlaceUrl(userPin.lat, userPin.lng) && (
                <a
                  href={buildGoogleMapsPlaceUrl(userPin.lat, userPin.lng)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: "#0284c7", fontWeight: 700 }}
                >
                  {ar ? "📍 فتح موقعي (GPS) في Google Maps" : "📍 Open my location (GPS) in Google Maps"}
                </a>
              )}
            </div>
          )}
          <Suspense
            fallback={
              <div
                style={{
                  minHeight: 280,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  borderRadius: 16,
                  border: `1px dashed ${t.border}`,
                  color: t.muted,
                  fontFamily: "'Cairo',sans-serif",
                  fontSize: "0.9rem",
                }}
              >
                {ar ? "جارٍ تحميل الخريطة…" : "Loading map…"}
              </div>
            }
          >
            <MapView places={places} lang={lang} theme={theme} userPin={userPin} urlPin={urlPin} />
          </Suspense>
        </>
      )}
    </div>
  );
}
