import { useState, useMemo, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { CATEGORIES } from "../data/categories.js";
import { PLACES } from "../data/places.js";
import { T } from "../theme.js";
import { AMMAN_CENTER, distanceKmToPlace } from "../utils/geo.js";
import { usePreciseUserLocation } from "../hooks/usePreciseUserLocation.js";
import { normalizeSearchQuery } from "../utils/matchSearch.js";
import { PlaceCardCompact } from "./PlaceCardCompact.jsx";
import { RandomPlaceQuizModal } from "./RandomPlaceQuizModal.jsx";
import { HamburgerNavMenu } from "./HamburgerNavMenu.jsx";

const ACCENT = "#00c896";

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

export function HomeLanding() {
  const { lang, setLang, theme } = useSettings();
  const { isAuthed } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const [q, setQ] = useState(() => normalizeSearchQuery(searchParams.get("q") || ""));
  const [menuOpen, setMenuOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  const userLoc = usePreciseUserLocation();

  useEffect(() => {
    const fromUrl = normalizeSearchQuery(searchParams.get("q") || "");
    if (fromUrl) setQ(fromUrl);
  }, [searchParams]);

  const refPt = userLoc ? { lat: userLoc.lat, lng: userLoc.lng } : AMMAN_CENTER;

  const nearbyPlaces = useMemo(() => {
    const dist = (p) => distanceKmToPlace(refPt.lat, refPt.lng, p);
    return [...PLACES].sort((a, b) => dist(a) - dist(b)).slice(0, 12);
  }, [refPt.lat, refPt.lng]);

  const weekPicks = useMemo(
    () =>
      [...PLACES]
        .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0) || (b.rating || 0) - (a.rating || 0))
        .slice(0, 4),
    []
  );

  const onSearch = (e) => {
    e.preventDefault();
    const v = normalizeSearchQuery(q);
    if (v) navigate(`/browse?q=${encodeURIComponent(v)}`);
    else navigate("/browse");
  };

  const cardShadow = isDark ? "0 14px 40px rgba(0,0,0,0.35)" : "0 14px 40px rgba(15,23,42,0.08)";

  return (
    <div
      style={{
        fontFamily: "'Cairo', 'Outfit', sans-serif",
        background: t.bg,
        color: t.text,
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <header
        style={{
          position: "relative",
          background: t.bg,
          padding: "18px 16px 52px",
          borderRadius: "0 0 28px 28px",
          overflow: menuOpen ? "visible" : "hidden",
          borderBottom: `1px solid ${t.border}`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: isDark
              ? "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(0,200,150,0.12) 0%, transparent 70%)"
              : "radial-gradient(ellipse 70% 55% at 50% 0%, rgba(0,200,150,0.08) 0%, transparent 70%)",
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
            background: "rgba(0,200,150,0.06)",
            pointerEvents: "none",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "flex-start",
            justifyContent: "space-between",
            gap: 12,
            position: "relative",
            zIndex: menuOpen ? 200 : 1,
            direction: "ltr",
          }}
        >
          <HamburgerNavMenu t={t} ar={ar} isDark={isDark} onOpenChange={setMenuOpen} />

          <div
            dir={ar ? "rtl" : "ltr"}
            style={{ flex: 1, textAlign: "center", minWidth: 0, paddingTop: 2 }}
          >
            <div style={{ fontSize: "0.72rem", fontWeight: 700, color: ACCENT, letterSpacing: "0.06em" }}>
              {ar ? "الموقع" : "Location"}
            </div>
            <button
              type="button"
              onClick={() => navigate(isAuthed ? "/map" : "/profile")}
              style={{
                marginTop: 4,
                background: "none",
                border: "none",
                cursor: "pointer",
                padding: "2px 4px",
                width: "100%",
              }}
            >
              <div
                style={{
                  fontSize: "0.95rem",
                  fontWeight: 900,
                  color: t.text,
                  lineHeight: 1.25,
                  textDecoration: "underline",
                  textDecorationColor: "rgba(0,200,150,0.45)",
                }}
              >
                {isAuthed
                  ? ar
                    ? "افتح الخريطة لعرض موقعك"
                    : "Open map for your location"
                  : ar
                    ? "سجّل الدخول لتحديد موقعك"
                    : "Log in to set your location"}
              </div>
            </button>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
            <span
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: "rgba(0,200,150,0.18)",
                border: "1px solid rgba(0,200,150,0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.1rem",
                boxShadow: "0 4px 14px rgba(0,200,150,0.15)",
              }}
              title={ar ? "تنبيهات" : "Notifications"}
            >
              🔔
            </span>
            <div
              role="group"
              aria-label={ar ? "اللغة" : "Language"}
              style={{
                display: "flex",
                gap: 3,
                background: t.surface,
                border: `1px solid ${t.border}`,
                borderRadius: 100,
                padding: 3,
              }}
            >
              {["ar", "en"].map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  style={{
                    padding: "4px 10px",
                    borderRadius: 100,
                    border: "none",
                    fontSize: "0.72rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    background: lang === l ? "#00c896" : "transparent",
                    color: lang === l ? "#0b0e17" : t.muted,
                    fontFamily: l === "ar" ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  }}
                >
                  {l === "ar" ? "عربي" : "English"}
                </button>
              ))}
            </div>
            <Link
              to="/profile"
              style={{
                width: 42,
                height: 42,
                borderRadius: "50%",
                background: t.surface,
                border: `1px solid ${t.border}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "1.15rem",
                textDecoration: "none",
                color: t.text,
              }}
            >
              👤
            </Link>
          </div>
        </div>

        <form
          onSubmit={onSearch}
          style={{
            position: "absolute",
            left: 16,
            right: 16,
            bottom: -22,
            zIndex: 2,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              background: t.surface,
              borderRadius: 18,
              padding: "12px 14px",
              boxShadow: isDark ? "0 18px 48px rgba(0,0,0,0.35)" : "0 12px 36px rgba(0,0,0,0.1)",
              border: `1px solid ${t.border2}`,
            }}
          >
            <span style={{ fontSize: "1.15rem" }}>🔍</span>
            <input
              type="search"
              name="q"
              autoComplete="off"
              enterKeyHint="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={ar ? "ابحث: اسم، منطقة، وصف، وسوم…" : "Search name, area, description, tags…"}
              style={{
                flex: 1,
                border: "none",
                outline: "none",
                fontSize: "0.95rem",
                fontWeight: 600,
                color: t.text,
                background: "transparent",
                fontFamily: "'Cairo',sans-serif",
              }}
            />
            <button
              type="button"
              onClick={() => navigate("/cat/cafe")}
              style={{
                width: 38,
                height: 38,
                borderRadius: 12,
                border: `1px solid rgba(0,200,150,0.45)`,
                background: "rgba(0,200,150,0.1)",
                cursor: "pointer",
                fontSize: "1rem",
              }}
              title={ar ? "تصفية سريعة" : "Quick filters"}
            >
              ⚙️
            </button>
          </div>
        </form>
      </header>

      <RandomPlaceQuizModal
        open={quizOpen}
        onClose={() => setQuizOpen(false)}
        places={PLACES}
        copyVariant="home"
      />

      <div style={{ padding: "32px 16px 0" }}>
        <button
          type="button"
          onClick={() => setQuizOpen(true)}
          style={{
            width: "100%",
            border: "none",
            cursor: "pointer",
            textAlign: ar ? "right" : "left",
            borderRadius: 22,
            padding: 0,
            overflow: "hidden",
            boxShadow: isDark ? "0 16px 44px rgba(124,58,237,0.28)" : "0 14px 40px rgba(124,58,237,0.2)",
            background: isDark
              ? "linear-gradient(145deg, rgba(124,58,237,0.45), rgba(168,85,247,0.25))"
              : "linear-gradient(145deg, rgba(168,85,247,0.22), rgba(124,58,237,0.12))",
          }}
        >
          <div
            style={{
              padding: "18px 18px 16px",
              border: `2px solid ${isDark ? "rgba(168,85,247,0.55)" : "rgba(124,58,237,0.45)"}`,
              borderRadius: 22,
              background: isDark ? "rgba(15,18,28,0.75)" : "rgba(255,255,255,0.92)",
            }}
          >
            <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
              <span
                style={{
                  fontSize: "2.35rem",
                  lineHeight: 1,
                  flexShrink: 0,
                  filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.25))",
                }}
                aria-hidden
              >
                🎲
              </span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    color: ACCENT,
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginBottom: 6,
                    fontFamily: "'Cairo',sans-serif",
                  }}
                >
                  {ar ? "جديد" : "Featured"}
                </div>
                <div
                  style={{
                    fontSize: "1.12rem",
                    fontWeight: 900,
                    color: t.text,
                    lineHeight: 1.35,
                    marginBottom: 8,
                    fontFamily: "'Cairo',sans-serif",
                  }}
                >
                  {ar ? "مش عارف وين تروح؟ دلّني يختارلك" : "Not sure where to go? Let Dalni pick"}
                </div>
                <p
                  style={{
                    margin: 0,
                    fontSize: "0.84rem",
                    color: t.muted,
                    lineHeight: 1.55,
                    fontFamily: "'Cairo',sans-serif",
                  }}
                >
                  {ar
                    ? "ثلاث أسئلة سريعة — وبنفتحلك مكان عشوائي يناسب إجاباتك من كل الأردن."
                    : "Three quick questions — then we open a random place that fits, from all of Jordan."}
                </p>
                <div
                  style={{
                    marginTop: 14,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "11px 20px",
                    borderRadius: 100,
                    background: "linear-gradient(145deg, #a855f7, #7c3aed)",
                    color: "#fff",
                    fontWeight: 900,
                    fontSize: "0.88rem",
                    fontFamily: "'Cairo',sans-serif",
                    boxShadow: "0 8px 24px rgba(124,58,237,0.45)",
                  }}
                >
                  {ar ? "ابدأ الأسئلة" : "Start the quiz"}
                  <span aria-hidden>{ar ? "←" : "→"}</span>
                </div>
              </div>
            </div>
          </div>
        </button>
      </div>

      <div style={{ padding: "24px 16px 8px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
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

        <div className="h-scroll" style={{ gap: 14, paddingBottom: 8 }}>
          {HOME_CATS.map((c) => (
            <Link
              key={c.slug}
              to={`/cat/${c.slug}`}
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
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background: "linear-gradient(to top, rgba(0,0,0,0.78) 0%, transparent 55%)",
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

      <div style={{ padding: "12px 16px 8px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 10,
            gap: 8,
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 900, color: t.text }}>
            {ar ? "الأماكن القريبة منك" : "Near you"}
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
            fontSize: "0.72rem",
            color: t.muted,
            lineHeight: 1.45,
            fontFamily: "'Cairo',sans-serif",
          }}
        >
          {userLoc
            ? ar
              ? "مرتبة حسب بُعدك من كل مكان (موقع الجهاز / GPS مع تحديث حتى تستقر الدقة)."
              : "Sorted by distance using your device GPS (readings refine until accuracy stabilizes)."
            : ar
              ? "لم يُسمح بالموقع بعد — نعرض الأقرب تقريبًا من وسط عمان. فعّل الموقع من المتصفح لأقصى دقة."
              : "Location not shared — showing nearest to downtown Amman. Enable location for precise distance."}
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

      <div style={{ padding: "8px 16px 24px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 14,
          }}
        >
          <h2 style={{ margin: 0, fontSize: "1.15rem", fontWeight: 900, color: t.text }}>
            {ar ? "اختيارات الأسبوع" : "Week's picks"}
          </h2>
          <Link to="/browse" style={{ fontSize: "0.82rem", fontWeight: 800, color: ACCENT, textDecoration: "none" }}>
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
                <div style={{ height: 200, position: "relative" }}>
                  {p.image ? (
                    <img src={p.image} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} />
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
                      background: "linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 50%)",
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
                    style={{
                      fontWeight: 800,
                      fontSize: "0.88rem",
                      color: ACCENT,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    {ar ? "اقرأ المزيد ↗" : "Read more ↗"}
                  </Link>
                  <span
                    style={{
                      padding: "8px 12px",
                      borderRadius: 100,
                      background: "rgba(0,200,150,0.15)",
                      border: "1px solid rgba(0,200,150,0.4)",
                      fontSize: "0.72rem",
                      fontWeight: 800,
                      color: ACCENT,
                      boxShadow: "0 4px 14px rgba(0,200,150,0.12)",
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
            fontFamily: "'Cairo',sans-serif",
            boxShadow: "0 8px 28px rgba(0,200,150,0.15)",
          }}
        >
          {ar ? "تصفح كل الأماكن ←" : "Browse all places →"}
        </Link>
      </div>
    </div>
  );
}
