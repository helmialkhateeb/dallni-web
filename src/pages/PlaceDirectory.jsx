import { useState, useMemo, useEffect, useRef } from "react";
import { useNavigate, useLocation, useSearchParams, Link } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useFavorites } from "../hooks/useFavorites.js";
import { usePlaceFilter } from "../hooks/usePlaceFilter.js";
import { CATEGORIES, PRICES, PAGE_SIZE, categoryBySlug } from "../data/categories.js";
import { GOVERNORATE_OPTIONS, formatGovernorateLabel, PLACES } from "../data/places.js";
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
import { interpretNaturalPlaceWish } from "../utils/naturalLanguagePlaceFilters.js";
import { explainPlaceSuggestion } from "../utils/explainPlaceSuggestion.js";
import { seedShuffle } from "../utils/seedShuffle.js";
import { RandomPlaceQuizModal } from "../components/RandomPlaceQuizModal.jsx";
import { usePageMeta } from "../seo/usePageMeta.js";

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
  const adventureMode = searchParams.get("adventure") === "1";

  const catMeta = categoryBySlug(categorySlug || "all");
  const lockedCategory = catMeta.value;

  const [priceFilter, setPriceFilter] = useState(() => directorySession.loadPrice());
  const [govFilter, setGovFilter] = useState(() => directorySession.loadGov() || "عمان");
  const [search, setSearch] = useState(() => directorySession.loadSearch());
  const [favoritesOnly, setFavoritesOnly] = useState(() => directorySession.loadFavOnly());
  const [sortMode, setSortMode] = useState(() => directorySession.loadSort());
  const [featureFilterIds, setFeatureFilterIds] = useState(() => directorySession.loadFeatures());
  const [quizOpen, setQuizOpen] = useState(false);

  useEffect(() => {
    const open = () => setQuizOpen(true);
    window.addEventListener("dalni-open-quiz", open);
    return () => window.removeEventListener("dalni-open-quiz", open);
  }, []);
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

  const adventureLinkTo = basePath === "/" ? "/browse?adventure=1" : `${basePath}?adventure=1`;

  /** في وضع المفضلة: لا نطبّق فلتر السعر حتى تظهر كل الأماكن المحفوظة */
  const basePlaces = usePlaceFilter({
    categoryValue: lockedCategory,
    priceFilter: favoritesOnly ? "" : priceFilter,
    govFilter,
    search,
    featureIds: favoritesOnly ? [] : featureFilterIds,
  });

  const places = favoritesOnly ? basePlaces.filter((p) => ids.has(p.id)) : basePlaces;

  /** أماكن بنفس المحافظة بلا فلاترك الحالية — لعرضها عند «لا نتائج». */
  const fallbackSuggestions = useMemo(() => {
    if (!govFilter || favoritesOnly) return [];
    const inGov = PLACES.filter((p) => p.governorate === govFilter);
    if (!inGov.length) return [];
    if (lockedCategory) {
      const other = inGov.filter((p) => p.category !== lockedCategory);
      const pool = other.length >= 2 ? other : inGov;
      return [...pool]
        .sort(
          (a, b) =>
            (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0),
        )
        .slice(0, 6);
    }
    return [...inGov]
      .sort(
        (a, b) =>
          (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0),
      )
      .slice(0, 6);
  }, [govFilter, favoritesOnly, lockedCategory]);

  const clearDirectoryFilters = () => {
    setSearch("");
    setPriceFilter("");
    setFeatureFilterIds([]);
    setSortMode("");
  };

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
    if (adventureMode && list.length && !favoritesOnly) {
      const day = new Date().toDateString();
      return seedShuffle(list, `${day}|${govFilter || "x"}|${lockedCategory || "all"}`);
    }
    return list;
  }, [places, sortMode, effectiveGeo, ar, adventureMode, favoritesOnly, govFilter, lockedCategory]);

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

  const seoDescription = useMemo(() => {
    if (isDiscoverHome) {
      return ar
        ? "أماكن مميزة من كافيهات، مطاعم، طبيعة وفعاليات — فلاتر واقتراحات قريبة منك."
        : "Curated cafés, restaurants, nature & spots across Jordan — filters and picks near you.";
    }
    if (sortMode === "nearby") {
      return ar
        ? "الترتيب حسب البُعد عن موقعك عند تفعيل «قريب مني»."
        : "Order by distance when «Nearby» is on.";
    }
    return ar
      ? "صفِّ حسب الفئة والسعر والبحث، أو الترتيب السريع أدناه."
      : "Filter by category, price, and search — or use quick sort below.";
  }, [ar, isDiscoverHome, sortMode]);

  const documentTitle = `${title} | ${ar ? "دلّني" : "Dallni"}`;
  usePageMeta({
    title: documentTitle,
    description: seoDescription.slice(0, 300),
    canonicalPath: loc.pathname || "/",
  });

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

  const nlHint = useMemo(() => interpretNaturalPlaceWish(search), [search]);

  const applyNlUnderstanding = () => {
    if (!nlHint || favoritesOnly) return;
    const { apply, suggestClearSearch } = nlHint;
    if (apply.mergeFeatureIds?.length) {
      setFeatureFilterIds((prev) => [...new Set([...prev, ...apply.mergeFeatureIds])]);
    }
    if (apply.priceFilter !== undefined) setPriceFilter(apply.priceFilter);
    if (apply.sortMode === "nearby") handleQuickSort("nearby");
    else if (apply.sortMode === "trending") handleQuickSort("trending");
    if (suggestClearSearch) setSearch("");
  };

  return (
    <div
      id={embedded ? "browse" : undefined}
      style={{ background: t.bg, minHeight: "100vh", color: t.text, fontFamily: "'Outfit',sans-serif" }}
      dir={ar ? "rtl" : "ltr"}
    >
      {!embedded && (
      <section style={{ position: "relative", padding: "22px 16px 18px", textAlign: "center", overflow: "hidden" }}>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `radial-gradient(ellipse 65% 50% at 50% 0%,${isDark ? "rgba(0,200,150,0.06)" : "rgba(0,200,150,0.04)"} 0%,transparent 72%)`,
            pointerEvents: "none",
          }}
        />
        {isDiscoverHome ? (
          <p
            style={{
              fontSize: "0.72rem",
              color: t.muted,
              margin: "0 0 10px",
              fontWeight: 600,
              letterSpacing: "0.04em",
              fontFamily: "'Cairo',sans-serif",
            }}
          >
            {ar ? "دلّني · الأردن" : "Dallni · Jordan"}
          </p>
        ) : null}
        <h1
          style={{
            fontFamily: "'Cairo',sans-serif",
            fontSize: "clamp(1.35rem,4.5vw,2rem)",
            fontWeight: 800,
            lineHeight: 1.2,
            letterSpacing: "-0.02em",
            marginBottom: isDiscoverHome ? 8 : 14,
            color: t.text,
          }}
        >
          {title}
        </h1>
        {isDiscoverHome ? (
          <p style={{ fontSize: "0.82rem", color: t.muted, maxWidth: 360, margin: "0 auto 16px", lineHeight: 1.5 }}>
            {ar ? "اكتشف أماكن قريبة أو حسب اهتمامك." : "Discover places near you or by interest."}
          </p>
        ) : null}

        <div
          className="search-box"
          style={{
            maxWidth: 560,
            margin: "0 auto",
            width: "100%",
            minWidth: 0,
            background: isDark ? "rgba(18, 26, 44, 0.5)" : t.surface,
            backdropFilter: isDark ? "blur(18px) saturate(150%)" : "none",
            WebkitBackdropFilter: isDark ? "blur(18px) saturate(150%)" : "none",
            border: isDark ? "1px solid rgba(0,200,150,0.2)" : `1px solid ${t.border}`,
            borderRadius: 16,
            padding: "10px 14px",
            display: "flex",
            alignItems: "center",
            gap: 10,
            boxShadow: isDark ? "0 12px 40px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.05)" : "0 4px 18px rgba(0,0,0,0.07)",
          }}
        >
          <span style={{ fontSize: "1rem", flexShrink: 0, opacity: 0.75 }} aria-hidden>
            🔍
          </span>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={ar ? "بحث بالاسم…" : "Search by name…"}
            dir={ar ? "rtl" : "ltr"}
            style={{
              flex: 1,
              minWidth: 0,
              background: "transparent",
              border: "none",
              outline: "none",
              color: t.text,
              fontFamily: "'Cairo',sans-serif",
              fontSize: "0.9rem",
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

        {nlHint && !favoritesOnly ? (
          <div
            style={{
              maxWidth: 560,
              margin: "12px auto 0",
              padding: "12px 14px",
              borderRadius: 14,
              border: `1px solid ${isDark ? "rgba(0,200,150,0.35)" : "rgba(0,200,150,0.45)"}`,
              background: isDark ? "rgba(0,200,150,0.08)" : "rgba(0,200,150,0.06)",
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 10,
              justifyContent: "center",
            }}
          >
            <span
              style={{
                fontSize: "0.72rem",
                fontWeight: 800,
                color: t.text,
                fontFamily: "'Cairo',sans-serif",
              }}
            >
              {ar ? "دلّني فهمك هيك…" : "Dallni read it as…"}
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center" }}>
              {nlHint.chips.map((c) => (
                <span
                  key={c.key}
                  style={{
                    fontSize: "0.74rem",
                    fontWeight: 800,
                    padding: "6px 12px",
                    borderRadius: 100,
                    background: isDark ? "rgba(0,0,0,0.25)" : "#fff",
                    color: t.text,
                    fontFamily: "'Cairo',sans-serif",
                    border: `1px solid ${t.border}`,
                  }}
                >
                  {ar ? c.ar : c.en}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={applyNlUnderstanding}
              style={{
                fontSize: "0.72rem",
                fontWeight: 900,
                padding: "8px 16px",
                borderRadius: 100,
                border: "none",
                cursor: "pointer",
                fontFamily: "'Cairo',sans-serif",
                background: "linear-gradient(145deg, #00e0a8, #00c896 42%, #00a87e)",
                color: "#0b0e17",
                boxShadow: "0 4px 16px rgba(0,200,150,0.35)",
              }}
            >
              {ar ? "طبّق على النتائج" : "Apply to results"}
            </button>
          </div>
        ) : null}

        <div className="h-scroll" style={{ maxWidth: 560, margin: "14px auto 0", justifyContent: "center", gap: 8 }}>
          {CATEGORIES.map((c) => {
            const selected = c.slug === activeCategorySlug;
            return (
              <button
                key={c.slug}
                type="button"
                className="chip directory-cat-chip"
                onClick={() => navigate(c.slug === "all" ? "/" : `/cat/${c.slug}`)}
                style={{
                  flex: "0 0 auto",
                  padding: "8px 16px",
                  borderRadius: 100,
                  border: selected ? "1px solid rgba(255,255,255,0.28)" : `1px solid ${t.border}`,
                  fontSize: "0.78rem",
                  fontWeight: selected ? 900 : 600,
                  cursor: "pointer",
                  background: selected ? "linear-gradient(145deg, #00e0a8, #00c896 45%, #00a87e)" : isDark ? "rgba(255,255,255,0.06)" : t.surface,
                  color: selected ? "#0b0e17" : t.muted,
                  fontFamily: "'Cairo',sans-serif",
                  boxShadow: selected
                    ? "0 6px 20px rgba(0,200,150,0.45), 0 0 0 1px rgba(0,200,150,0.2)"
                    : isDark
                      ? "0 2px 12px rgba(0,0,0,0.2)"
                      : "0 2px 10px rgba(0,0,0,0.05)",
                }}
              >
                {ar ? c.labelAr : c.labelEn}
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
          background: isDark ? "rgba(11,14,23,0.72)" : t.filterBg,
          backdropFilter: "blur(24px) saturate(160%)",
          WebkitBackdropFilter: "blur(24px) saturate(160%)",
          borderBottom: isDark ? "1px solid rgba(0,200,150,0.12)" : `1px solid ${t.border}`,
          boxShadow: isDark ? "0 8px 32px rgba(0,0,0,0.35)" : "0 4px 20px rgba(0,0,0,0.04)",
          padding: "12px 16px 14px",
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
          {embedded ? (
            <div
              className="search-box"
              style={{
                width: "100%",
                minWidth: 0,
                background: isDark ? "rgba(18, 26, 44, 0.5)" : t.surface,
                border: isDark ? "1px solid rgba(0,200,150,0.2)" : `1px solid ${t.border}`,
                borderRadius: 14,
                padding: "8px 12px",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ fontSize: "0.95rem", flexShrink: 0, opacity: 0.75 }} aria-hidden>
                💬
              </span>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  ar
                    ? "اكتب شو بدك… (مثلاً: هادي ورخيص قريب)"
                    : "Describe what you want… (e.g. quiet, budget, near)"
                }
                dir={ar ? "rtl" : "ltr"}
                style={{
                  flex: 1,
                  minWidth: 0,
                  background: "transparent",
                  border: "none",
                  outline: "none",
                  color: t.text,
                  fontFamily: "'Cairo',sans-serif",
                  fontSize: "0.85rem",
                  fontWeight: 600,
                }}
              />
              {search ? (
                <button
                  type="button"
                  onClick={() => setSearch("")}
                  style={{ background: "none", border: "none", color: t.muted, cursor: "pointer", fontSize: "0.8rem" }}
                >
                  ✕
                </button>
              ) : null}
            </div>
          ) : null}

          {embedded && nlHint && !favoritesOnly ? (
            <div
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: `1px solid ${isDark ? "rgba(0,200,150,0.3)" : "rgba(0,200,150,0.4)"}`,
                background: isDark ? "rgba(0,200,150,0.06)" : "rgba(0,200,150,0.05)",
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ fontSize: "0.68rem", fontWeight: 800, color: t.text, fontFamily: "'Cairo',sans-serif" }}>
                {ar ? "دلّني فهمك هيك…" : "Dallni read it as…"}
              </span>
              {nlHint.chips.map((c) => (
                <span
                  key={c.key}
                  style={{
                    fontSize: "0.7rem",
                    fontWeight: 800,
                    padding: "4px 10px",
                    borderRadius: 100,
                    background: isDark ? "rgba(0,0,0,0.22)" : "#fff",
                    color: t.text,
                    fontFamily: "'Cairo',sans-serif",
                    border: `1px solid ${t.border}`,
                  }}
                >
                  {ar ? c.ar : c.en}
                </span>
              ))}
              <button
                type="button"
                onClick={applyNlUnderstanding}
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 900,
                  padding: "6px 12px",
                  borderRadius: 100,
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "'Cairo',sans-serif",
                  background: "linear-gradient(145deg, #00e0a8, #00c896 42%, #00a87e)",
                  color: "#0b0e17",
                }}
              >
                {ar ? "طبّق" : "Apply"}
              </button>
            </div>
          ) : null}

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
                gap: 12,
                alignItems: "flex-end",
                marginInlineStart: "auto",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: ar ? "flex-end" : "flex-start",
                  gap: 4,
                }}
              >
                <span
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 800,
                    color: t.muted,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontFamily: "'Cairo',sans-serif",
                    whiteSpace: "nowrap",
                  }}
                >
                  {ar ? "السعر" : "Price"}
                  <span aria-hidden style={{ fontSize: "0.55rem", lineHeight: 1, color: "#00c896" }}>
                    ▼
                  </span>
                </span>
                <div style={{ position: "relative" }}>
                  <select
                    value={priceFilter}
                    onChange={(e) => setPriceFilter(e.target.value)}
                    disabled={favoritesOnly}
                    title={
                      favoritesOnly
                        ? ar
                          ? "فلتر السعر غير مفعّل مع «المفضلة فقط»"
                          : "Price filter is off while «Favorites only» is on"
                        : ar
                          ? "اضغط واختر نطاق السعر"
                          : "Tap to choose a price range"
                    }
                    aria-label={ar ? "تصفية حسب السعر" : "Filter by price"}
                    style={{
                      height: 36,
                      minHeight: 36,
                      minWidth: ar ? 118 : 128,
                      padding: ar ? "0 30px 0 12px" : "0 12px 0 30px",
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
                  <span
                    aria-hidden
                    style={{
                      position: "absolute",
                      top: "50%",
                      insetInlineEnd: 11,
                      transform: "translateY(-50%)",
                      fontSize: "0.5rem",
                      color: t.muted,
                      pointerEvents: "none",
                      lineHeight: 1,
                    }}
                  >
                    ▼
                  </span>
                </div>
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: ar ? "flex-end" : "flex-start",
                  gap: 4,
                }}
              >
                <span
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 800,
                    color: t.muted,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    fontFamily: "'Cairo',sans-serif",
                    whiteSpace: "nowrap",
                  }}
                >
                  {ar ? "المنطقة" : "Area"}
                  <span aria-hidden style={{ fontSize: "0.55rem", lineHeight: 1, color: "#00c896" }}>
                    ▼
                  </span>
                </span>
                <div style={{ position: "relative" }}>
                  <select
                    value={govFilter}
                    onChange={(e) => setGovFilter(e.target.value)}
                    title={ar ? "اضغط واختر المحافظة" : "Tap to choose governorate"}
                    aria-label={ar ? "المحافظة (مطلوب لعرض الأماكن)" : "Governorate (required to show places)"}
                    style={{
                      height: 36,
                      minHeight: 36,
                      minWidth: ar ? 148 : 168,
                      padding: ar ? "0 30px 0 12px" : "0 12px 0 30px",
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
                  <span
                    aria-hidden
                    style={{
                      position: "absolute",
                      top: "50%",
                      insetInlineEnd: 11,
                      transform: "translateY(-50%)",
                      fontSize: "0.5rem",
                      color: t.muted,
                      pointerEvents: "none",
                      lineHeight: 1,
                    }}
                  >
                    ▼
                  </span>
                </div>
              </div>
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
                    className="directory-cat-chip"
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 5,
                      padding: "8px 16px",
                      minHeight: 36,
                      borderRadius: 100,
                      border: "none",
                      background: on ? "linear-gradient(145deg, #00e8b0, #00c896 40%, #00a87e)" : "transparent",
                      color: on ? "#0b0e17" : t.muted,
                      fontSize: "0.74rem",
                      fontWeight: on ? 900 : 600,
                      cursor: sortDisabled ? "not-allowed" : "pointer",
                      opacity: sortDisabled ? 0.45 : 1,
                      fontFamily: "'Cairo',sans-serif",
                      whiteSpace: "nowrap",
                      boxShadow: on ? "0 4px 18px rgba(0,200,150,0.42), 0 0 0 1px rgba(255,255,255,0.12)" : "none",
                      transition: "background 0.2s ease, color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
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
              flexWrap: "wrap",
              alignItems: "center",
              gap: 8,
              paddingTop: 4,
            }}
          >
            <span
              style={{
                fontSize: "0.65rem",
                fontWeight: 800,
                color: t.muted,
                fontFamily: "'Cairo',sans-serif",
              }}
            >
              {ar ? "فلاتر سريعة" : "Quick filters"}
            </span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {[
                {
                  key: "trend",
                  ar: "ترند 🔥",
                  en: "Trending 🔥",
                  on: sortMode === "trending",
                  disabled: !govFilter || favoritesOnly,
                  onClick: () => handleQuickSort("trending"),
                },
                {
                  key: "quiet",
                  ar: "هادي 😌",
                  en: "Chill 😌",
                  on: featureFilterIds.includes("study_quiet"),
                  disabled: !govFilter || favoritesOnly,
                  onClick: () => toggleFeature("study_quiet"),
                },
                {
                  key: "cheap",
                  ar: "رخيص 💸",
                  en: "Budget 💸",
                  on: priceFilter === "cheap",
                  disabled: !govFilter || favoritesOnly,
                  onClick: () => setPriceFilter((p) => (p === "cheap" ? "" : "cheap")),
                },
                {
                  key: "near",
                  ar: "قريب 📍",
                  en: "Near 📍",
                  on: sortMode === "nearby",
                  disabled: !govFilter || favoritesOnly,
                  onClick: () => handleQuickSort("nearby"),
                },
              ].map((b) => (
                <button
                  key={b.key}
                  type="button"
                  aria-pressed={b.on}
                  disabled={b.disabled}
                  onClick={b.onClick}
                  style={{
                    padding: "6px 12px",
                    borderRadius: 100,
                    border: b.on ? "1px solid rgba(255,255,255,0.22)" : `1px solid ${t.border}`,
                    background: b.on ? "linear-gradient(145deg, #00e0a8, #00c896 42%, #00a87e)" : t.surface,
                    color: b.on ? "#0b0e17" : t.text,
                    fontSize: "0.72rem",
                    fontWeight: b.on ? 900 : 600,
                    cursor: b.disabled ? "not-allowed" : "pointer",
                    opacity: b.disabled ? 0.45 : 1,
                    fontFamily: "'Cairo',sans-serif",
                    boxShadow: b.on ? "0 3px 12px rgba(0,200,150,0.28)" : "none",
                  }}
                >
                  {ar ? b.ar : b.en}
                </button>
              ))}
            </div>
          </div>

          <div
            role="group"
            aria-label={ar ? "فلتر الخصائص" : "Feature filter"}
            style={{
              marginTop: 12,
              border: isDark ? "1px solid rgba(0,200,150,0.15)" : `1px solid ${t.border}`,
              borderRadius: 16,
              padding: "12px 14px 14px",
              background: isDark ? "rgba(14, 20, 36, 0.55)" : "rgba(0,0,0,0.025)",
              backdropFilter: isDark ? "blur(16px) saturate(150%)" : "none",
              WebkitBackdropFilter: isDark ? "blur(16px) saturate(150%)" : "none",
              boxShadow: isDark ? "inset 0 1px 0 rgba(255,255,255,0.04)" : "none",
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
              <span
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 800,
                  color: t.text,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  fontFamily: "'Cairo',sans-serif",
                }}
              >
                {ar ? "فلتر الخصائص" : "Feature filter"}
                <span aria-hidden style={{ fontSize: "0.55rem", color: "#00c896", lineHeight: 1 }}>
                  ▼
                </span>
              </span>
              <span
                style={{
                  fontSize: "0.62rem",
                  color: t.muted,
                  fontFamily: "'Cairo',sans-serif",
                  flex: "1 1 140px",
                  minWidth: 0,
                }}
              >
                {ar ? "اضغط الخيارات لتضييق النتائج (يمكن أكثر من واحد)." : "Tap options to narrow results (multi-select)."}
              </span>
              {featureFilterIds.length > 0 ? (
                <span
                  style={{
                    fontSize: "0.62rem",
                    fontWeight: 800,
                    padding: "4px 10px",
                    borderRadius: 100,
                    background: "rgba(0,200,150,0.2)",
                    color: "#00c896",
                    fontFamily: "'Cairo',sans-serif",
                  }}
                >
                  {ar ? `${toAr(featureFilterIds.length)} فعّال` : `${featureFilterIds.length} active`}
                </span>
              ) : null}
              {featureFilterIds.length > 0 && (
                <button
                  type="button"
                  onClick={() => setFeatureFilterIds([])}
                  style={{
                    fontSize: "0.65rem",
                    fontWeight: 700,
                    padding: "5px 12px",
                    borderRadius: 100,
                    border: `1px solid ${t.border}`,
                    background: t.surface,
                    color: t.muted,
                    cursor: "pointer",
                    fontFamily: "'Cairo',sans-serif",
                  }}
                >
                  {ar ? "مسح الفلتر" : "Reset filter"}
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
                paddingBottom: 2,
                WebkitOverflowScrolling: "touch",
                opacity: !govFilter || favoritesOnly ? 0.45 : 1,
                pointerEvents: !govFilter || favoritesOnly ? "none" : "auto",
              }}
            >
              {PLACE_FEATURE_DEFS.map((def) => {
                const on = featureFilterIds.includes(def.id);
                const disabled = !govFilter || favoritesOnly;
                const label = ar ? def.labelAr : def.labelEn;
                return (
                  <button
                    key={def.id}
                    type="button"
                    className="directory-feature-chip"
                    aria-pressed={on}
                    disabled={disabled}
                    title={
                      disabled
                        ? ar
                          ? "اختر محافظة أولاً (المفضلة تعطّل الفلتر)"
                          : "Pick a governorate first (filter off in favorites)"
                        : ar
                          ? on
                            ? "إلغاء هذا الشرط"
                            : "إضافة إلى الفلتر"
                          : on
                            ? "Remove this filter"
                            : "Add to filter"
                    }
                    onClick={() => toggleFeature(def.id)}
                    style={{
                      flex: "0 0 auto",
                      minHeight: 40,
                      padding: "0 16px",
                      borderRadius: 14,
                      border: on ? "1px solid rgba(255,255,255,0.22)" : `1px dashed ${t.border}`,
                      background: on ? "linear-gradient(145deg, #00e0a8, #00c896 42%, #00a87e)" : t.surface,
                      color: on ? "#0b0e17" : t.text,
                      fontSize: "0.74rem",
                      fontWeight: on ? 900 : 600,
                      cursor: disabled ? "not-allowed" : "pointer",
                      fontFamily: "'Cairo',sans-serif",
                      whiteSpace: "nowrap",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      boxShadow: on ? "0 4px 16px rgba(0,200,150,0.38)" : "none",
                    }}
                  >
                    <span aria-hidden style={{ fontSize: "0.75rem", width: "1em", textAlign: "center" }}>
                      {on ? "✓" : "○"}
                    </span>
                    {label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {govFilter && adventureMode && !favoritesOnly && (
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "12px 16px 0" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              padding: "12px 14px",
              borderRadius: 16,
              border: isDark ? "1px solid rgba(168,85,247,0.42)" : "1px solid rgba(124,58,237,0.32)",
              background: isDark ? "rgba(59, 20, 90, 0.35)" : "rgba(243, 232, 255, 0.95)",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 800,
                  color: isDark ? "#e9d5ff" : "#6b21a8",
                  fontFamily: "'Cairo',sans-serif",
                  letterSpacing: "0.04em",
                }}
              >
                🎲 {ar ? "وضع المغامرة" : "Adventure mode"}
              </div>
              <div
                style={{
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  color: t.text,
                  marginTop: 4,
                  fontFamily: "'Cairo',sans-serif",
                  lineHeight: 1.45,
                }}
              >
                {ar
                  ? "ترتيب عشوائي يومي — جرّب أماكن برّا عاداتك المعتادة."
                  : "Daily shuffle — places outside your usual habits."}
              </div>
            </div>
            <Link
              to={basePath}
              replace
              style={{
                flexShrink: 0,
                fontSize: "0.72rem",
                fontWeight: 900,
                padding: "8px 14px",
                borderRadius: 100,
                textDecoration: "none",
                background: t.surface,
                border: `1px solid ${t.border}`,
                color: t.text,
                fontFamily: "'Cairo',sans-serif",
              }}
            >
              {ar ? "إيقاف الوضع" : "Turn off"}
            </Link>
          </div>
        </div>
      )}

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
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "16px 16px 0" }}>
          <h2
            style={{
              fontFamily: "'Cairo',sans-serif",
              fontSize: "1.125rem",
              fontWeight: 900,
              color: t.text,
              marginBottom: 4,
              letterSpacing: "-0.02em",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>📍</span>
            {ar ? "قريب منك" : "Near you"}
          </h2>
          <p style={{ margin: "0 0 12px", fontSize: "0.72rem", color: t.muted, fontFamily: "'Cairo',sans-serif", fontWeight: 600 }}>
            {ar ? "أماكن بالقرب من موقعك أو منطقتك" : "Places near your position or area"}
          </p>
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
        <div style={{ maxWidth: 1200, margin: "0 auto", padding: "20px 16px 0" }}>
          <h2
            style={{
              fontFamily: "'Cairo',sans-serif",
              fontSize: "1.125rem",
              fontWeight: 900,
              color: t.text,
              marginBottom: 4,
              letterSpacing: "-0.02em",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>🔥</span>
            {ar ? "الأكثر رواجاً" : "Trending"}
          </h2>
          <p style={{ margin: "0 0 12px", fontSize: "0.72rem", color: t.muted, fontFamily: "'Cairo',sans-serif", fontWeight: 600 }}>
            {ar ? "حسب التقييمات والمراجعات" : "By ratings and reviews"}
          </p>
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
          <div style={{ textAlign: "center", padding: "48px 16px 64px" }}>
            <div style={{ fontSize: "3rem", marginBottom: 12 }} aria-hidden>
              {!govFilter ? "📍" : favoritesOnly ? "❤️" : "🔍"}
            </div>
            <div style={{ fontFamily: "'Cairo',sans-serif", fontSize: "1.15rem", fontWeight: 700, color: t.text }}>
              {!govFilter
                ? ar
                  ? "اختر المحافظة أولاً"
                  : "Choose a governorate first"
                : favoritesOnly
                  ? ar
                    ? "المفضلة فاضية"
                    : "No favorites yet"
                  : ar
                    ? "ما في نتائج بهالفلاتر"
                    : "No matches for these filters"}
            </div>
            <div style={{ color: t.muted, fontSize: "0.85rem", marginTop: 8, maxWidth: 400, marginInline: "auto", lineHeight: 1.65 }}>
              {!govFilter
                ? ar
                  ? "من القائمة أعلاه اختر محافظة لعرض الأماكن."
                  : "Use the dropdown above to pick a governorate — then places appear."
                : favoritesOnly
                  ? ar
                    ? "صفّح الأماكن واحفظ اللي يعجبك من زر القلب — أو سجّل دخول لو ما كنت مسجّل."
                    : "Browse places and tap the heart to save — or sign in if you haven’t."
                  : ar
                    ? "جرّب تمسح البحث أو السعر أو خصائص التصفية، أو شوف اقتراحات تحت من نفس المحافظة."
                    : "Clear search, price, or feature filters — or try the picks below from the same governorate."}
            </div>

            {govFilter && favoritesOnly ? (
              <div style={{ marginTop: 22, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 10 }}>
                <Link
                  to="/browse"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "12px 20px",
                    borderRadius: 100,
                    background: "linear-gradient(145deg, #00e8b0, #00c896 38%, #00996e)",
                    color: "#0b0e17",
                    fontWeight: 900,
                    fontSize: "0.88rem",
                    textDecoration: "none",
                    fontFamily: "'Cairo',sans-serif",
                  }}
                >
                  {ar ? "اكتشف أماكن ←" : "Discover places →"}
                </Link>
              </div>
            ) : null}

            {govFilter && !favoritesOnly && places.length === 0 ? (
              <div style={{ marginTop: 24, maxWidth: 720, marginInline: "auto" }}>
                <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, marginBottom: 16 }}>
                  {search ? (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      style={{
                        padding: "10px 16px",
                        borderRadius: 100,
                        border: `1px solid ${t.border}`,
                        background: t.surface,
                        color: t.text,
                        fontWeight: 800,
                        fontSize: "0.78rem",
                        cursor: "pointer",
                        fontFamily: "'Cairo',sans-serif",
                      }}
                    >
                      {ar ? "🗑️ امسح البحث" : "🗑️ Clear search"}
                    </button>
                  ) : null}
                  {priceFilter ? (
                    <button
                      type="button"
                      onClick={() => setPriceFilter("")}
                      style={{
                        padding: "10px 16px",
                        borderRadius: 100,
                        border: `1px solid ${t.border}`,
                        background: t.surface,
                        color: t.text,
                        fontWeight: 800,
                        fontSize: "0.78rem",
                        cursor: "pointer",
                        fontFamily: "'Cairo',sans-serif",
                      }}
                    >
                      {ar ? "💰 كل الأسعار" : "💰 All prices"}
                    </button>
                  ) : null}
                  {featureFilterIds.length > 0 ? (
                    <button
                      type="button"
                      onClick={() => setFeatureFilterIds([])}
                      style={{
                        padding: "10px 16px",
                        borderRadius: 100,
                        border: `1px solid ${t.border}`,
                        background: t.surface,
                        color: t.text,
                        fontWeight: 800,
                        fontSize: "0.78rem",
                        cursor: "pointer",
                        fontFamily: "'Cairo',sans-serif",
                      }}
                    >
                      {ar ? "🏷️ بدون فلتر الخصائص" : "🏷️ Clear features"}
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={clearDirectoryFilters}
                    style={{
                      padding: "10px 16px",
                      borderRadius: 100,
                      border: "1px solid rgba(0,200,150,0.35)",
                      background: "rgba(0,200,150,0.12)",
                      color: "#00c896",
                      fontWeight: 900,
                      fontSize: "0.78rem",
                      cursor: "pointer",
                      fontFamily: "'Cairo',sans-serif",
                    }}
                  >
                    {ar ? "↺ تصفير كل الفلاتر" : "↺ Reset all filters"}
                  </button>
                  <Link
                    to={adventureLinkTo}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      padding: "10px 16px",
                      borderRadius: 100,
                      border: `1px solid ${isDark ? "rgba(196,181,253,0.35)" : "rgba(124,58,237,0.3)"}`,
                      background: isDark ? "rgba(88,28,135,0.25)" : "rgba(243,232,255,0.9)",
                      color: isDark ? "#f5f3ff" : "#5b21b6",
                      fontWeight: 900,
                      fontSize: "0.78rem",
                      textDecoration: "none",
                      fontFamily: "'Cairo',sans-serif",
                    }}
                  >
                    {ar ? "🎲 وضع مغامرة" : "🎲 Adventure"}
                  </Link>
                </div>

                {fallbackSuggestions.length > 0 ? (
                  <>
                    <h3
                      style={{
                        fontFamily: "'Cairo',sans-serif",
                        fontSize: "1rem",
                        fontWeight: 900,
                        color: t.text,
                        margin: "0 0 12px",
                        textAlign: "center",
                      }}
                    >
                      {ar ? "جرّب هالأماكن من نفس المحافظة" : "Try these in the same governorate"}
                    </h3>
                    <div className="h-scroll" dir={ar ? "rtl" : "ltr"} style={{ justifyContent: "center", gap: 12, paddingBottom: 8 }}>
                      {fallbackSuggestions.map((p, i) => (
                        <PlaceCardCompact
                          key={`fallback-${p.id}`}
                          place={p}
                          lang={lang}
                          theme={theme}
                          index={i}
                          distanceKm={
                            stripRef
                              ? distanceKmToPlace(stripRef.lat, stripRef.lng, p)
                              : null
                          }
                        />
                      ))}
                    </div>
                  </>
                ) : null}
              </div>
            ) : null}
          </div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 22 }}>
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
                        fontSize: "1.08rem",
                        fontWeight: 900,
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
                  suggestionReason={explainPlaceSuggestion({
                    ar,
                    place: p,
                    distanceKm: dKm,
                    sortMode,
                    featureFilterIds: favoritesOnly ? [] : featureFilterIds,
                  })}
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
          className="dalni-fab-quiz"
          aria-label={ar ? "Dalni Surprise — مزاج وموقع ثم نرد" : "Dalni Surprise — mood, location, roll"}
          title={ar ? "خلّي دلّني يختار لك من نتائجك — أو فاجئني فورًا" : "Dalni Surprise from your results — or instant surprise"}
          onClick={() => setQuizOpen(true)}
          style={{
            position: "fixed",
            ...(ar ? { left: "max(16px, env(safe-area-inset-left, 0px))" } : { right: "max(16px, env(safe-area-inset-right, 0px))" }),
            bottom: "calc(182px + env(safe-area-inset-bottom, 0px))",
            zIndex: 140,
            minWidth: 58,
            height: 58,
            padding: "0 16px",
            borderRadius: 100,
            cursor: "pointer",
            background: "linear-gradient(145deg, #00e8b0, #00c896 40%, #00a87e)",
            color: "#0b0e17",
            fontSize: "1.35rem",
            fontWeight: 800,
            fontFamily: "'Cairo','Tajawal',sans-serif",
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
