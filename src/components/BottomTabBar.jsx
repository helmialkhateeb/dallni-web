import { Link, useLocation } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";

function tabStyle(active, t, ar) {
  return {
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    padding: "8px 2px",
    textDecoration: "none",
    color: active ? "#00c896" : t.muted,
    fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
    fontSize: "0.58rem",
    fontWeight: active ? 800 : 600,
    minWidth: 0,
    transition: "color 0.15s ease",
  };
}

export function BottomTabBar() {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];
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
          padding: "0 6px",
        }}
      >
        <Link to="/" style={tabStyle(homeActive, t, ar)}>
          <span style={{ fontSize: "1.28rem", lineHeight: 1 }}>🏠</span>
          <span>{ar ? "الرئيسية" : "Home"}</span>
        </Link>
        <Link to="/map" style={tabStyle(mapActive, t, ar)}>
          <span style={{ fontSize: "1.28rem", lineHeight: 1 }}>🗺️</span>
          <span>{ar ? "خريطة" : "Map"}</span>
        </Link>

        <Link
          to="/browse"
          style={{
            position: "relative",
            bottom: 14,
            width: 56,
            height: 56,
            borderRadius: "50%",
            background: "linear-gradient(145deg, #00c896, #00a87e)",
            color: "#0b0e17",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.75rem",
            fontWeight: 300,
            textDecoration: "none",
            boxShadow: "0 10px 28px rgba(0,200,150,0.45)",
            border: "3px solid rgba(255,255,255,0.25)",
          }}
          aria-label={ar ? "استكشف الأماكن" : "Browse places"}
          title={ar ? "انتقل لقائمة الأماكن" : "Jump to place list"}
        >
          +
        </Link>

        <Link to="/favorites" style={tabStyle(favActive, t, ar)}>
          <span style={{ fontSize: "1.28rem", lineHeight: 1 }}>❤️</span>
          <span>{ar ? "المفضلة" : "Saved"}</span>
        </Link>
        <Link to="/profile" style={tabStyle(profileActive, t, ar)}>
          <span style={{ fontSize: "1.28rem", lineHeight: 1 }}>👤</span>
          <span>{ar ? "حسابي" : "Profile"}</span>
        </Link>
      </div>
    </nav>
  );
}
