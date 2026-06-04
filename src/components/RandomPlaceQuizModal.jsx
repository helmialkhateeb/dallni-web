import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { T, fontSans } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { pickPlaceByQuiz } from "../utils/pickPlaceByQuiz.js";
import { GOVERNORATE_OPTIONS, formatQuizAreaLabel } from "../data/places.js";
import { CATEGORIES } from "../data/categories.js";
import { PLACE_FEATURE_DEFS } from "../data/placeFeatures.js";
import { usePreciseUserLocation } from "../hooks/usePreciseUserLocation.js";
import { distanceKmToPlace } from "../utils/geo.js";
import { formatIntForLang, formatRating, shouldShowPlaceRating, toAr } from "../utils/format.js";

const ROLL_MS = 1900;

/** خطوات الرحلة بعد الـ hub */
const STEP_KEYS = ["mood", "where", "area", "budget", "vibe"];

function governoratesForQuiz(places, category) {
  let pool = places;
  if (category) pool = pool.filter((p) => p.category === category);
  const set = new Set(pool.map((p) => p.governorate).filter(Boolean));
  return GOVERNORATE_OPTIONS.filter((o) => set.has(o.value));
}

const AREA_CAP = 36;

function areasForQuiz(places, category, governorate) {
  let pool = places;
  if (category) pool = pool.filter((p) => p.category === category);
  if (governorate) pool = pool.filter((p) => p.governorate === governorate);
  const counts = new Map();
  for (const p of pool) {
    const a = String(p.area || "").trim();
    if (!a) continue;
    counts.set(a, (counts.get(a) || 0) + 1);
  }
  let arr = [...counts.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0], "ar"));
  if (arr.length > AREA_CAP) arr = arr.slice(0, AREA_CAP);
  return arr.map(([area]) => area);
}

/** جميع فئات التطبيق المعتمدة — تُعرض دائماً بغض النظر عن قائمة النتائج الحالية */
function moodCategoryOptionsAll(ar) {
  const list = CATEGORIES.filter((c) => c.value);
  const opts = list.map((c) => ({
    key: c.slug,
    category: c.value,
    label: `${c.icon} ${ar ? c.labelAr : c.labelEn}`,
  }));
  opts.push({
    key: "surprise",
    category: null,
    label: ar ? "🎯 مفاجأة — جميع الفئات" : "🎯 Surprise — all categories",
  });
  return opts;
}

/** خصائص موجودة فعلياً ضمن الأماكن (والفئة إن اخترتها) — مثل فلاتر القائمة */
function vibeOptionsFromPlaces(places, category, ar) {
  let pool = Array.isArray(places) ? places : [];
  if (category) pool = pool.filter((p) => p.category === category);
  const freq = new Map();
  for (const p of pool) {
    for (const f of p.features || []) {
      if (typeof f === "string" && f) freq.set(f, (freq.get(f) || 0) + 1);
    }
  }
  const ordered = [...PLACE_FEATURE_DEFS].sort(
    (a, b) =>
      (freq.get(b.id) || 0) - (freq.get(a.id) || 0) ||
      (ar ? a.labelAr.localeCompare(b.labelAr, "ar") : a.labelEn.localeCompare(b.labelEn, "en")),
  );
  const defs = ordered.filter((d) => (freq.get(d.id) || 0) > 0).slice(0, 14);
  const any = {
    key: "any",
    featureId: null,
    label: ar ? "🎲 بدون خاصية محددة" : "🎲 No specific feature",
  };
  const rows = defs.map((d) => ({
    key: d.id,
    featureId: d.id,
    label: ar ? `${d.labelAr}` : `${d.labelEn}`,
  }));
  return [any, ...rows];
}

function budgetOptions(ar) {
  return ar
    ? [
        { key: "any", priceRange: null, label: "🎲 أي ميزانية" },
        { key: "cheap", priceRange: "cheap", label: "💸 رخيص" },
        { key: "medium", priceRange: "medium", label: "💰 متوسط" },
        { key: "expensive", priceRange: "expensive", label: "💎 فاخر" },
      ]
    : [
        { key: "any", priceRange: null, label: "🎲 Any budget" },
        { key: "cheap", priceRange: "cheap", label: "💸 Budget" },
        { key: "medium", priceRange: "medium", label: "💰 Mid-range" },
        { key: "expensive", priceRange: "expensive", label: "💎 Upscale" },
      ];
}

function emptyAnswers() {
  return {
    category: null,
    governorate: null,
    area: null,
    priceRange: null,
    featureId: null,
    nearMe: false,
  };
}

export function RandomPlaceQuizModal({ open, onClose, places, copyVariant = "browse" }) {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const ui = fontSans(ar);
  const navigate = useNavigate();
  const userLoc = usePreciseUserLocation();

  const [screen, setScreen] = useState("hub");
  const [answers, setAnswers] = useState(emptyAnswers);
  const [picked, setPicked] = useState(null);
  const [excludeIds, setExcludeIds] = useState([]);

  const answersRef = useRef(answers);
  const excludeIdsRef = useRef(excludeIds);
  answersRef.current = answers;
  excludeIdsRef.current = excludeIds;

  const pickOpts = useMemo(
    () => ({
      userLat: userLoc?.lat,
      userLng: userLoc?.lng,
    }),
    [userLoc?.lat, userLoc?.lng],
  );

  const reset = useCallback(() => {
    setScreen("hub");
    setAnswers(emptyAnswers());
    setPicked(null);
    setExcludeIds([]);
  }, []);

  useEffect(() => {
    if (open) reset();
  }, [open, reset]);

  const govRows = useMemo(() => governoratesForQuiz(places, answers.category), [places, answers.category]);
  const areaRows = useMemo(
    () => areasForQuiz(places, answers.category, answers.governorate),
    [places, answers.category, answers.governorate],
  );

  const moodRows = useMemo(() => moodCategoryOptionsAll(ar), [ar]);
  const vibeRows = useMemo(() => vibeOptionsFromPlaces(places, answers.category, ar), [places, answers.category, ar]);

  const runPick = useCallback(
    (nextAnswers, extraExclude = []) => {
      const ex = [...excludeIdsRef.current, ...extraExclude].filter(Boolean);
      const p = pickPlaceByQuiz(places, nextAnswers, { ...pickOpts, excludeIds: ex });
      setPicked(p);
      return p;
    },
    [places, pickOpts],
  );

  const startRoll = useCallback(
    (nextAnswers, extraExclude = []) => {
      setScreen("rolling");
      window.setTimeout(() => {
        runPick(nextAnswers, extraExclude);
        setScreen("reveal");
      }, ROLL_MS);
    },
    [runPick],
  );

  const goHub = () => {
    reset();
  };

  const goBack = () => {
    if (screen === "hub" || screen === "rolling") {
      onClose();
      return;
    }
    if (screen === "reveal") {
      setScreen("vibe");
      setPicked(null);
      return;
    }
    if (screen === "mood") {
      setScreen("hub");
      setAnswers(emptyAnswers());
      return;
    }
    if (screen === "where") {
      setScreen("mood");
      setAnswers((a) => ({ ...emptyAnswers(), category: a.category }));
      return;
    }
    if (screen === "area") {
      setScreen("where");
      setAnswers((a) => ({ ...a, area: null }));
      return;
    }
    if (screen === "budget") {
      if (answers.governorate && !answers.nearMe) {
        setScreen("area");
        setAnswers((a) => ({ ...a, priceRange: null }));
      } else {
        setScreen("where");
        setAnswers((a) => ({
          ...a,
          governorate: null,
          area: null,
          nearMe: false,
          priceRange: null,
        }));
      }
      return;
    }
    if (screen === "vibe") {
      setScreen("budget");
      setAnswers((a) => ({ ...a, featureId: null }));
    }
  };

  const surpriseInstant = () => {
    setExcludeIds([]);
    const base = {
      ...emptyAnswers(),
      nearMe: Boolean(userLoc),
    };
    setAnswers(base);
    startRoll(base, []);
  };

  const startJourney = () => {
    setAnswers(emptyAnswers());
    setExcludeIds([]);
    setScreen("mood");
  };

  const pickMood = (category) => {
    setAnswers((a) => ({ ...a, category, governorate: null, area: null, nearMe: false, priceRange: null, featureId: null }));
    setScreen("where");
  };

  const pickNearMe = () => {
    if (!userLoc) return;
    setAnswers((a) => ({
      ...a,
      nearMe: true,
      governorate: null,
      area: null,
      priceRange: null,
      featureId: null,
    }));
    setScreen("budget");
  };

  const pickAnyJordan = () => {
    setAnswers((a) => ({
      ...a,
      nearMe: false,
      governorate: null,
      area: null,
      priceRange: null,
      featureId: null,
    }));
    setScreen("budget");
  };

  const pickGov = (gov) => {
    setAnswers((a) => ({
      ...a,
      nearMe: false,
      governorate: gov,
      area: null,
      priceRange: null,
      featureId: null,
    }));
    setScreen("area");
  };

  const pickArea = (area) => {
    setAnswers((a) => ({ ...a, area, priceRange: null, featureId: null }));
    setScreen("budget");
  };

  const pickBudget = (priceRange) => {
    setAnswers((a) => ({ ...a, priceRange, featureId: null }));
    setScreen("vibe");
  };

  const finishWithVibe = (featureId) => {
    const next = { ...answers, featureId };
    setAnswers(next);
    startRoll(next, []);
  };

  const tryAnother = () => {
    if (!picked) return;
    const id = picked.id;
    const nextEx = [...excludeIdsRef.current, id];
    setExcludeIds(nextEx);
    setPicked(null);
    setScreen("rolling");
    window.setTimeout(() => {
      const p = pickPlaceByQuiz(places, answersRef.current, { ...pickOpts, excludeIds: nextEx });
      setPicked(p);
      setScreen("reveal");
    }, ROLL_MS);
  };

  const openPlace = () => {
    if (!picked) return;
    onClose();
    navigate(`/place/${picked.id}`);
  };

  if (!open) return null;

  const accent = "#00c896";
  const panelBg = isDark
    ? "linear-gradient(160deg, rgba(23,30,48,0.98) 0%, rgba(11,14,23,0.99) 55%, rgba(15,22,34,1) 100%)"
    : "linear-gradient(165deg, #ffffff 0%, #f4f7fc 45%, #eef2ff 100%)";
  const panelBorder = isDark ? "1px solid rgba(0,200,150,0.28)" : "1px solid rgba(0,200,150,0.22)";
  const btnBase = {
    textAlign: ar ? "right" : "left",
    padding: "14px 16px",
    borderRadius: 16,
    border: `1px solid ${t.border}`,
    background: t.surface,
    color: t.text,
    fontSize: "0.9rem",
    fontWeight: 700,
    cursor: "pointer",
    fontFamily: ui,
  };

  const hubSubtitle =
    copyVariant === "home"
      ? ar
        ? "يمكنك إكمال خطوات قصيرة، أو طلب اقتراح فوري دون أسئلة."
        : "Complete a short guided flow, or ask for an instant pick with no questions."
      : ar
        ? "يستند الاقتراح إلى قائمة النتائج الحالية لديك: الفئة، ثم الموقع والميزانية والخصائص."
        : "Suggestions use your current result list: category, then location, budget, and features.";

  const stepTitle =
    screen === "mood"
      ? ar
        ? "أين تنوّي الذهاب؟"
        : "Where would you like to go?"
      : screen === "where"
        ? ar
          ? "ما نطاق البحث الجغرافي؟"
          : "Which area should we search?"
        : screen === "area"
          ? ar
            ? "اختر المنطقة أو الحي (اختياري)"
            : "Choose a district or area (optional)"
          : screen === "budget"
            ? ar
              ? "ما مستوى الأسعار المناسب؟"
              : "Which price level fits you?"
            : screen === "vibe"
              ? ar
                ? "ما الطابع المفضّل؟ (حسب الخصائص)"
                : "Preferred character (by features)"
              : "";

  const headerBtn =
    screen === "hub"
      ? ar
        ? "إغلاق"
        : "Close"
      : screen === "rolling"
        ? ""
        : ar
          ? "← رجوع"
          : "← Back";

  const distKm =
    picked && userLoc ? distanceKmToPlace(userLoc.lat, userLoc.lng, picked) : null;
  const distOk = distKm != null && Number.isFinite(distKm) && distKm < 9999;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="dalni-surprise-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: "max(12px, env(safe-area-inset-top)) 12px max(20px, env(safe-area-inset-bottom))",
        background: "rgba(0,0,0,0.58)",
        backdropFilter: "blur(8px)",
      }}
      onClick={() => (screen === "rolling" ? null : onClose())}
      onKeyDown={(e) => e.key === "Escape" && screen !== "rolling" && onClose()}
    >
      <div
        dir={ar ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 440,
          maxHeight: "88vh",
          overflow: "auto",
          background: panelBg,
          border: panelBorder,
          borderRadius: 26,
          padding: "22px 18px 24px",
          boxShadow: isDark ? "0 28px 70px rgba(0,0,0,0.55)" : "0 24px 56px rgba(15,23,42,0.16)",
          position: "relative",
        }}
      >
        {screen !== "rolling" && (
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <button
              type="button"
              onClick={goBack}
              style={{
                border: "none",
                background: t.surface,
                color: t.muted,
                padding: "8px 14px",
                borderRadius: 100,
                cursor: "pointer",
                fontWeight: 800,
                fontSize: "0.8rem",
                fontFamily: ui,
              }}
            >
              {headerBtn}
            </button>
            {screen !== "hub" && screen !== "reveal" && STEP_KEYS.includes(screen) && (
              <span style={{ fontSize: "0.7rem", fontWeight: 800, color: t.muted, fontFamily: ui }}>
                {ar
                  ? `الخطوة ${toAr(STEP_KEYS.indexOf(screen) + 1)} من ${toAr(STEP_KEYS.length)}`
                  : `Step ${STEP_KEYS.indexOf(screen) + 1} / ${STEP_KEYS.length}`}
              </span>
            )}
          </div>
        )}

        {screen === "hub" && (
          <>
            <div style={{ textAlign: "center", marginBottom: 8 }}>
              <span className="dalni-surprise-dice-static" style={{ fontSize: "2.75rem", lineHeight: 1 }} aria-hidden>
                🎲
              </span>
            </div>
            <h2
              id="dalni-surprise-title"
              style={{
                fontFamily: ui,
                fontSize: "1.35rem",
                fontWeight: 900,
                color: t.text,
                margin: "0 0 8px",
                lineHeight: 1.2,
                textAlign: "center",
              }}
            >
              {ar ? "🎯 اقتراح وجهة من دلّني" : "🎯 Dalni destination suggestion"}
            </h2>
            <p style={{ fontSize: "0.86rem", color: t.muted, marginBottom: 18, lineHeight: 1.55, textAlign: "center", fontFamily: ui }}>
              {ar ? "إن لم تحدّد وجهتك بعد، يمكننا اقتراح مكان يناسب اختياراتك." : "If you have not decided yet, we can suggest a place based on your preferences."}
            </p>
            <p style={{ fontSize: "0.78rem", color: t.mid, marginBottom: 20, lineHeight: 1.5, textAlign: "center", fontFamily: ui }}>{hubSubtitle}</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <button
                type="button"
                onClick={surpriseInstant}
                className="card-press"
                style={{
                  ...btnBase,
                  textAlign: "center",
                  background: `linear-gradient(145deg, ${accent}, #00a87e)`,
                  color: "#0b0e17",
                  border: "none",
                  padding: "16px 18px",
                  fontSize: "0.95rem",
                  boxShadow: "0 10px 28px rgba(0,200,150,0.38)",
                }}
              >
                {ar ? "🎯 اقتراح فوري" : "🎯 Instant suggestion"}
              </button>
              <button type="button" onClick={startJourney} style={{ ...btnBase, textAlign: "center", padding: "15px 18px" }}>
                {ar ? `✨ بدء الخطوات الإرشادية (${toAr(STEP_KEYS.length)} خطوات)` : `✨ Guided steps (${STEP_KEYS.length} steps)`}
              </button>
            </div>
          </>
        )}

        {screen === "mood" && (
          <>
            <h2 style={{ fontFamily: ui, fontSize: "1.18rem", fontWeight: 900, color: t.text, margin: "0 0 6px" }}>{stepTitle}</h2>
            <p style={{ fontSize: "0.8rem", color: t.muted, marginBottom: 14, fontFamily: ui }}>
              {ar
                ? "يُرجى اختيار إحدى فئات الأماكن المعتمدة في التطبيق (السياحة، الطبيعة، المطاعم، الكافيهات، التسوق، الترفيه)، أو خيار «مفاجأة — جميع الفئات» ليشمل الاقتراح كل الفئات."
                : "Please choose one of Dalni's categories (tourism, nature, restaurants, cafés, shopping, entertainment), or «Surprise — all categories» to include every type."}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 10 }}>
              {moodRows.map((m) => (
                <button key={m.key} type="button" onClick={() => pickMood(m.category)} style={{ ...btnBase, textAlign: "center", padding: "16px 10px" }}>
                  {m.label}
                </button>
              ))}
            </div>
          </>
        )}

        {screen === "where" && (
          <>
            <h2 style={{ fontFamily: ui, fontSize: "1.18rem", fontWeight: 900, color: t.text, margin: "0 0 6px" }}>{stepTitle}</h2>
            <p style={{ fontSize: "0.8rem", color: t.muted, marginBottom: 12, fontFamily: ui }}>
              {ar ? "يمكن البحث قرب موقعك الحالي، أو في عموم المملكة، أو ضمن محافظة محدّدة." : "Search near your current location, across Jordan, or within one governorate."}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button
                type="button"
                onClick={pickNearMe}
                disabled={!userLoc}
                style={{
                  ...btnBase,
                  opacity: userLoc ? 1 : 0.45,
                  cursor: userLoc ? "pointer" : "not-allowed",
                  borderColor: userLoc ? accent : t.border,
                }}
              >
                {ar ? "📍 في محيط موقعي الحالي" : "📍 Near my current location"}
                {!userLoc && (
                  <span style={{ display: "block", fontSize: "0.72rem", fontWeight: 600, color: t.muted, marginTop: 4 }}>
                    {ar ? "(يُتطلب تفعيل خدمة الموقع)" : "(Location services required)"}
                  </span>
                )}
              </button>
              <button type="button" onClick={pickAnyJordan} style={btnBase}>
                {ar ? "🗺️ كل الأردن" : "🗺️ All Jordan"}
              </button>
              {govRows.map((o) => (
                <button key={o.value} type="button" onClick={() => pickGov(o.value)} style={btnBase}>
                  {ar ? o.labelAr : o.labelEn}
                </button>
              ))}
            </div>
          </>
        )}

        {screen === "area" && (
          <>
            <h2 style={{ fontFamily: ui, fontSize: "1.18rem", fontWeight: 900, color: t.text, margin: "0 0 6px" }}>{stepTitle}</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              <button type="button" onClick={() => pickArea(null)} style={btnBase}>
                {ar ? "📍 دون تحديد منطقة داخل المحافظة" : "📍 No specific district (whole governorate)"}
              </button>
              {areaRows.map((a) => (
                <button key={a} type="button" onClick={() => pickArea(a)} style={btnBase}>
                  {formatQuizAreaLabel(a, lang)}
                </button>
              ))}
            </div>
          </>
        )}

        {screen === "budget" && (
          <>
            <h2 style={{ fontFamily: ui, fontSize: "1.18rem", fontWeight: 900, color: t.text, margin: "0 0 6px" }}>{stepTitle}</h2>
            <p style={{ fontSize: "0.8rem", color: t.muted, marginBottom: 12, fontFamily: ui }}>
              {ar ? "يُستخدم مستوى الأسعار المعتمد في بيانات الأماكن." : "Uses each venue's recorded price level."}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {budgetOptions(ar).map((b) => (
                <button key={b.key} type="button" onClick={() => pickBudget(b.priceRange)} style={btnBase}>
                  {b.label}
                </button>
              ))}
            </div>
          </>
        )}

        {screen === "vibe" && (
          <>
            <h2 style={{ fontFamily: ui, fontSize: "1.18rem", fontWeight: 900, color: t.text, margin: "0 0 6px" }}>{stepTitle}</h2>
            <p style={{ fontSize: "0.8rem", color: t.muted, marginBottom: 12, fontFamily: ui }}>
              {ar ? "اختر خاصية إن رغبت، ثم يُستكمل الاقتراح آلياً." : "Pick a feature if you wish, then we complete the suggestion."}
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {vibeRows.map((v) => (
                <button key={v.key} type="button" onClick={() => finishWithVibe(v.featureId)} style={btnBase}>
                  {v.label}
                </button>
              ))}
            </div>
          </>
        )}

        {screen === "rolling" && (
          <div style={{ textAlign: "center", padding: "36px 12px 40px", fontFamily: ui }}>
            <div className="dalni-surprise-dice" style={{ fontSize: "4.2rem", lineHeight: 1, marginBottom: 16 }} aria-hidden>
              🎲
            </div>
            <p style={{ fontSize: "1.05rem", fontWeight: 900, color: t.text, margin: 0 }}>
              {ar ? "يرجى الانتظار… جاري اختيار الاقتراح" : "Please wait… selecting a suggestion"}
            </p>
            <p style={{ fontSize: "0.82rem", color: t.muted, marginTop: 10 }}>
              {ar ? "يتم تطبيق معاييرك على قائمة الأماكن." : "Applying your criteria to the place list."}
            </p>
          </div>
        )}

        {screen === "reveal" && (
          <div style={{ textAlign: "center", fontFamily: ui }}>
            <p style={{ fontSize: "0.75rem", fontWeight: 900, color: accent, letterSpacing: "0.06em", margin: "0 0 8px" }}>
              {ar ? "اقتراح مكان" : "Suggested place"}
            </p>
            {picked ? (
              <>
                <h2 style={{ fontSize: "1.28rem", fontWeight: 900, color: t.text, margin: "0 0 8px", lineHeight: 1.25 }}>
                  {ar ? picked.nameAr || picked.name : picked.name || picked.nameAr}
                </h2>
                {shouldShowPlaceRating(picked.rating) && (
                  <p style={{ fontSize: "0.9rem", color: t.muted, margin: "0 0 6px" }}>
                    ⭐ {formatRating(picked.rating, lang)}
                    {picked.reviewCount ? ` (${formatIntForLang(picked.reviewCount, lang)})` : ""}
                  </p>
                )}
                {distOk ? (
                  <p style={{ fontSize: "0.82rem", color: accent, fontWeight: 800, margin: "0 0 16px" }}>
                    {ar
                      ? `📍 على بعد ${formatIntForLang(Math.round(distKm), lang)} كم`
                      : `📍 ~${Math.round(distKm)} km away`}
                  </p>
                ) : userLoc ? (
                  <p style={{ fontSize: "0.78rem", color: t.muted, marginBottom: 16 }}>{ar ? "📍 ضمن المعايير المحددة" : "📍 Within your selected criteria"}</p>
                ) : (
                  <p style={{ fontSize: "0.78rem", color: t.muted, marginBottom: 16 }}>
                    {ar ? "📍 لتقدير المسافة بدقة، فعّل خدمة الموقع" : "📍 Enable location for distance estimate"}
                  </p>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
                  <button
                    type="button"
                    onClick={openPlace}
                    className="card-press"
                    style={{
                      ...btnBase,
                      textAlign: "center",
                      background: `linear-gradient(145deg, ${accent}, #00a87e)`,
                      color: "#0b0e17",
                      border: "none",
                      padding: "15px 18px",
                      boxShadow: "0 10px 28px rgba(0,200,150,0.35)",
                    }}
                  >
                    {ar ? "عرض التفاصيل ←" : "View details →"}
                  </button>
                  <button type="button" onClick={tryAnother} style={{ ...btnBase, textAlign: "center" }}>
                    {ar ? "اقتراح آخر" : "Another suggestion"}
                  </button>
                </div>
              </>
            ) : (
              <>
                <p style={{ color: t.muted, marginBottom: 16 }}>
                  {ar ? "لم يُعثر على مكان مطابق — يُرجى توسيع المعايير أو إعادة المحاولة." : "No matching place — broaden your criteria or try again."}
                </p>
                <button type="button" onClick={goHub} style={{ ...btnBase, textAlign: "center" }}>
                  {ar ? "العودة إلى البداية" : "Back to start"}
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
