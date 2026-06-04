import { Link } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { toAr } from "../utils/format.js";

export function AppFooter() {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];
  const linkStyle = {
    color: t.muted,
    fontSize: "0.78rem",
    textDecoration: "none",
    fontWeight: 600,
    fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
  };
  return (
    <footer
      className="app-footer"
      style={{
        marginTop: "auto",
        paddingTop: 16,
        paddingRight: "max(14px, env(safe-area-inset-right, 0px))",
        paddingBottom: "calc(28px + 88px + env(safe-area-inset-bottom, 0px))",
        paddingLeft: "max(14px, env(safe-area-inset-left, 0px))",
        borderTop: `1px solid ${t.border}`,
        background: t.bg,
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <div
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "center",
          gap: "10px 20px",
        }}
      >
        <Link to="/about" style={linkStyle}>
          {ar ? "عن دلّني" : "About"}
        </Link>
        <span style={{ color: t.border2, userSelect: "none" }}>|</span>
        <Link to="/privacy" style={linkStyle}>
          {ar ? "سياسة الخصوصية" : "Privacy"}
        </Link>
        <span style={{ color: t.border2, userSelect: "none" }}>|</span>
        <Link to="/terms" style={linkStyle}>
          {ar ? "شروط الاستخدام" : "Terms"}
        </Link>
        <span style={{ color: t.border2, userSelect: "none" }}>|</span>
        <a
          href="https://www.instagram.com/dalni.jo/"
          target="_blank"
          rel="noopener noreferrer"
          style={linkStyle}
        >
          {ar ? "إنستغرام @dalni.jo" : "Instagram @dalni.jo"}
        </a>
      </div>
      <p
        style={{
          textAlign: "center",
          color: t.muted,
          fontSize: "0.72rem",
          marginTop: 12,
          fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
        }}
      >
        © {ar ? toAr(new Date().getFullYear()) : new Date().getFullYear()} Dallni ·{" "}
        {ar ? "دلّني — دليل أماكن في الأردن" : "Dallni — places in Jordan"}
      </p>
    </footer>
  );
}
