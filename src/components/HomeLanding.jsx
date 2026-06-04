import { useState, useMemo, useEffect, useCallback, useRef } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { usePlatform } from "@dalni/brand";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { CATEGORIES } from "../data/categories.js";
import { PLACES } from "../data/places.js";
import { T, fontSans, tokens } from "../theme.js";
import { AMMAN_CENTER, distanceKmToPlace, PRECISE_GEO_OPTIONS } from "../utils/geo.js";
import { usePreciseUserLocation } from "../hooks/usePreciseUserLocation.js";
import { normalizeSearchQuery } from "../utils/matchSearch.js";
import { formatRating, formatIntForLang, shouldShowPlaceRating } from "../utils/format.js";
import { PlaceCardCompact } from "./PlaceCardCompact.jsx";
import { RandomPlaceQuizModal } from "./RandomPlaceQuizModal.jsx";
import { HamburgerNavMenu } from "./HamburgerNavMenu.jsx";
import { loadLastBrowseCategory, rememberBrowseCategory } from "../utils/dalniLightProfile.js";
import {
  dismissHomeTimeSuggestion,
  getHomeTimeSuggestion,
  homeTimeSuggestionDismissKey,
} from "../utils/homeTimeSuggestion.js";
import { OnboardingOverlay } from "./OnboardingOverlay.jsx";
import { parseSearchIntent, enrichQueryWithIntent } from "../utils/smartSearchIntent.js";
import { resolveWeeklyPicks } from "../utils/weeklyPicksEngine.js";
import { loadDiceStyle, loadDiceCustomDataUrl } from "../utils/diceUiPrefs.js";
import { DiceAppearanceModal, DiceMark } from "./DiceAppearanceModal.jsx";
import { useLongPress } from "../hooks/useLongPress.js";

const ACCENT = tokens.color.primary;

const PLACE_IMG = `${import.meta.env?.BASE_URL ?? "/"}places/`;
const CAT_COVER = {
  tourism: `${PLACE_IMG}petra.jpg`,
  nature: `${PLACE_IMG}wadi-rum.jpg`,
  restaurant: `${PLACE_IMG}restaurant-dining.jpg`,
  cafe: `${PLACE_IMG}coffee-bar.jpg`,
  shopping: `${PLACE_IMG}shopping-arcade.jpg`,
  entertainment: `${PLACE_IMG}entertainment-venue.jpg`,
};

const HOME_CATS = CATEGORIES.filter((c) => c.value);

const MOOD_CHIPS = [
  { key: "رايق", ar: "رايق 😌", en: "Chill 😌" },
  { key: "فخم", ar: "فخم 😎", en: "Fancy 😎" },
  { key: "مع الأصدقاء", ar: "مع الأصدقاء 🔥", en: "With friends 🔥" },
  { key: "عائلي", ar: "عائلي 👨‍👩‍👧", en: "Family 👨‍👩‍👧" },
  { key: "مغامرة", ar: "مغامرة 👀", en: "Adventure 👀" },
  { key: "جديد ومميز", ar: "جديد ومميز ✨", en: "Fresh & special ✨" },
];

const SEARCH_SMART_SUGGESTIONS_AR = [
  "مكان هادي للدراسة",
  "مطعم رخيص",
  "مكان مفتوح هسا",
  "قعدة مع الأصدقاء",
  "طلعة فخمة",
];
const SEARCH_SMART_SUGGESTIONS_EN = [
  "quiet place to study",
  "cheap restaurant",
  "open now",
  "friends hangout",
  "fancy night out",
];

function readWeatherHint() {
  try {
    const w = localStorage.getItem("dalni:weatherHint");
    if (w === "rainy" || w === "sunny" || w === "cloudy") return w;
  } catch {
    /* */
  }
  return "auto";
}

export function HomeLanding() {
  const { lang, theme } = useSettings();
  const platform = usePlatform();
  const { isAuthed } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const [q, setQ] = useState(() => normalizeSearchQuery(searchParams.get("q") || ""));
  const [menuOpen, setMenuOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState(null);
  const [weatherHint, setWeatherHint] = useState(readWeatherHint);
  const [diceUiOpen, setDiceUiOpen] = useState(false);
  const [diceStyle, setDiceStyle] = useState(() => loadDiceStyle());
  const [diceCustomUrl, setDiceCustomUrl] = useState(() => loadDiceCustomDataUrl());
  const [timeTick, setTimeTick] = useState(0);
  const [searchFocused, setSearchFocused] = useState(false);
  const [timeSuggestionHiddenKey, setTimeSuggestionHiddenKey] = useState(() => {
    try {
      return localStorage.getItem("dalni.homeTimeSuggestion.dismissed") || "";
    } catch {
      return "";
    }
  });
  const searchBlurTimer = useRef(null);
  const userLoc = usePreciseUserLocation();

  const timeSuggestion = useMemo(
    () =>
      getHomeTimeSuggestion({
        hour: new Date().getHours(),
        lastCategory: loadLastBrowseCategory(),
        hasLocation: Boolean(userLoc),
      }),
    [userLoc, timeTick],
  );

  const showTimeSuggestion =
    timeSuggestionHiddenKey !== homeTimeSuggestionDismissKey(timeSuggestion.slotId);

  const dismissTimeSuggestion = useCallback(() => {
    dismissHomeTimeSuggestion(timeSuggestion.slotId);
    setTimeSuggestionHiddenKey(homeTimeSuggestionDismissKey(timeSuggestion.slotId));
  }, [timeSuggestion.slotId]);

  const timeSuggestionCtaTo = useCallback(
    (cta) => {
      if (cta.searchQuery) {
        const raw = ar ? cta.searchQuery.ar : cta.searchQuery.en;
        const intent = parseSearchIntent(raw);
        const v = enrichQueryWithIntent(raw, intent);
        return `/browse?q=${encodeURIComponent(v)}`;
      }
      return cta.to;
    },
    [ar],
  );

  const clearSearchBlurTimer = () => {
    if (searchBlurTimer.current) {
      clearTimeout(searchBlurTimer.current);
      searchBlurTimer.current = null;
    }
  };

  const openSearchSuggestions = () => {
    clearSearchBlurTimer();
    setSearchFocused(true);
  };

  const scheduleCloseSearchSuggestions = () => {
    clearSearchBlurTimer();
    searchBlurTimer.current = setTimeout(() => setSearchFocused(false), 160);
  };

  const applySmartSuggestion = (text) => {
    const raw = normalizeSearchQuery(text);
    setQ(raw);
    const intent = parseSearchIntent(raw);
    const v = enrichQueryWithIntent(raw, intent);
    setSearchFocused(false);
    navigate(v ? `/browse?q=${encodeURIComponent(v)}` : "/browse");
  };

  useEffect(() => () => clearSearchBlurTimer(), []);

  const persistWeather = useCallback((w) => {
    setWeatherHint(w);
    try {
      if (w === "auto") localStorage.removeItem("dalni:weatherHint");
      else localStorage.setItem("dalni:weatherHint", w);
    } catch {
      /* */
    }
  }, []);

  useEffect(() => {
    const id = setInterval(() => setTimeTick((x) => x + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    setDiceStyle(loadDiceStyle());
    setDiceCustomUrl(loadDiceCustomDataUrl());
  }, [diceUiOpen]);

  const openDiceUi = useCallback(() => {
    try {
      if (typeof navigator !== "undefined" && navigator.vibrate) navigator.vibrate(14);
    } catch {
      /* */
    }
    setDiceUiOpen(true);
  }, []);

  const { longPressHandlers, consumeIfLongPress } = useLongPress(openDiceUi, { ms: 520 });

  useEffect(() => {
    const fromUrl = normalizeSearchQuery(searchParams.get("q") || "");
    if (fromUrl) setQ(fromUrl);
  }, [searchParams]);

  const refPt = userLoc ? { lat: userLoc.lat, lng: userLoc.lng } : AMMAN_CENTER;

  const nearbyPlaces = useMemo(() => {
    const dist = (p) => distanceKmToPlace(refPt.lat, refPt.lng, p);
    return [...PLACES].sort((a, b) => dist(a) - dist(b)).slice(0, 12);
  }, [refPt.lat, refPt.lng]);

  const weekly = useMemo(
    () =>
      resolveWeeklyPicks(
        { now: new Date(), weather: weatherHint, selectedMoodAr: selectedMood },
        PLACES,
      ),
    [weatherHint, selectedMood, timeTick],
  );
  const weekPicks = weekly.places;

  const featuredPick = useMemo(() => {
    const pool = nearbyPlaces.length >= 4 ? nearbyPlaces : [...PLACES];
    const rated = pool.filter((p) => shouldShowPlaceRating(p.rating));
    if (rated.length) {
      return [...rated].sort(
        (a, b) =>
          Number(b.rating) - Number(a.rating) || (b.reviewCount || 0) - (a.reviewCount || 0)
      )[0];
    }
    return pool[0] ?? null;
  }, [nearbyPlaces]);

  useEffect(() => {
    const open = () => setQuizOpen(true);
    window.addEventListener("dalni-open-quiz", open);
    return () => window.removeEventListener("dalni-open-quiz", open);
  }, []);

  const onSearch = (e) => {
    e.preventDefault();
    const raw = normalizeSearchQuery(q);
    const intent = parseSearchIntent(raw);
    const v = enrichQueryWithIntent(raw, intent);
    if (v) navigate(`/browse?q=${encodeURIComponent(v)}`);
    else navigate("/browse");
  };

  const cardShadow = isDark ? "0 14px 40px rgba(0,0,0,0.35)" : "0 14px 40px rgba(15,23,42,0.08)";

  const pageBg = isDark
    ? "radial-gradient(ellipse 100% 52% at 50% -6%, rgba(0,200,150,0.12) 0%, transparent 52%), linear-gradient(168deg, #101b32 0%, #0b0e17 44%, #040508 100%)"
    : t.bg;

  return (
    <div
      className={`home-landing home-landing--${platform}`}
      style={{
        fontFamily: ar ? "'Cairo', 'Tajawal', system-ui, sans-serif" : fontSans(ar),
        background: pageBg,
        backgroundAttachment: "fixed",
        color: t.text,
        overflowX: "hidden",
        minHeight: "100%",
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <header
        style={{
          position: "relative",
          background: isDark ? "transparent" : t.bg,
          padding: `calc(18px + env(safe-area-inset-top, 0px)) max(14px, env(safe-area-inset-left, 0px)) 62px max(14px, env(safe-area-inset-right, 0px))`,
          borderRadius: "0 0 28px 28px",
          overflow: "visible",
          borderBottom: isDark ? "1px solid rgba(0,200,150,0.12)" : `1px solid ${t.border}`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: isDark
              ? "radial-gradient(ellipse 85% 60% at 50% 0%, rgba(0,200,150,0.09) 0%, transparent 68%), radial-gradient(ellipse 50% 40% at 80% 20%, rgba(0,200,150,0.04) 0%, transparent 58%)"
              : "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(0,200,150,0.08) 0%, transparent 72%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -24,
            [ar ? "left" : "right"]: -16,
            width: 140,
            height: 140,
            borderRadius: "50%",
            background: "rgba(0,200,150,0.035)",
            pointerEvents: "none",
          }}
        />

        <div
          className={`home-header-row${platform === "web" ? " home-header-row--web" : ""}`}
          style={{
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            position: "relative",
            zIndex: platform === "app" && menuOpen ? 200 : 1,
            direction: "ltr",
          }}
        >
          <div className="home-header-burger">
            <HamburgerNavMenu onOpenChange={setMenuOpen} />
          </div>

          <div
            className="home-header-center"
            dir={ar ? "rtl" : "ltr"}
            style={{ paddingTop: 2, paddingInline: 6, flex: 1, minWidth: 0 }}
          >
            <h1
              style={{
                margin: 0,
                textAlign: "center",
                fontSize: "1.72rem",
                fontWeight: 900,
                letterSpacing: "-0.02em",
                lineHeight: 1.1,
                fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                background: "linear-gradient(92deg, #00e8b0, #00c896 42%, #009f72)",
                WebkitBackgroundClip: "text",
                backgroundClip: "text",
                color: "transparent",
              }}
            >
              {ar ? "دلّني" : "Dallni"}
            </h1>
            <p
              style={{
                margin: "10px 0 0",
                fontSize: "0.92rem",
                fontWeight: 700,
                color: isDark ? "rgba(238,242,255,0.72)" : t.muted,
                lineHeight: 1.45,
                textAlign: "center",
                maxWidth: 360,
                marginInline: "auto",
                fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
              }}
            >
              {ar ? "وين نفسك تطلع اليوم؟ 👀" : "Where do you feel like going today? 👀"}
            </p>
            {platform === "web" && (
              <p
                style={{
                  margin: "10px 0 0",
                  fontSize: "0.78rem",
                  fontWeight: 600,
                  color: t.muted,
                  lineHeight: 1.55,
                  maxWidth: 420,
                  marginInline: "auto",
                  textAlign: "center",
                }}
              >
                {ar
                  ? "اكتشف مطاعم ومقاهي ووجهات في الأردن — تصفّح بحرية على الشاشة الكبيرة."
                  : "Discover restaurants, cafés, and destinations across Jordan — browse comfortably on a large screen."}
              </p>
            )}
            {!userLoc ? (
              <>
                <p
                  style={{
                    margin: "8px 0 10px",
                    fontSize: "0.72rem",
                    fontWeight: 600,
                    color: t.muted,
                    lineHeight: 1.55,
                    maxWidth: 280,
                    marginInline: "auto",
                    textAlign: "center",
                  }}
                >
                  {ar ? "للمسافات والاقتراحات الأدقّ حولك." : "For distances and smarter picks around you."}
                </p>
                <button
                  type="button"
                  className="card-press dalni-locate-cta"
                  onClick={() => {
                    if (typeof navigator !== "undefined" && navigator.geolocation) {
                      navigator.geolocation.getCurrentPosition(
                        () => window.location.reload(),
                        () => {},
                        PRECISE_GEO_OPTIONS
                      );
                    }
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "12px 22px",
                    borderRadius: 100,
                    border: "1px solid rgba(255,255,255,0.22)",
                    cursor: "pointer",
                    background: "linear-gradient(145deg, #00e8b0, #00c896 38%, #009f72)",
                    color: "#0b0e17",
                    fontWeight: 900,
                    fontSize: "0.9rem",
                    fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                    letterSpacing: "0.02em",
                    boxShadow: "0 10px 32px rgba(0,200,150,0.38)",
                    marginInline: "auto",
                  }}
                >
                  {ar ? "📍 فعّل موقعك الآن" : "📍 Turn on location"}
                </button>
              </>
            ) : (
              <button
                type="button"
                className="card-press"
                onClick={() => navigate(isAuthed ? "/map" : "/profile")}
                style={{
                  marginTop: 10,
                  background: t.surface,
                  border: `1px solid ${t.border}`,
                  borderRadius: 14,
                  cursor: "pointer",
                  padding: "10px 12px",
                  width: "100%",
                  maxWidth: 260,
                  marginInline: "auto",
                  display: "block",
                }}
              >
                <div
                  style={{
                    fontSize: "0.86rem",
                    fontWeight: 800,
                    color: t.text,
                    lineHeight: 1.35,
                    fontFamily: fontSans(ar),
                  }}
                >
                  {isAuthed
                    ? ar
                      ? "📍 الموقع مفعّل — افتح الخريطة"
                      : "📍 Location on — open map"
                    : ar
                      ? "سجّل الدخول لمزامنة المفضلة"
                      : "Log in to sync favorites"}
                </div>
              </button>
            )}
          </div>

          <div aria-hidden style={{ width: 48, height: 48, flexShrink: 0 }} />
        </div>

        <div
          style={{
            position: "absolute",
            left: "max(14px, env(safe-area-inset-left, 0px))",
            right: "max(14px, env(safe-area-inset-right, 0px))",
            bottom: -24,
            zIndex: 4,
            boxSizing: "border-box",
          }}
        >
          <form onSubmit={onSearch} style={{ margin: 0 }}>
            <div
              className="dalni-search-glass"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                minWidth: 0,
                width: "100%",
                background: isDark ? "rgba(16, 24, 44, 0.45)" : "rgba(255,255,255,0.82)",
                borderRadius: 22,
                padding: "13px 17px",
                boxShadow: isDark ? "0 12px 36px rgba(0,0,0,0.38), inset 0 1px 0 rgba(255,255,255,0.05)" : "0 10px 32px rgba(0,0,0,0.08)",
                border: isDark ? "1px solid rgba(0,200,150,0.2)" : `1px solid ${t.border2}`,
              }}
            >
              <span style={{ fontSize: "1.18rem", flexShrink: 0, opacity: 0.9 }} aria-hidden>
                🔍
              </span>
              <input
                type="search"
                name="q"
                autoComplete="off"
                enterKeyHint="search"
                aria-expanded={searchFocused}
                aria-controls="dalni-home-search-panel"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                onFocus={openSearchSuggestions}
                onBlur={scheduleCloseSearchSuggestions}
                placeholder={
                  ar
                    ? "اكتب شو بدك… مكان هادي، رخيص، للدراسة"
                    : "Type what you want… calm spot, budget-friendly, study…"
                }
                style={{
                  flex: 1,
                  minWidth: 0,
                  border: "none",
                  outline: "none",
                  fontSize: "1.05rem",
                  fontWeight: 600,
                  color: t.text,
                  background: "transparent",
                  fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                }}
              />
            </div>
          </form>
          {searchFocused ? (
            <div
              id="dalni-home-search-panel"
              className="dalni-search-suggestions"
              role="listbox"
              aria-label={ar ? "اقتراحات بحث ذكية" : "Smart search suggestions"}
              style={{
                marginTop: 8,
                borderRadius: 18,
                overflow: "hidden",
                border: isDark ? "1px solid rgba(0,200,150,0.22)" : `1px solid ${t.border}`,
                background: isDark ? "rgba(11,14,23,0.94)" : t.surface,
                boxShadow: isDark ? "0 18px 44px rgba(0,0,0,0.45)" : "0 14px 36px rgba(0,0,0,0.1)",
                backdropFilter: "blur(16px)",
                WebkitBackdropFilter: "blur(16px)",
              }}
            >
              <div
                style={{
                  padding: "8px 12px",
                  fontSize: "0.65rem",
                  fontWeight: 800,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                  color: ACCENT,
                  borderBottom: isDark ? "1px solid rgba(0,200,150,0.12)" : `1px solid ${t.border}`,
                  fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                }}
              >
                {ar ? "✨ جرّب تكتب…" : "✨ Try asking…"}
              </div>
              {(ar ? SEARCH_SMART_SUGGESTIONS_AR : SEARCH_SMART_SUGGESTIONS_EN).map((label) => (
                <button
                  key={label}
                  type="button"
                  role="option"
                  className="dalni-search-suggestion-row"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => applySmartSuggestion(label)}
                  style={{
                    display: "flex",
                    width: "100%",
                    alignItems: "center",
                    gap: 10,
                    padding: "12px 14px",
                    border: "none",
                    borderBottom: isDark ? "1px solid rgba(255,255,255,0.04)" : `1px solid ${t.border}`,
                    background: "transparent",
                    color: t.text,
                    cursor: "pointer",
                    textAlign: ar ? "right" : "left",
                    fontSize: "0.86rem",
                    fontWeight: 700,
                    fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                  }}
                >
                  <span aria-hidden style={{ opacity: 0.75, fontSize: "0.95rem" }}>
                    ✦
                  </span>
                  <span style={{ flex: 1 }}>{label}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      </header>

      {showTimeSuggestion ? (
        <div
          className="dalni-home-suggestion-wrap"
          role="region"
          aria-label={ar ? "اقتراح حسب الوقت" : "Time-based suggestion"}
          style={{
            padding: "42px max(16px, env(safe-area-inset-left, 0px)) 10px max(16px, env(safe-area-inset-right, 0px))",
          }}
        >
          <div
            style={{
              maxWidth: 560,
              margin: "0 auto",
              padding: "16px 44px 16px 16px",
              borderRadius: 20,
              border: isDark ? "1px solid rgba(0,200,150,0.28)" : `1px solid ${t.border}`,
              background: isDark ? "rgba(0,200,150,0.07)" : "rgba(0,200,150,0.06)",
              boxShadow: isDark ? "0 8px 24px rgba(0,0,0,0.22)" : "0 8px 22px rgba(0,0,0,0.06)",
              position: "relative",
            }}
          >
            <button
              type="button"
              className="card-press"
              onClick={dismissTimeSuggestion}
              aria-label={ar ? "إخفاء الاقتراح" : "Dismiss suggestion"}
              style={{
                position: "absolute",
                top: 10,
                insetInlineEnd: 10,
                width: 32,
                height: 32,
                borderRadius: 10,
                border: isDark ? "1px solid rgba(255,255,255,0.12)" : `1px solid ${t.border}`,
                background: isDark ? "rgba(8,12,20,0.65)" : t.surface,
                color: t.muted,
                cursor: "pointer",
                fontSize: "1.1rem",
                lineHeight: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: 0,
              }}
            >
              ×
            </button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div
              style={{
                fontSize: "0.92rem",
                fontWeight: 900,
                color: t.text,
                lineHeight: 1.45,
                fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
              }}
            >
              {ar ? timeSuggestion.titleAr : timeSuggestion.titleEn}
            </div>
            <p
              style={{
                margin: "8px 0 0",
                fontSize: "0.8rem",
                fontWeight: 600,
                color: t.muted,
                lineHeight: 1.5,
                fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
              }}
            >
              {ar ? timeSuggestion.subtitleAr : timeSuggestion.subtitleEn}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 14 }}>
              <Link
                to={timeSuggestionCtaTo(timeSuggestion.primary)}
                onClick={() => {
                  const to = timeSuggestion.primary.to;
                  if (to?.startsWith("/cat/")) rememberBrowseCategory(to.replace("/cat/", ""));
                }}
                className="card-press dalni-cta-premium-breath"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  padding: "10px 16px",
                  borderRadius: 100,
                  background: "linear-gradient(145deg, #00e8b0, #00c896 36%, #00996e)",
                  color: "#0b0e17",
                  fontWeight: 900,
                  fontSize: "0.82rem",
                  border: "1px solid rgba(255,255,255,0.18)",
                  textDecoration: "none",
                  fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                  boxShadow: "0 6px 18px rgba(0,200,150,0.22)",
                }}
              >
                {ar ? timeSuggestion.primary.labelAr : timeSuggestion.primary.labelEn}
              </Link>
              {timeSuggestion.secondary ? (
                <Link
                  to={timeSuggestionCtaTo(timeSuggestion.secondary)}
                  onClick={() => {
                    const to = timeSuggestion.secondary.to;
                    if (to?.startsWith("/cat/")) rememberBrowseCategory(to.replace("/cat/", ""));
                  }}
                  className="card-press"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    padding: "10px 16px",
                    borderRadius: 100,
                    background: timeSuggestion.secondary.purple
                      ? isDark
                        ? "rgba(88,28,135,0.42)"
                        : "rgba(124,58,237,0.1)"
                      : t.surface,
                    border: timeSuggestion.secondary.purple
                      ? isDark
                        ? "1px solid rgba(196,181,253,0.32)"
                        : "1px solid rgba(124,58,237,0.22)"
                      : `1px solid ${t.border}`,
                    color: timeSuggestion.secondary.purple
                      ? isDark
                        ? "#f5f3ff"
                        : "#5b21b6"
                      : t.text,
                    fontWeight: 900,
                    fontSize: "0.82rem",
                    textDecoration: "none",
                    fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                  }}
                >
                  {ar ? timeSuggestion.secondary.labelAr : timeSuggestion.secondary.labelEn}
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
      ) : null}

      <div
        style={{
          padding: "8px max(16px, env(safe-area-inset-left, 0px)) 14px max(16px, env(safe-area-inset-right, 0px))",
        }}
      >
        <div style={{ maxWidth: 560, margin: "0 auto" }}>
          <h2
            style={{
              margin: "0 0 12px",
              fontSize: "1rem",
              fontWeight: 900,
              color: t.text,
              fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
            }}
          >
            {ar ? "مزاجك" : "Your vibe"}
          </h2>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
            {MOOD_CHIPS.map((m) => {
              const on = selectedMood === m.key;
              return (
                <button
                  key={m.key}
                  type="button"
                  className={`dalni-home-mood-chip card-press${on ? " dalni-home-mood-chip--active" : ""}`}
                  onClick={() => setSelectedMood(on ? null : m.key)}
                  style={{
                    padding: "8px 14px",
                    borderRadius: 100,
                    border: on ? "1px solid rgba(0,232,176,0.85)" : `1px solid ${t.border}`,
                    background: on ? "rgba(0,200,150,0.16)" : t.surface,
                    color: t.text,
                    fontWeight: 800,
                    fontSize: "0.76rem",
                    cursor: "pointer",
                    fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                  }}
                >
                  {ar ? m.ar : m.en}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <RandomPlaceQuizModal
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        places={PLACES}
        copyVariant="home"
      />

      {featuredPick && (
        <div style={{ padding: "10px max(16px, env(safe-area-inset-left, 0px)) 22px max(16px, env(safe-area-inset-right, 0px))" }}>
          <div style={{ marginBottom: 14 }}>
            <h2
              style={{
                margin: 0,
                fontSize: "1.14rem",
                fontWeight: 900,
                color: t.text,
                fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                letterSpacing: "-0.02em",
              }}
            >
              {ar ? "👀 اقتراح لك" : "👀 Picked for you"}
            </h2>
            <p
              style={{
                margin: "8px 0 0",
                fontSize: "0.86rem",
                fontWeight: 600,
                color: isDark ? "rgba(238,242,255,0.62)" : t.muted,
                fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                lineHeight: 1.45,
              }}
            >
              {ar ? "مكان قريب + تقييم عالي" : "Nearby spot with a strong rating"}
            </p>
          </div>
          <Link
            to={`/place/${featuredPick.id}`}
            className="dalni-feature-pick dalni-feature-pick-premium card-press"
            style={{
              display: "block",
              textDecoration: "none",
              borderRadius: 22,
              overflow: "hidden",
              border: isDark ? "1px solid rgba(0,200,150,0.28)" : `1px solid rgba(0,200,150,0.22)`,
              background: isDark ? "rgba(8,12,20,0.92)" : t.surface,
              boxShadow: isDark ? "0 14px 40px rgba(0,0,0,0.42), 0 0 0 1px rgba(0,200,150,0.08)" : "0 12px 36px rgba(0,0,0,0.09)",
              backdropFilter: isDark ? "blur(14px)" : "none",
              WebkitBackdropFilter: isDark ? "blur(14px)" : "none",
            }}
          >
            <div className="dalni-feature-pick-shimmer" style={{ height: 220, position: "relative", background: t.card }}>
              {featuredPick.image ? (
                <img
                  src={featuredPick.image}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  style={{ width: "100%", height: "100%", objectFit: "cover", transform: "scale(1.04)" }}
                />
              ) : (
                <div
                  style={{
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "4rem",
                    background: `linear-gradient(135deg, ${featuredPick.color}, ${featuredPick.accent})`,
                  }}
                >
                  {featuredPick.emoji}
                </div>
              )}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  zIndex: 1,
                  background:
                    "linear-gradient(to top, rgba(4,5,8,0.95) 0%, rgba(5,8,14,0.55) 38%, rgba(0,0,0,0.22) 58%, rgba(0,200,150,0.1) 78%, transparent 100%)",
                  pointerEvents: "none",
                }}
              />
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  right: 0,
                  bottom: 0,
                  zIndex: 3,
                  padding: "20px 20px 18px",
                  color: "#fff",
                  fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                }}
              >
                <div
                  style={{
                    fontSize: "1.35rem",
                    fontWeight: 900,
                    lineHeight: 1.2,
                    letterSpacing: "-0.03em",
                    textShadow: "0 3px 22px rgba(0,0,0,0.65), 0 0 40px rgba(0,0,0,0.35)",
                  }}
                >
                  {ar ? featuredPick.nameAr : featuredPick.name}
                </div>
                {shouldShowPlaceRating(featuredPick.rating) && (
                  <div
                    style={{
                      marginTop: 10,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: "0.95rem",
                      fontWeight: 800,
                      color: "#c5fff0",
                    }}
                  >
                    <span aria-hidden>⭐</span>
                    <span>{formatRating(featuredPick.rating, lang)}</span>
                    {featuredPick.reviewCount ? (
                      <span style={{ opacity: 0.88, fontWeight: 600, fontSize: "0.82rem" }}>
                        ({formatIntForLang(featuredPick.reviewCount, lang)}{" "}
                        {ar ? "تقييم" : "reviews"})
                      </span>
                    ) : null}
                  </div>
                )}
              </div>
            </div>
            <div
              style={{
                padding: "16px 20px 20px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 14,
                background: isDark ? "rgba(6,10,18,0.88)" : "rgba(255,255,255,0.94)",
              }}
            >
              <span
                style={{
                  fontSize: "0.84rem",
                  fontWeight: 700,
                  color: isDark ? "rgba(238,242,255,0.7)" : t.muted,
                  fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                  flex: 1,
                  minWidth: 0,
                  lineHeight: 1.4,
                }}
              >
                {ar ? "جاهز تكتشف التفاصيل؟" : "Ready to see details?"}
              </span>
              <span
                className="dalni-play-cta dalni-cta-premium-breath"
                style={{
                  flexShrink: 0,
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 6,
                  padding: "12px 22px",
                  borderRadius: 14,
                  background: "linear-gradient(145deg, #00e8b0, #00c896 36%, #00996e)",
                  color: "#0b0e17",
                  fontWeight: 900,
                  fontSize: "0.88rem",
                  fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                  boxShadow: "0 8px 26px rgba(0,200,150,0.32)",
                  border: "1px solid rgba(255,255,255,0.2)",
                }}
              >
                {ar ? "اكتشف المكان" : "Discover"}
              </span>
            </div>
          </Link>
        </div>
      )}

      <div style={{ padding: "28px max(16px, env(safe-area-inset-left, 0px)) 10px max(16px, env(safe-area-inset-right, 0px))" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 900, color: t.text }}>
            {ar ? "التصنيفات" : "Categories"}
          </h2>
          <Link
            to="/cat/tourism"
            style={{
              fontSize: "0.82rem",
              fontWeight: 800,
              color: ACCENT,
              textDecoration: "none",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            {ar ? "الكل ←" : "All →"}
          </Link>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 8,
            marginBottom: 14,
            alignItems: "center",
          }}
        >
          {[
            { to: "/browse", ar: "ترند 🔥", en: "Trending 🔥" },
            { to: "/cat/restaurant", ar: "رخيص 💸", en: "Cheap 💸" },
            { to: "/cat/cafe", ar: "فاخر ✨", en: "Luxury ✨" },
          ].map((chip) => (
            <Link
              key={chip.to}
              to={chip.to}
              onClick={() => {
                if (chip.to.startsWith("/cat/")) rememberBrowseCategory(chip.to.replace("/cat/", ""));
              }}
              className="card-press"
              style={{
                padding: "6px 12px",
                borderRadius: 100,
                fontSize: "0.72rem",
                fontWeight: 800,
                textDecoration: "none",
                background: t.surface,
                border: `1px solid ${t.border}`,
                color: t.text,
                fontFamily: fontSans(ar),
              }}
            >
              {ar ? chip.ar : chip.en}
            </Link>
          ))}
        </div>

        <div className="h-scroll home-category-cards" style={{ gap: 16, paddingBottom: 8 }}>
          {HOME_CATS.map((c) => (
            <Link
              key={c.slug}
              to={`/cat/${c.slug}`}
              onClick={() => rememberBrowseCategory(c.slug)}
              className="home-cat-card card-press"
              style={{
                flex: "0 0 auto",
                width: 108,
                height: 118,
                borderRadius: 20,
                overflow: "hidden",
                position: "relative",
                textDecoration: "none",
                boxShadow: isDark ? "0 10px 28px rgba(0,0,0,0.4)" : "0 10px 28px rgba(0,0,0,0.1)",
                border: `1px solid ${t.border}`,
              }}
            >
              <img
                src={CAT_COVER[c.value] || CAT_COVER.tourism}
                alt=""
                loading="lazy"
                decoding="async"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  backdropFilter: "blur(5px)",
                  WebkitBackdropFilter: "blur(5px)",
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.62) 0%, rgba(0,0,0,0.28) 45%, rgba(0,0,0,0.06) 100%)",
                }}
              />
              <span
                style={{
                  position: "absolute",
                  bottom: 10,
                  left: 8,
                  right: 8,
                  color: "#fff",
                  fontSize: "0.78rem",
                  fontWeight: 800,
                  textAlign: "center",
                  lineHeight: 1.2,
                  textShadow: "0 2px 8px rgba(0,0,0,0.5)",
                }}
              >
                {ar ? c.labelAr : c.labelEn}
              </span>
            </Link>
          ))}
        </div>
      </div>

      <div style={{ padding: "28px max(16px, env(safe-area-inset-left, 0px)) 10px max(16px, env(safe-area-inset-right, 0px))" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 12,
            gap: 8,
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.12rem", fontWeight: 900, color: t.text, fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar) }}>
            {ar ? "قريب منك" : "Near you"}
          </h2>
          <Link
            to="/browse"
            style={{
              fontSize: "0.82rem",
              fontWeight: 800,
              color: ACCENT,
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            {ar ? "الكل ←" : "All →"}
          </Link>
        </div>
        <p
          style={{
            margin: "0 0 12px",
            fontSize: "0.74rem",
            color: t.muted,
            lineHeight: 1.45,
            fontFamily: fontSans(ar),
          }}
        >
          {userLoc
            ? ar
              ? "الترتيب حسب بُعدك من كل مكان (GPS)."
              : "Sorted by distance from you (GPS)."
            : ar
              ? "بدون موقع نعرض تقريباً من وسط عمان — فعّل الموقع من الأعلى لأدق مسافة."
              : "Without location we approximate from downtown Amman — enable location above for accuracy."}
        </p>
        <div className="h-scroll" style={{ gap: 12, paddingBottom: 4 }} dir={ar ? "rtl" : "ltr"}>
          {nearbyPlaces.map((p, i) => (
            <PlaceCardCompact
              key={p.id}
              place={p}
              lang={lang}
              theme={theme}
              index={i}
              distanceKm={distanceKmToPlace(refPt.lat, refPt.lng, p)}
            />
          ))}
        </div>
      </div>

      <div style={{ padding: "16px max(16px, env(safe-area-inset-left, 0px)) 28px max(16px, env(safe-area-inset-right, 0px))" }}>
        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 10,
            marginBottom: 10,
          }}
        >
          <div style={{ flex: 1, minWidth: 0 }}>
            <h2
              style={{
                margin: 0,
                fontSize: "1.12rem",
                fontWeight: 900,
                color: t.text,
                fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                lineHeight: 1.25,
              }}
            >
              {ar ? weekly.headlineAr : weekly.headlineEn}
            </h2>
            <p
              style={{
                margin: "6px 0 0",
                fontSize: "0.78rem",
                fontWeight: 600,
                color: t.muted,
                lineHeight: 1.45,
                fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
              }}
            >
              {ar ? weekly.subtitleAr : weekly.subtitleEn}
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
              {[
                { key: "auto", ar: "تلقائي", en: "Auto" },
                { key: "sunny", ar: "مشمس ☀️", en: "Sunny" },
                { key: "rainy", ar: "ماطر 🌧️", en: "Rainy" },
                { key: "cloudy", ar: "غائم ☁️", en: "Cloudy" },
              ].map((w) => (
                <button
                  key={w.key}
                  type="button"
                  className="card-press"
                  onClick={() => persistWeather(w.key)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 100,
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    border:
                      weatherHint === w.key ? "1px solid rgba(0,232,176,0.75)" : `1px solid ${t.border}`,
                    background: weatherHint === w.key ? "rgba(0,200,150,0.12)" : t.surface,
                    color: t.text,
                    cursor: "pointer",
                    fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                  }}
                >
                  {ar ? w.ar : w.en}
                </button>
              ))}
            </div>
          </div>
          <Link
            to="/browse"
            style={{
              fontSize: "0.82rem",
              fontWeight: 800,
              color: ACCENT,
              textDecoration: "none",
              whiteSpace: "nowrap",
              paddingTop: 2,
            }}
          >
            {ar ? "المزيد ←" : "More →"}
          </Link>
        </div>

        <div
          className="week-picks-swiper"
          role="region"
          aria-label={ar ? "اختيارات الأسبوع — اسحب للتنقل" : "Week's picks — swipe to browse"}
        >
          {weekPicks.map((p) => {
            const title = ar ? p.nameAr : p.name;
            const desc = ar ? p.descriptionAr : p.description;
            const short = desc.length > 110 ? `${desc.slice(0, 110)}…` : desc;
            return (
              <article
                key={p.id}
                style={{
                  borderRadius: 24,
                  overflow: "hidden",
                  background: t.card,
                  border: `1px solid ${t.border}`,
                  boxShadow: cardShadow,
                  position: "relative",
                }}
              >
                <div style={{ height: 228, position: "relative" }}>
                  {p.image ? (
                    <img
                      src={p.image}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : (
                    <div
                      style={{
                        height: "100%",
                        background: `linear-gradient(135deg, ${p.color}, ${p.accent})`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "4rem",
                      }}
                    >
                      {p.emoji}
                    </div>
                  )}
                  <div
                    style={{
                      position: "absolute",
                      inset: 0,
                      background:
                        "linear-gradient(to top, rgba(5,8,14,0.88) 0%, rgba(0,0,0,0.42) 45%, rgba(0,200,150,0.12) 70%, transparent 100%)",
                    }}
                  />
                  <div
                    style={{
                      position: "absolute",
                      bottom: 0,
                      left: 0,
                      right: 0,
                      padding: "16px 18px",
                      color: "#fff",
                    }}
                  >
                    <h3 style={{ margin: "0 0 6px", fontSize: "1.15rem", fontWeight: 900 }}>{title}</h3>
                    <p style={{ margin: 0, fontSize: "0.82rem", lineHeight: 1.55, opacity: 0.95 }}>{short}</p>
                  </div>
                </div>
                <div
                  style={{
                    padding: "12px 16px 16px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                  }}
                >
                  <Link
                    to={`/place/${p.id}`}
                    className="card-press dalni-week-pick-cta"
                    style={{
                      fontWeight: 900,
                      fontSize: "0.86rem",
                      color: "#0b0e17",
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      padding: "10px 16px",
                      borderRadius: 14,
                      background: "linear-gradient(145deg, #00e8b0, #00c896 36%, #00996e)",
                      border: "1px solid rgba(255,255,255,0.2)",
                      boxShadow: "0 8px 22px rgba(0,200,150,0.22)",
                      fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
                    }}
                  >
                    {ar ? "اكتشف المكان" : "Discover"}
                  </Link>
                  <span
                    style={{
                      padding: "8px 12px",
                      borderRadius: 100,
                      background: "rgba(0,200,150,0.12)",
                      border: "1px solid rgba(0,200,150,0.35)",
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      color: ACCENT,
                    }}
                  >
                    {ar ? "⭐ مميز" : "⭐ Featured"}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      <div style={{ padding: "8px 16px 32px", textAlign: "center" }}>
        <Link
          to="/browse"
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            padding: "14px 28px",
            borderRadius: 100,
            background: "rgba(0,200,150,0.12)",
            border: "1px solid rgba(0,200,150,0.4)",
            color: ACCENT,
            fontWeight: 800,
            fontSize: "0.92rem",
            textDecoration: "none",
            fontFamily: fontSans(ar),
            boxShadow: "0 8px 28px rgba(0,200,150,0.15)",
          }}
        >
          {ar ? "استكشاف الأماكن ←" : "Browse places →"}
        </Link>
      </div>

      <button
        type="button"
        className="dalni-home-surprise-fab dalni-fab-ripple card-press"
        aria-label={ar ? "اختارلي مكان — اضغط مطوّل لتغيير شكل النرد" : "Pick a place — long-press to change dice look"}
        style={{ fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar) }}
        {...longPressHandlers}
        onClick={() => {
          if (consumeIfLongPress()) return;
          setQuizOpen(true);
        }}
      >
        <span className="dalni-home-surprise-fab-inner">
          <DiceMark style={diceStyle} customDataUrl={diceCustomUrl} size={28} />
          <span>{ar ? "اختارلي مكان" : "Pick for me"}</span>
        </span>
      </button>

      <DiceAppearanceModal
        open={diceUiOpen}
        onClose={() => setDiceUiOpen(false)}
        diceStyle={diceStyle}
        customDataUrl={diceCustomUrl}
        onPreview={(s, url) => {
          setDiceStyle(s);
          setDiceCustomUrl(url);
        }}
      />

      <OnboardingOverlay />
    </div>
  );
}
