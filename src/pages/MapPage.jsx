import { useState, useEffect } from "react";
import { usePreciseUserLocation } from "../hooks/usePreciseUserLocation.js";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { usePlaceFilter } from "../hooks/usePlaceFilter.js";
import { CATEGORIES, PRICES } from "../data/categories.js";
import { GOVERNORATE_OPTIONS } from "../data/places.js";
import { MapView } from "../components/MapView.jsx";
import { directorySession } from "../utils/directorySession.js";

export function MapPage() {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];

  const [catFilter, setCatFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [govFilter, setGovFilter] = useState(() => directorySession.loadGov() || "عمان");
  const [search, setSearch] = useState("");
  const userPin = usePreciseUserLocation();

  useEffect(() => {
    directorySession.saveGov(govFilter);
  }, [govFilter]);

  const places = usePlaceFilter({ categoryValue: catFilter, priceFilter, govFilter, search });

  return (
    <div style={{ maxWidth: 1100, margin: "0 auto", padding: "24px 16px 64px" }} dir={ar ? "rtl" : "ltr"}>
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
          ? "اختر المحافظة أولاً، ثم صفِّ الفئة والسعر إن رغبت، واضغط على الدبوس للتفاصيل."
          : "Choose a governorate first, then optional category and price — tap a pin for details."}
      </p>

      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 16, alignItems: "center" }}>
        <select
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
        <MapView places={places} lang={lang} theme={theme} userPin={userPin} />
      )}
    </div>
  );
}
