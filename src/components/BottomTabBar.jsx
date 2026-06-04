import { Link, useLocation } from "react-router-dom";
import { T, fontSans } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";

function tabStyle(active, t, ar, isDark) {
  return {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    padding: "8px 2px 10px",
    textDecoration: "none",
    color: active ? "#00c896" : t.muted,
    fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
    fontSize: "clamp(0.52rem, 2.8vw, 0.58rem)",
    fontWeight: active ? 800 : 600,
    minWidth: 0,
    transition: "color 0.2s ease, filter 0.25s ease, box-shadow 0.25s ease",
    filter: active
      ? "drop-shadow(0 0 14px rgba(0,200,150,0.5))"
      : isDark
        ? "drop-shadow(0 0 10px rgba(0,200,150,0.16))"
        : "drop-shadow(0 0 8px rgba(0,200,150,0.12))",
    boxShadow: active ? "inset 0 -3px 0 #00c896, 0 -8px 24px rgba(0,200,150,0.12)" : "inset 0 -3px 0 transparent",
    borderRadius: "12px 12px 0 0",
  };
}

export function BottomTabBar() {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const { pathname } = useLocation();

  const homeActive =
    pathname === "/" ||
    pathname === "/browse" ||
    /^\/browse\/page\/\d+$/.test(pathname) ||
    /^\/page\/\d+$/.test(pathname) ||
    /^\/cat\//.test(pathname);
  const mapActive = pathname === "/map";
  const favActive = pathname === "/favorites";
  const profileActive = pathname === "/profile" || pathname === "/login" || pathname === "/signup";

  return (
    <nav
      className="bottom-tab-bar"
      dir={ar ? "rtl" : "ltr"}
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 150,
        background: t.navBg,
        backdropFilter: "blur(20px)",
        borderTop: `1px solid ${t.border}`,
        paddingBottom: "max(10px, env(safe-area-inset-bottom, 0px))",
        paddingTop: 6,
        boxShadow: theme === "dark" ? "0 -8px 32px rgba(0,0,0,0.35)" : "0 -4px 24px rgba(0,0,0,0.06)",
      }}
      aria-label={ar ? "التنقل الرئيسي" : "Main navigation"}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr auto 1fr 1fr",
          alignItems: "flex-end",
          justifyItems: "center",
          maxWidth: 440,
          margin: "0 auto",
          gap: 2,
          paddingTop: 0,
          paddingBottom: 0,
          paddingLeft: "max(6px, env(safe-area-inset-left, 0px))",
          paddingRight: "max(6px, env(safe-area-inset-right, 0px))",
        }}
      >
        <Link to="/" style={tabStyle(homeActive, t, ar, isDark)}>
          <span style={{ fontSize: "1.28rem", lineHeight: 1 }}>🏠</span>
          <span className="bottom-tab-label">{ar ? "الرئيسية" : "Home"}</span>
        </Link>
        <Link to="/map" style={tabStyle(mapActive, t, ar, isDark)}>
          <span style={{ fontSize: "1.28rem", lineHeight: 1 }}>🗺️</span>
          <span className="bottom-tab-label">{ar ? "الخريطة" : "Map"}</span>
        </Link>

        <button
          type="button"
          className="bottom-tab-pick"
          onClick={() => window.dispatchEvent(new CustomEvent("dalni-open-quiz"))}
          style={{
            position: "relative",
            bottom: 6,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 2,
            minWidth: 56,
            maxWidth: 76,
            padding: "8px 6px",
            borderRadius: 14,
            border: "1px solid rgba(0,200,150,0.35)",
            background: "linear-gradient(145deg, rgba(0,224,168,0.22), rgba(0,200,150,0.1))",
            color: "#00c896",
            cursor: "pointer",
            fontFamily: ar ? "'Cairo', sans-serif" : fontSans(ar),
            boxShadow: "0 1px 6px rgba(0,200,150,0.1)",
          }}
          aria-label={ar ? "اختارلي مكان — دلّني يختار" : "Pick a place for me"}
          title={ar ? "افتح تجربة الاختيار السريع" : "Open quick pick flow"}
        >
          <span style={{ fontSize: "1.1rem", lineHeight: 1 }} aria-hidden>
            🎲
          </span>
          <span className="bottom-tab-label" style={{ fontSize: "clamp(0.5rem, 2.6vw, 0.56rem)", fontWeight: 800, color: "#00c896" }}>
            {ar ? "اختارلي" : "Pick"}
          </span>
        </button>

        <Link to="/favorites" style={tabStyle(favActive, t, ar, isDark)}>
          <span style={{ fontSize: "1.28rem", lineHeight: 1 }}>❤️</span>
          <span className="bottom-tab-label">{ar ? "المحفوظات" : "Saved"}</span>
        </Link>
        <Link to="/profile" style={tabStyle(profileActive, t, ar, isDark)}>
          <span style={{ fontSize: "1.28rem", lineHeight: 1 }}>👤</span>
          <span className="bottom-tab-label">{ar ? "حسابي" : "Profile"}</span>
        </Link>
      </div>
    </nav>
  );
}
