import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate, useLocation, useSearchParams, Link } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useFavorites } from "../hooks/useFavorites.js";
import { usePlaceFilter } from "../hooks/usePlaceFilter.js";
import { CATEGORIES, PRICES, PAGE_SIZE, categoryBySlug } from "../data/categories.js";
import { GOVERNORATE_OPTIONS, formatGovernorateLabel } from "../data/places.js";
import { PLACE_FEATURE_DEFS } from "../data/placeFeatures.js";
import { pickWeeklyMissionPlace, weeklyMissionLabel } from "../utils/weeklyMission.js";
import { PlaceCard } from "../components/PlaceCard.jsx";
import { PlaceCardCompact } from "../components/PlaceCardCompact.jsx";
import { Pagination } from "../components/Pagination.jsx";
import { toAr } from "../utils/format.js";
import {
  AMMAN_CENTER,
  distanceKmToPlace,
  PRECISE_GEO_OPTIONS,
} from "../utils/geo.js";
import { directorySession } from "../utils/directorySession.js";
import { RandomPlaceQuizModal } from "../components/RandomPlaceQuizModal.jsx";

/** «قريب مني» في شريط عائم فوق التبويب السفلي — لا تُضمَّن هنا حتى لا تختفي أسفل الصفحة */
const SORT_OPTIONS = [
  { mode: "top", ar: "الأعلى تقييماً ⭐", en: "Top rated ⭐" },
  { mode: "trending", ar: "الأكثر رواجاً 🔥", en: "Trending 🔥" },
];

export function PlaceDirectory({ categorySlug, page: pageNum, embedded = false, listBasePath: listBasePathProp = null }) {
  const { lang, theme } = useSettings();
  const { user, token, isAuthed } = useAuth();
  const { toggle, isFav, ids } = useFavorites(user, token);
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const navigate = useNavigate();
  const loc = useLocation();
  const [searchParams] = useSearchParams();

  const catMeta = categoryBySlug(categorySlug || "all");
  const lockedCategory = catMeta.value;

  const [priceFilter, setPriceFilter] = useState(() => directorySession.loadPrice());
  const [govFilter, setGovFilter] = useState(() => directorySession.loadGov() || "عمان");
  const [search, setSearch] = useState(() => directorySession.loadSearch());
  const [favoritesOnly, setFavoritesOnly] = useState(() => directorySession.loadFavOnly());
  const [sortMode, setSortMode] = useState(() => directorySession.loadSort());
  const [featureFilterIds, setFeatureFilterIds] = useState(() => directorySession.loadFeatures());
  const [quizOpen, setQuizOpen] = useState(false);
  const [userGeo, setUserGeo] = useState(null);
  const [geoResolved, setGeoResolved] = useState(false);
  /** لمسافات شرائط «قريب منك» حتى بدون تفعيل وضع الترتيب القريب */
  const [stripGeo, setStripGeo] = useState(null);
  const sortModeRef = useRef(sortMode);

  /** دمج موقع المراقبة مع القراءة السريعة حتى لا نعتمد وسط عمان قبل وصول الإحداثيات */
  const effectiveGeo = useMemo(() => {
    if (userGeo != null && Number.isFinite(userGeo.lat) && Number.isFinite(userGeo.lng)) return userGeo;
    if (stripGeo != null && Number.isFinite(stripGeo.lat) && Number.isFinite(stripGeo.lng)) return stripGeo;
    return null;
  }, [userGeo, stripGeo]);

  const basePath =
    listBasePathProp ??
    (categorySlug && categorySlug !== "all" ? `/cat/${categorySlug}` : "/");

  /** في وضع المفضلة: لا نطبّق فلتر السعر حتى تظهر كل الأماكن المحفوظة */
  const basePlaces = usePlaceFilter({
    categoryValue: lockedCategory,
    priceFilter: favoritesOnly ? "" : priceFilter,
    govFilter,
    search,
    featureIds: favoritesOnly ? [] : featureFilterIds,
  });

  const places = favoritesOnly ? basePlaces.filter((p) => ids.has(p.id)) : basePlaces;

  /** افتراضي: تجميع محافظة + منطقة ثم ترتيب فرعي. وضع «قريب مني»: ترتيب عالمي حسب المسافة من موقعك (أو وسط عمان إن تعذّر الموقع). */
  const orderedPlaces = useMemo(() => {
    const list = [...places];
    const byGovArea = (a, b) => {
      const g = a.governorate.localeCompare(b.governorate, "ar");
      if (g !== 0) return g;
      return (a.area || "").localeCompare(b.area || "", "ar");
    };
    const ref = sortMode === "nearby" ? effectiveGeo ?? AMMAN_CENTER : null;
    const dist = ref ? (p) => distanceKmToPlace(ref.lat, ref.lng, p) : () => 0;
    const bySort = (a, b) => {
      if (sortMode === "top") {
        return (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0);
      }
      if (sortMode === "trending") {
        const trendScore = (p) => {
          const r = Number(p.rating) || 0;
          const n = Number(p.reviewCount) || 0;
          return r * Math.log10(n + 10) + n / 25000;
        };
        return trendScore(b) - trendScore(a) || (b.rating || 0) - (a.rating || 0);
      }
      if (sortMode === "nearby") {
        return dist(a) - dist(b) || (b.rating || 0) - (a.rating || 0);
      }
      const na = ar ? a.nameAr : a.name;
      const nb = ar ? b.nameAr : b.name;
      return na.localeCompare(nb, ar ? "ar" : "en");
    };
    if (sortMode === "nearby") {
      list.sort(bySort);
    } else {
      list.sort((a, b) => {
        const c = byGovArea(a, b);
        if (c !== 0) return c;
        return bySort(a, b);
      });
    }
    return list;
  }, [places, sortMode, effectiveGeo, ar]);

  const distanceRef = sortMode === "nearby" ? effectiveGeo ?? AMMAN_CENTER : null;

  useEffect(() => {
    if (!govFilter) return;
    if (typeof navigator === "undefined" || !navigator.geolocation?.getCurrentPosition) return;
    navigator.geolocation.getCurrentPosition(
      (pos) =>
        setStripGeo({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        }),
      () => setStripGeo(null),
      PRECISE_GEO_OPTIONS
    );
  }, [govFilter]);

  const stripRef = effectiveGeo ?? AMMAN_CENTER;

  const nearbyStripPlaces = useMemo(() => {
    if (!places.length || favoritesOnly) return [];
    const dist = (p) => distanceKmToPlace(stripRef.lat, stripRef.lng, p);
    return [...places].sort((a, b) => dist(a) - dist(b)).slice(0, 10);
  }, [places, stripRef.lat, stripRef.lng, favoritesOnly]);

  const trendingStripPlaces = useMemo(() => {
    if (!places.length || favoritesOnly) return [];
    const trendScore = (p) => {
      const r = Number(p.rating) || 0;
      const n = Number(p.reviewCount) || 0;
      return r * Math.log10(n + 10) + n / 25000;
    };
    return [...places].sort((a, b) => trendScore(b) - trendScore(a)).slice(0, 10);
  }, [places, favoritesOnly]);

  const weeklyMissionPlace = useMemo(
    () => (govFilter && !favoritesOnly && places.length ? pickWeeklyMissionPlace(places) : null),
    [govFilter, favoritesOnly, places],
  );

  const totalPages = Math.max(1, Math.ceil(orderedPlaces.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, pageNum || 1), totalPages);
  const slice = orderedPlaces.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => {
    const prev = sortModeRef.current;
    sortModeRef.current = sortMode;
    if (prev !== sortMode && pageNum > 1) {
      navigate(basePath, { replace: true });
    }
  }, [sortMode, pageNum, navigate, basePath]);

  useEffect(() => {
    if (!isAuthed) setFavoritesOnly(false);
  }, [isAuthed]);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q) setSearch(q);
  }, [searchParams]);

  useEffect(() => {
    directorySession.saveGov(govFilter);
  }, [govFilter]);
  useEffect(() => {
    directorySession.savePrice(priceFilter);
  }, [priceFilter]);
  useEffect(() => {
    directorySession.saveSearch(search);
  }, [search]);
  useEffect(() => {
    directorySession.saveSort(sortMode);
  }, [sortMode]);
  useEffect(() => {
    directorySession.saveFavOnly(favoritesOnly);
  }, [favoritesOnly]);
  useEffect(() => {
    directorySession.saveFeatures(featureFilterIds);
  }, [featureFilterIds]);

  useEffect(() => {
    if (!govFilter) setSortMode("");
  }, [govFilter]);

  /** أثناء «قريب مني»: متابعة الموقع وتحديث الترتيب عند التحريك أو تحسين الدقة */
  useEffect(() => {
    if (sortMode !== "nearby") {
      setGeoResolved(false);
      return;
    }
    setGeoResolved(false);
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setUserGeo(null);
      setGeoResolved(true);
      return;
    }
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setGeoResolved(true);
        setUserGeo({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
      },
      (err) => {
        setGeoResolved(true);
        if (err?.code === 1) setUserGeo(null);
      },
      PRECISE_GEO_OPTIONS
    );
    return () => {
      navigator.geolocation.clearWatch(watchId);
    };
  }, [sortMode]);

  const activeCategorySlug =
    categorySlug && categorySlug !== "all" ? categorySlug : "all";

  const isDiscoverHome = !lockedCategory && activeCategorySlug === "all";
  const title = isDiscoverHome
    ? ar
      ? "اكتشف الأردن"
      : "Discover Jordan"
    : lockedCategory && catMeta.slug !== "all"
      ? ar
        ? catMeta.labelAr
        : catMeta.labelEn
      : ar
        ? "كل الأماكن"
        : "All places";

  const handleQuickSort = (mode) => {
    if (mode === "nearby") {
      if (sortMode === "nearby") {
        setSortMode("");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.geolocation?.getCurrentPosition) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
            setUserGeo(next);
            setStripGeo(next);
          },
          () => {},
          PRECISE_GEO_OPTIONS
        );
      }
      setSortMode("nearby");
      return;
    }
    setSortMode((c) => (c === mode ? "" : mode));
  };

  const toggleFeature = (id) => {
    setFeatureFilterIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div
      id={embedded ? "browse" : undefined}
      style={{ background: t.bg, minHeight: "100vh", color: t.text, fontFamily: "'Outfit',sans-serif" }}
      dir={ar ? "rtl" : "ltr"}
    >
      {!embedded && (
      <section style={{ position: "relative", padding: "36px 20px 28px", textAlign: "center", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 70% 55% at 50% 0%,${isDark ? "rgba(0,200,150,0.1)" : "rgba(0,200,150,0.06)"} 0%,transparent 70%)`,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            background: "rgba(0,200,150,0.09)",
            border: "1px solid rgba(0,200,150,0.26)",
            color: "#00c896",
            fontSize: "0.72rem",
            fontWeight: 600,
            letterSpacing: "0.09em",
            textTransform: "uppercase",
            padding: "7px 18px",
            borderRadius: 100,
            marginBottom: 16,
          }}
        >
          🇯🇴 {ar ? "دلّني في الأردن" : "Dallni in Jordan"}
        </div>
        <h1
          style={{
            fontFamily: "'Cairo',sans-serif",
            fontSize: "clamp(1.6rem,5vw,2.6rem)",
            fontWeight: 900,
            lineHeight: 1.15,
            letterSpacing: "-0.03em",
            marginBottom: 10,
            color: t.text,
          }}
        >
          {title}
        </h1>
        <p style={{ fontSize: "0.88rem", color: t.muted, maxWidth: 420, margin: "0 auto 20px", lineHeight: 1.6 }}>
          {isDiscoverHome
            ? ar
              ? "أماكن مميزة من كافيهات، مطاعم، طبيعة وفعاليات — فلاتر واقتراحات قريبة منك."
              : "Curated cafés, restaurants, nature & spots across Jordan — filters and picks near you."
            : sortMode === "nearby"
              ? ar
                ? "الترتيب حسب البُعد عن موقعك عند تفعيل «قريب مني»."
                : "Order by distance when «Nearby» is on."
              : ar
                ? "صفِّ حسب الفئة والسعر والبحث، أو الترتيب السريع أدناه."
                : "Filter by category, price, and search — or use quick sort below."}
        </p>

        <div
          className="search-box"
          style={{
            maxWidth: 640,
            margin: "0 auto",
            background: t.surface,
            border: `1px solid ${t.border2}`,
            borderRadius: 19,
            padding: "10px 14px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            boxShadow: isDark ? "0 18px 52px rgba(0,0,0,0.28)" : "0 6px 28px rgba(0,0,0,0.09)",
          }}
        >
          <span style={{ fontSize: "1.1rem" }}>🔍</span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              ar
                ? "اكتب شو بدك: هادئ للدراسة، رووف، عائلي، قهوة سبيشالتي..."
                : "What you want: quiet study, rooftop, family, specialty coffee..."
            }
            dir={ar ? "rtl" : "ltr"}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              outline: "none",
              color: t.text,
              fontFamily: "'Cairo',sans-serif",
              fontSize: "0.95rem",
              fontWeight: 500,
            }}
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              style={{ background: "none", border: "none", color: t.muted, cursor: "pointer", fontSize: "0.85rem" }}
            >
              ✕
            </button>
          )}
        </div>

        <div className="h-scroll" style={{ maxWidth: 640, margin: "0 auto 8px", justifyContent: "center" }}>
          {CATEGORIES.map((c) => {
            const selected = c.slug === activeCategorySlug;
            return (
              <button
                key={c.slug}
                type="button"
                className="chip"
                onClick={() => navigate(c.slug === "all" ? "/" : `/cat/${c.slug}`)}
                style={{
                  flex: "0 0 auto",
                  padding: "9px 16px",
                  borderRadius: 100,
                  border: selected ? "none" : `1px solid ${t.border}`,
                  fontSize: "0.78rem",
                  fontWeight: selected ? 800 : 600,
                  cursor: "pointer",
                  background: selected ? "#00c896" : t.surface,
                  color: selected ? "#0b0e17" : t.muted,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontFamily: "'Cairo',sans-serif",
                  boxShadow: selected ? "0 4px 16px rgba(0,200,150,0.35)" : "none",
                }}
              >
                <span>{c.icon}</span>
                <span>{ar ? c.labelAr : c.labelEn}</span>
              </button>
            );
          })}
        </div>
      </section>
      )}

      <div
        style={{
          position: "sticky",
          top: embedded ? 0 : 58,
          zIndex: 80,
          background: t.filterBg,
          backdropFilter: "blur(20px)",
          borderBottom: `1px solid ${t.border}`,
          padding: "10px 16px",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <button
              type="button"
              onClick={() => {
                if (!isAuthed) {
                  navigate("/profile", { state: { from: `${loc.pathname}${loc.search}` } });
                  return;
                }
                setFavoritesOnly((v) => !v);
              }}
              title={
                !isAuthed
                  ? ar
                    ? "سجّل الدخول لعرض المفضلة وتصفيتها"
                    : "Sign in to view and filter favorites"
                  : ar
                    ? "عرض الأماكن المحفوظة في المفضلة فقط"
                    : "Show only saved favorites"
              }
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "7px 14px",
                minHeight: 36,
                borderRadius: 100,
                border: favoritesOnly ? "2px solid #fb7185" : `1px solid ${t.border}`,
                background: favoritesOnly
                  ? "linear-gradient(135deg, rgba(251,113,133,0.35), rgba(244,63,94,0.25))"
                  : t.surface,
                color: favoritesOnly ? "#fecdd3" : t.text,
                fontSize: "0.74rem",
                fontWeight: favoritesOnly ? 800 : 600,
                cursor: "pointer",
                fontFamily: "'Cairo',sans-serif",
                boxShadow: favoritesOnly ? "0 0 0 1px rgba(244,63,94,0.5), 0 4px 16px rgba(244,63,94,0.2)" : "none",
                opacity: isAuthed ? 1 : 0.85,
              }}
            >
              <span style={{ fontSize: "1rem" }}>{favoritesOnly ? "❤️" : "🤍"}</span>
              <span>{ar ? "المفضلة فقط" : "Favorites only"}</span>
              {ids.size > 0 && (
                <span
                  style={{
                    minWidth: 22,
                    height: 22,
                    padding: "0 6px",
                    borderRadius: 100,
                    background: favoritesOnly ? "rgba(0,0,0,0.35)" : "rgba(244,63,94,0.2)",
                    color: favoritesOnly ? "#fff" : "#fb7185",
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {ar ? toAr(ids.size) : ids.size}
                </span>
              )}
            </button>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                alignItems: "center",
                marginInlineStart: "auto",
              }}
            >
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value)}
                disabled={favoritesOnly}
                title={
                  favoritesOnly
                    ? ar
                      ? "فلتر السعر غير مفعّل مع «المفضلة فقط»"
                      : "Price filter is off while «Favorites only» is on"
                    : undefined
                }
                aria-label={ar ? "تصفية حسب السعر" : "Filter by price"}
                style={{
                  height: 36,
                  minHeight: 36,
                  padding: ar ? "0 10px 0 28px" : "0 28px 0 10px",
                  background: t.surface,
                  border: `1px solid ${t.border}`,
                  borderRadius: 100,
                  color: t.text,
                  fontSize: "0.75rem",
                  cursor: favoritesOnly ? "not-allowed" : "pointer",
                  opacity: favoritesOnly ? 0.55 : 1,
                  outline: "none",
                  appearance: "none",
                  fontFamily: "'Cairo',sans-serif",
                }}
              >
                {PRICES.map((p) => (
                  <option key={p.value || "all"} value={p.value}>
                    {ar ? p.labelAr : p.labelEn}
                  </option>
                ))}
              </select>
              <select
                value={govFilter}
                onChange={(e) => setGovFilter(e.target.value)}
                aria-label={ar ? "المحافظة (مطلوب لعرض الأماكن)" : "Governorate (required to show places)"}
                style={{
                  height: 36,
                  minHeight: 36,
                  padding: ar ? "0 10px 0 28px" : "0 28px 0 10px",
                  background: t.surface,
                  border: govFilter ? `1px solid ${t.border}` : "2px solid #00c896",
                  borderRadius: 100,
                  color: t.text,
                  fontSize: "0.75rem",
                  cursor: "pointer",
                  outline: "none",
                  appearance: "none",
                  fontFamily: "'Cairo',sans-serif",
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
              <div
                style={{
                  fontSize: "0.73rem",
                  color: t.muted,
                  fontFamily: "'Cairo',sans-serif",
                  paddingInline: 4,
                  whiteSpace: "nowrap",
                }}
              >
                {!govFilter ? (
                  <span style={{ color: t.muted, fontWeight: 600 }}>
                    {ar ? "اختر محافظة" : "Select governorate"}
                  </span>
                ) : ar ? (
                  <>
                    <span style={{ color: "#00c896", fontWeight: 700 }}>{toAr(places.length)}</span> نتيجة
                  </>
                ) : (
                  <>
                    <span style={{ color: "#00c896", fontWeight: 700 }}>{places.length}</span> results
                  </>
                )}
              </div>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 10,
              paddingTop: 2,
              borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
            }}
          >
            <span
              style={{
                fontSize: "0.65rem",
                fontWeight: 800,
                color: t.muted,
                letterSpacing: ar ? "normal" : "0.08em",
                textTransform: ar ? "none" : "uppercase",
                fontFamily: "'Cairo',sans-serif",
              }}
            >
              {ar ? "ترتيب سريع" : "Quick sort"}
            </span>
            <div
              role="group"
              aria-label={ar ? "ترتيب النتائج" : "Sort results"}
              style={{
                display: "flex",
                gap: 2,
                background: t.surface,
                border: `1px solid ${t.border}`,
                borderRadius: 100,
                padding: 3,
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              {SORT_OPTIONS.map(({ mode, ar: la, en: le }) => {
                const on = sortMode === mode;
                const sortDisabled = !govFilter;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={on}
                    disabled={sortDisabled}
                    title={
                      sortDisabled
                        ? ar
                          ? "اختر محافظة أولاً"
                          : "Choose a governorate first"
                        : undefined
                    }
                    onClick={() => handleQuickSort(mode)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 5,
                      padding: "7px 14px",
                      minHeight: 34,
                      borderRadius: 100,
                      border: "none",
                      background: on ? "#00c896" : "transparent",
                      color: on ? "#0b0e17" : t.muted,
                      fontSize: "0.72rem",
                      fontWeight: on ? 800 : 600,
                      cursor: sortDisabled ? "not-allowed" : "pointer",
                      opacity: sortDisabled ? 0.45 : 1,
                      fontFamily: "'Cairo',sans-serif",
                      whiteSpace: "nowrap",
                      boxShadow: on ? "0 2px 10px rgba(0,200,150,0.35)" : "none",
                      transition: "background 0.15s ease, color 0.15s ease",
                    }}
                  >
                    {ar ? la : le}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 8,
              paddingTop: 10,
              borderTop: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.06)"}`,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  color: t.muted,
                  letterSpacing: ar ? "normal" : "0.08em",
                  textTransform: ar ? "none" : "uppercase",
                  fontFamily: "'Cairo',sans-serif",
                }}
              >
                {ar ? "تصفية بالخصائص" : "Filter by features"}
              </span>
              {featureFilterIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFeatureFilterIds([])}
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 700,
                    padding: "4px 10px",
                    borderRadius: 100,
                    border: `1px solid ${t.border}`,
                    background: t.surface,
                    color: t.muted,
                    cursor: "pointer",
                    fontFamily: "'Cairo',sans-serif",
                  }}
                >
                  {ar ? "مسح الخصائص" : "Clear features"}
                </button>
              )}
            </div>
            <div
              className="h-scroll"
              dir={ar ? "rtl" : "ltr"}
              style={{
                display: "flex",
                gap: 8,
                overflowX: "auto",
                paddingBottom: 4,
                WebkitOverflowScrolling: "touch",
                opacity: !govFilter || favoritesOnly ? 0.45 : 1,
                pointerEvents: !govFilter || favoritesOnly ? "none" : "auto",
              }}
            >
              {PLACE_FEATURE_DEFS.map((def) => {
                const on = featureFilterIds.includes(def.id);
                const disabled = !govFilter || favoritesOnly;
                return (
                  <button
                    key={def.id}
                    type="button"
                    aria-pressed={on}
                    disabled={disabled}
                    title={
                      disabled
                        ? ar
                          ? "اختر محافظة أولاً (المفضلة تعطّل الخصائص)"
                          : "Pick a governorate first (features off in favorites)"
                        : undefined
                    }
                    onClick={() => toggleFeature(def.id)}
                    style={{
                      flex: "0 0 auto",
                      padding: "7px 12px",
                      borderRadius: 100,
                      border: on ? "none" : `1px solid ${t.border}`,
                      background: on ? "#00c896" : t.surface,
                      color: on ? "#0b0e17" : t.text,
                      fontSize: "0.7rem",
                      fontWeight: on ? 800 : 600,
                      cursor: disabled ? "not-allowed" : "pointer",
                      fontFamily: "'Cairo',sans-serif",
                      whiteSpace: "nowrap",
                      boxShadow: on ? "0 2px 10px rgba(0,200,150,0.3)" : "none",
                    }}
                  >
                    {ar ? def.labelAr : def.labelEn}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {govFilter && weeklyMissionPlace && !favoritesOnly && (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "14px 16px 0" }}>
          <Link
            to={`/place/${weeklyMissionPlace.id}`}
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              padding: "14px 16px",
              borderRadius: 18,
              textDecoration: "none",
              background: isDark ? "linear-gradient(135deg, rgba(0,200,150,0.18), rgba(90,26,158,0.2))" : "linear-gradient(135deg, rgba(0,200,150,0.12), rgba(240,192,64,0.12))",
              border: `1px solid ${isDark ? "rgba(0,200,150,0.35)" : "rgba(0,200,150,0.4)"}`,
              boxShadow: isDark ? "0 12px 36px rgba(0,0,0,0.25)" : "0 8px 28px rgba(0,200,150,0.12)",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  color: "#00c896",
                  letterSpacing: "0.06em",
                  textTransform: "uppercase",
                  marginBottom: 4,
                  fontFamily: "'Cairo',sans-serif",
                }}
              >
                🎯 {weeklyMissionLabel(lang)}
              </div>
              <div
                style={{
                  fontFamily: "'Cairo',sans-serif",
                  fontWeight: 900,
                  fontSize: "0.95rem",
                  color: t.text,
                  lineHeight: 1.3,
                }}
              >
                {ar ? weeklyMissionPlace.nameAr : weeklyMissionPlace.name}
              </div>
              <div style={{ fontSize: "0.72rem", color: t.muted, marginTop: 4 }}>
                {ar ? "اقتراح للتجربة — يتجدد أسبوعياً ضمن نتائجك" : "A pick to try — refreshes weekly in your results"}
              </div>
            </div>
            <span style={{ fontSize: "1.4rem", flexShrink: 0 }}>→</span>
          </Link>
        </div>
      )}

      {govFilter && !favoritesOnly && nearbyStripPlaces.length > 0 && (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "12px 16px 0" }}>
          <h2
            style={{
              fontFamily: "'Cairo',sans-serif",
              fontSize: "1rem",
              fontWeight: 800,
              color: t.text,
              marginBottom: 10,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>📍</span>
            {ar ? "قريب منك" : "Near you"}
          </h2>
          <div className="h-scroll" dir={ar ? "rtl" : "ltr"}>
            {nearbyStripPlaces.map((p, i) => (
              <PlaceCardCompact
                key={`near-${p.id}`}
                place={p}
                lang={lang}
                theme={theme}
                index={i}
                distanceKm={distanceKmToPlace(stripRef.lat, stripRef.lng, p)}
              />
            ))}
          </div>
        </div>
      )}

      {govFilter && !favoritesOnly && trendingStripPlaces.length > 0 && (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 16px 0" }}>
          <h2
            style={{
              fontFamily: "'Cairo',sans-serif",
              fontSize: "1rem",
              fontWeight: 800,
              color: t.text,
              marginBottom: 10,
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>🔥</span>
            {ar ? "الأكثر رواجاً" : "Trending"}
          </h2>
          <div className="h-scroll" dir={ar ? "rtl" : "ltr"}>
            {trendingStripPlaces.map((p, i) => (
              <PlaceCardCompact key={`trend-${p.id}`} place={p} lang={lang} theme={theme} index={i} />
            ))}
          </div>
        </div>
      )}

      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          padding: "24px 16px calc(200px + env(safe-area-inset-bottom, 0px))",
        }}
      >
        {slice.length === 0 ? (
          <div style={{ textAlign: "center", padding: "64px 20px" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }}>{!govFilter ? "📍" : "🔍"}</div>
            <div style={{ fontFamily: "'Cairo',sans-serif", fontSize: "1.15rem", fontWeight: 700, color: t.text }}>
              {!govFilter
                ? ar
                  ? "اختر المحافظة أولاً"
                  : "Choose a governorate first"
                : ar
                  ? "ما في نتائج"
                  : "No results"}
            </div>
            <div style={{ color: t.muted, fontSize: "0.85rem", marginTop: 8, maxWidth: 360, marginInline: "auto", lineHeight: 1.6 }}>
              {!govFilter
                ? ar
                  ? "من القائمة أعلاه اختر محافظة لعرض الأماكن."
                  : "Use the dropdown above to pick a governorate — then places appear."
                : ar
                  ? "غيّر الفئة أو السعر أو البحث، أو أزل بعض خصائص التصفية."
                  : "Try another category, price, search, or clear some feature filters."}
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 18 }}>
            {slice.flatMap((p, i) => {
              const prev = i > 0 ? slice[i - 1] : null;
              const newSection =
                sortMode !== "nearby" &&
                (!prev || prev.governorate !== p.governorate || prev.area !== p.area);
              const govLab = formatGovernorateLabel(lang, p.governorate);
              const headerLabel =
                govFilter
                  ? p.area || govLab
                  : ar
                    ? `${govLab} · ${p.area || govLab}`
                    : `${p.area || govLab} — ${govLab}`;
              const out = [];
              if (newSection) {
                out.push(
                  <div
                    key={`sec-${p.governorate}-${p.area}-${p.id}`}
                    style={{
                      gridColumn: "1 / -1",
                      marginTop: i > 0 ? 8 : 0,
                      marginBottom: 4,
                      paddingBottom: 10,
                      borderBottom: `2px solid ${isDark ? "rgba(0,200,150,0.35)" : "rgba(0,200,150,0.45)"}`,
                    }}
                  >
                    <h3
                      style={{
                        fontFamily: "'Cairo',sans-serif",
                        fontSize: "1.02rem",
                        fontWeight: 800,
                        color: t.text,
                        margin: 0,
                        letterSpacing: ar ? "normal" : "-0.02em",
                      }}
                    >
                      📍 {headerLabel}
                    </h3>
                    <div style={{ fontSize: "0.72rem", color: t.muted, marginTop: 4, fontFamily: "'Cairo',sans-serif" }}>
                      {(() => {
                        const n = orderedPlaces.filter(
                          (x) => x.governorate === p.governorate && x.area === p.area
                        ).length;
                        return ar ? (
                          <>
                            <span style={{ color: "#00c896", fontWeight: 700 }}>{toAr(n)}</span> أماكن في هذه المنطقة
                          </>
                        ) : (
                          <>
                            <span style={{ color: "#00c896", fontWeight: 700 }}>{n}</span> places in this area
                          </>
                        );
                      })()}
                    </div>
                  </div>
                );
              }
              const dKm =
                distanceRef != null
                  ? distanceKmToPlace(distanceRef.lat, distanceRef.lng, p)
                  : null;
              out.push(
                <PlaceCard
                  key={p.id}
                  place={p}
                  lang={lang}
                  theme={theme}
                  index={i}
                  isFavorite={isFav(p.id)}
                  onToggleFavorite={() => toggle(p.id)}
                  distanceKm={dKm}
                />
              );
              return out;
            })}
          </div>
        )}
        <Pagination theme={theme} lang={lang} basePath={basePath} page={page} totalPages={totalPages} />
      </div>

      <div
        style={{
          position: "fixed",
          left: 0,
          right: 0,
          bottom: "calc(72px + env(safe-area-inset-bottom, 0px))",
          zIndex: 140,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 6,
          padding: "0 14px",
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            pointerEvents: "auto",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 6,
            maxWidth: 420,
            width: "100%",
          }}
        >
          <button
            type="button"
            aria-pressed={sortMode === "nearby"}
            disabled={!govFilter}
            title={
              !govFilter
                ? ar
                  ? "اختر محافظة أولاً"
                  : "Choose a governorate first"
                : ar
                  ? "ترتيب الأماكن حسب قربها من موقعك"
                  : "Sort places by distance from your location"
            }
            onClick={() => handleQuickSort("nearby")}
            style={{
              width: "100%",
              maxWidth: 340,
              padding: "12px 18px",
              borderRadius: 100,
              border:
                sortMode === "nearby"
                  ? "2px solid rgba(0,200,150,0.65)"
                  : `1px solid ${t.border}`,
              background:
                sortMode === "nearby"
                  ? "linear-gradient(135deg, rgba(0,200,150,0.35), rgba(0,168,126,0.2))"
                  : t.surface,
              color: sortMode === "nearby" ? "#00f5c4" : t.text,
              fontSize: "0.82rem",
              fontWeight: 800,
              cursor: !govFilter ? "not-allowed" : "pointer",
              opacity: !govFilter ? 0.45 : 1,
              fontFamily: "'Cairo',sans-serif",
              boxShadow:
                sortMode === "nearby"
                  ? "0 6px 28px rgba(0,200,150,0.28)"
                  : theme === "dark"
                    ? "0 8px 28px rgba(0,0,0,0.35)"
                    : "0 4px 18px rgba(0,0,0,0.08)",
            }}
          >
            {ar ? "📍 قريب مني — حسب الموقع" : "📍 Nearby — by location"}
          </button>
          {sortMode === "nearby" && govFilter && (
            <p
              style={{
                margin: 0,
                fontSize: "0.68rem",
                color: t.muted,
                fontFamily: "'Cairo',sans-serif",
                lineHeight: 1.45,
                textAlign: "center",
              }}
            >
              {!geoResolved
                ? ar
                  ? "جاري طلب موقعك…"
                  : "Getting your location…"
                : userGeo
                  ? ar
                    ? "الترتيب من موقعك؛ يُحدَّث عند التحرّك."
                    : "Sorted from your position; updates as you move."
                  : ar
                    ? "تعذّر الموقع — نستخدم وسط عمان كمرجع تقريبي. اسمح بالموقع من إعدادات المتصفح."
                    : "Location unavailable — using downtown Amman. Allow location in site settings."}
            </p>
          )}
        </div>
      </div>

      <RandomPlaceQuizModal open={quizOpen} onClose={() => setQuizOpen(false)} places={places} />

      {govFilter && places.length > 0 && (
        <button
          type="button"
          aria-label={ar ? "أسئلة ثم اختيار مكان عشوائي" : "Quiz then random place"}
          title={ar ? "جاوب بثلاث أسئلة ونختارلك مكان من نتائجك" : "Answer 3 quick questions — we pick a place"}
          onClick={() => setQuizOpen(true)}
          style={{
            position: "fixed",
            ...(ar ? { left: 20 } : { right: 20 }),
            bottom: "calc(182px + env(safe-area-inset-bottom, 0px))",
            zIndex: 140,
            minWidth: 56,
            height: 56,
            padding: "0 14px",
            borderRadius: 100,
            border: "none",
            cursor: "pointer",
            background: "linear-gradient(145deg, #a855f7, #7c3aed)",
            color: "#fff",
            fontSize: "1.25rem",
            fontWeight: 800,
            fontFamily: "'Cairo',sans-serif",
            boxShadow: "0 10px 32px rgba(124,58,237,0.42)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 6,
          }}
        >
          🎲
        </button>
      )}
    </div>
  );
}
