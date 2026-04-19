import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { T } from "../theme.js";
import { LOGO_URL } from "../brand.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { HamburgerNavMenu } from "./HamburgerNavMenu.jsx";

export function NavBar() {
  const { lang, setLang, theme, setTheme } = useSettings();
  const { user, logout, isAuthed } = useAuth();
  const navigate = useNavigate();
  const ar = lang === "ar";
  const isDark = theme === "dark";
  const t = T[theme];
  const [menuOpen, setMenuOpen] = useState(false);
  const [burgerOpen, setBurgerOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, []);

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: burgerOpen ? 220 : 100,
        background: t.navBg,
        backdropFilter: "blur(24px)",
        borderBottom: `1px solid ${t.border}`,
        padding: "0 16px",
        minHeight: 58,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap",
        gap: 8,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }} dir="ltr">
        <HamburgerNavMenu t={t} ar={ar} isDark={isDark} onOpenChange={setBurgerOpen} />
        <Link
          to="/"
          style={{ display: "flex", alignItems: "center", gap: 10, textDecoration: "none" }}
        >
          <img
            src={LOGO_URL}
            alt={ar ? "شعار دلّني" : "Dallni logo"}
            width={36}
            height={36}
            decoding="async"
            fetchPriority="high"
            style={{
              width: 36,
              height: 36,
              objectFit: "contain",
              display: "block",
              flexShrink: 0,
            }}
          />
          <div
            style={{
              fontFamily: "'Cairo',sans-serif",
              fontSize: "1.45rem",
              fontWeight: 900,
              color: "#00c896",
              letterSpacing: "-0.02em",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span style={{ color: t.text }}>دلّني</span>
            <div
              style={{
                width: 7,
                height: 7,
                background: "#ff6b35",
                borderRadius: "50%",
                animation: "blink 2s ease-in-out infinite",
              }}
            />
          </div>
        </Link>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8, marginInlineStart: "auto" }} dir={ar ? "rtl" : "ltr"}>
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          style={{
            width: 44,
            height: 26,
            borderRadius: 100,
            border: `1px solid ${t.border}`,
            background: t.surface,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            padding: 3,
          }}
        >
          <div
            style={{
              width: 20,
              height: 20,
              borderRadius: "50%",
              background: "#00c896",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "0.68rem",
              transition: "transform 0.3s",
              transform: isDark ? "translateX(0)" : "translateX(18px)",
            }}
          >
            {isDark ? "🌙" : "☀️"}
          </div>
        </button>
        <div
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
                padding: "4px 12px",
                borderRadius: 100,
                border: "none",
                fontSize: "0.74rem",
                fontWeight: 600,
                cursor: "pointer",
                background: lang === l ? "#00c896" : "transparent",
                color: lang === l ? "#0b0e17" : t.muted,
                fontFamily: "'Outfit',sans-serif",
              }}
            >
              {l === "ar" ? "عربي" : "EN"}
            </button>
          ))}
        </div>

        {!isAuthed && (
          <Link
            to="/profile"
            title={ar ? "حسابي" : "Profile"}
            style={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              border: `1px solid ${t.border}`,
              background: t.surface,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              textDecoration: "none",
              fontSize: "1.1rem",
            }}
          >
            👤
          </Link>
        )}
        {isAuthed ? (
          <div ref={menuRef} style={{ position: "relative" }}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMenuOpen((o) => !o);
              }}
              style={{
                padding: "8px 14px",
                borderRadius: 100,
                border: `1px solid rgba(0,200,150,0.35)`,
                background: "rgba(0,200,150,0.12)",
                color: "#00c896",
                fontFamily: "'Cairo',sans-serif",
                fontSize: "0.85rem",
                fontWeight: 800,
                cursor: "pointer",
                maxWidth: 160,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {user.displayName}
            </button>
            {menuOpen && (
              <div
                style={{
                  position: "absolute",
                  top: "calc(100% + 6px)",
                  [ar ? "left" : "right"]: 0,
                  minWidth: 160,
                  background: t.surface,
                  border: `1px solid ${t.border}`,
                  borderRadius: 12,
                  boxShadow: "0 12px 40px rgba(0,0,0,0.2)",
                  overflow: "hidden",
                  zIndex: 200,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setMenuOpen(false);
                    navigate("/");
                  }}
                  style={{
                    width: "100%",
                    padding: "12px 16px",
                    border: "none",
                    background: "transparent",
                    color: t.text,
                    fontFamily: "'Cairo',sans-serif",
                    fontSize: "0.88rem",
                    fontWeight: 700,
                    cursor: "pointer",
                    textAlign: ar ? "right" : "left",
                  }}
                >
                  {ar ? "تسجيل الخروج" : "Log out"}
                </button>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </nav>
  );
}
