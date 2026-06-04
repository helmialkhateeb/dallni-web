import { useMemo } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useFavorites } from "../hooks/useFavorites.js";
import { PLACES, formatGovernorateLabel } from "../data/places.js";
import { PlaceCard } from "../components/PlaceCard.jsx";
import { toAr } from "../utils/format.js";
import { usePageMeta } from "../seo/usePageMeta.js";

export function FavoritesPage() {
  const { lang, theme } = useSettings();
  const { user, token, isAuthed } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { ids, ready, toggle, isFav } = useFavorites(user, token);
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";

  usePageMeta({
    title: ar ? "مفضّلتي | دلّني" : "Favorites | Dallni",
    description: ar
      ? "أماكنك المحفوظة في دلّني — تظهر هنا بعد تسجيل الدخول."
      : "Your saved places on Dallni — shown here when you are signed in.",
    canonicalPath: location.pathname,
    noIndex: true,
  });

  const favPlaces = useMemo(() => {
    const list = PLACES.filter((p) => ids.has(p.id));
    list.sort((a, b) => {
      const g = a.governorate.localeCompare(b.governorate, "ar");
      if (g !== 0) return g;
      const arCmp = (a.area || "").localeCompare(b.area || "", "ar");
      if (arCmp !== 0) return arCmp;
      const na = ar ? a.nameAr : a.name;
      const nb = ar ? b.nameAr : b.name;
      return na.localeCompare(nb, ar ? "ar" : "en");
    });
    return list;
  }, [ids, ar]);

  return (
    <div style={{ maxWidth: 1200, margin: "0 auto", padding: "28px 16px 80px" }} dir={ar ? "rtl" : "ltr"}>
      <h1
        style={{
          fontFamily: "'Cairo',sans-serif",
          fontSize: "clamp(1.4rem,4vw,2rem)",
          fontWeight: 900,
          color: t.text,
          marginBottom: 10,
        }}
      >
        ❤️ {ar ? "المحفوظات" : "Saved"}
      </h1>
      {isAuthed && (
        <p style={{ color: t.muted, fontSize: "0.9rem", marginBottom: 22 }}>
          {ar
            ? "تُحفظ مع حسابك (على الجهاز أو الخادم حسب الإعداد) بعد تسجيل الدخول."
            : "Saved with your account (on device or server, depending on setup) after you sign in."}
        </p>
      )}

      {!isAuthed ? (
        <div
          style={{
            textAlign: "center",
            padding: "48px 20px",
            background: t.surface,
            borderRadius: 20,
            border: `1px solid ${t.border}`,
          }}
        >
          <div style={{ fontSize: "2.8rem", marginBottom: 12 }}>🔐</div>
          <p style={{ fontFamily: "'Cairo',sans-serif", fontWeight: 700, color: t.text, marginBottom: 10 }}>
            {ar ? "سجّل الدخول لعرض المفضلة" : "Sign in to see your favorites"}
          </p>
          <p style={{ color: t.muted, fontSize: "0.88rem", marginBottom: 18, lineHeight: 1.6 }}>
            {ar ? "المفضلة مرتبطة بحسابك ولا تُحفظ للزوار." : "Favorites are tied to your account and are not saved for guests."}
          </p>
          <button
            type="button"
            onClick={() => navigate("/login", { state: { from: "/favorites" } })}
            style={{
              padding: "12px 24px",
              borderRadius: 100,
              border: "none",
              background: "#00c896",
              color: "#0b0e17",
              fontWeight: 800,
              fontFamily: "'Cairo',sans-serif",
              fontSize: "0.9rem",
              cursor: "pointer",
            }}
          >
            {ar ? "تسجيل الدخول" : "Log in"}
          </button>
          <div style={{ marginTop: 14 }}>
            <Link to="/signup" state={{ from: "/favorites" }} style={{ color: "#00c896", fontWeight: 700, fontSize: "0.85rem" }}>
              {ar ? "إنشاء حساب" : "Create account"}
            </Link>
          </div>
        </div>
      ) : !ready ? (
        <p style={{ color: t.muted }}>{ar ? "جاري التحميل..." : "Loading..."}</p>
      ) : favPlaces.length === 0 ? (
        <div style={{ textAlign: "center", padding: "48px 20px", background: t.surface, borderRadius: 20, border: `1px solid ${t.border}` }}>
          <div style={{ fontSize: "2.8rem", marginBottom: 12 }}>💾</div>
          <p style={{ fontFamily: "'Cairo','Tajawal',sans-serif", fontWeight: 700, color: t.text, marginBottom: 8 }}>
            {ar ? "لا أماكن محفوظة بعد 😢" : "No saved places yet 😢"}
          </p>
          <Link to="/" style={{ color: "#00c896", fontWeight: 700 }}>
            {ar ? "استكشاف الأماكن" : "Browse places"}
          </Link>
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(280px,1fr))", gap: 18 }}>
          {favPlaces.flatMap((p, i) => {
            const prev = i > 0 ? favPlaces[i - 1] : null;
            const newSection =
              !prev || prev.governorate !== p.governorate || prev.area !== p.area;
            const govLab = formatGovernorateLabel(lang, p.governorate);
            const headerLabel = ar ? `${govLab} · ${p.area || govLab}` : `${p.area || govLab} — ${govLab}`;
            const out = [];
            if (newSection) {
              const n = favPlaces.filter(
                (x) => x.governorate === p.governorate && x.area === p.area
              ).length;
              out.push(
                <div
                  key={`fav-sec-${p.governorate}-${p.area}-${p.id}`}
                  style={{
                    gridColumn: "1 / -1",
                    marginTop: i > 0 ? 8 : 0,
                    marginBottom: 4,
                    paddingBottom: 10,
                    borderBottom: `2px solid ${isDark ? "rgba(0,200,150,0.35)" : "rgba(0,200,150,0.45)"}`,
                  }}
                >
                  <h2
                    style={{
                      fontFamily: "'Cairo',sans-serif",
                      fontSize: "1rem",
                      fontWeight: 800,
                      color: t.text,
                      margin: 0,
                    }}
                  >
                    📍 {headerLabel}
                  </h2>
                  <div style={{ fontSize: "0.72rem", color: t.muted, marginTop: 4, fontFamily: "'Cairo',sans-serif" }}>
                    {ar ? (
                      <>
                        <span style={{ color: "#00c896", fontWeight: 700 }}>{toAr(n)}</span> في المفضلة
                      </>
                    ) : (
                      <>
                        <span style={{ color: "#00c896", fontWeight: 700 }}>{n}</span> saved
                      </>
                    )}
                  </div>
                </div>
              );
            }
            out.push(
              <PlaceCard
                key={p.id}
                place={p}
                lang={lang}
                theme={theme}
                index={i}
                isFavorite={isFav(p.id)}
                onToggleFavorite={() => toggle(p.id)}
              />
            );
            return out;
          })}
        </div>
      )}
    </div>
  );
}
