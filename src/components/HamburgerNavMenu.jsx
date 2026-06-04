import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { T, fontSans } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const ACCENT = "#00c896";

const PRIMARY_LINKS = [
  { to: "/browse", labelAr: "استكشاف الأماكن", labelEn: "Browse places", icon: "📍" },
  { to: "/map", labelAr: "الخريطة", labelEn: "Map", icon: "🗺️" },
  { to: "/favorites", labelAr: "المحفوظات", labelEn: "Saved", icon: "❤️" },
  { to: "/profile", labelAr: "حسابي", labelEn: "Profile", icon: "👤" },
];

const SECONDARY_LINKS = [
  { to: "/about", labelAr: "عن دلّني", labelEn: "About", icon: "ℹ️" },
  { to: "/privacy", labelAr: "الخصوصية", labelEn: "Privacy", icon: "🔒" },
  { to: "/terms", labelAr: "الشروط", labelEn: "Terms", icon: "📄" },
];

/**
 * همبرغر + لوحة: حساب → مظهر ولغة → تنقّل بأيقونات → المزيد.
 */
export function HamburgerNavMenu({ onOpenChange }) {
  const { lang, setLang, theme, setTheme } = useSettings();
  const { user, logout, isAuthed } = useAuth();
  const navigate = useNavigate();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const f = fontSans(ar);
  const [open, setOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) setAccountMenuOpen(false);
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  useEffect(() => {
    if (!accountMenuOpen) return undefined;
    const close = (e) => {
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountMenuOpen(false);
    };
    document.addEventListener("click", close);
    return () => document.removeEventListener("click", close);
  }, [accountMenuOpen]);

  const sectionLabel = {
    fontSize: "0.68rem",
    fontWeight: 800,
    color: ACCENT,
    letterSpacing: "0.06em",
    marginBottom: 8,
    fontFamily: f,
  };

  const linkRow = (extra = {}) => ({
    display: "flex",
    alignItems: "center",
    gap: 10,
    color: t.text,
    textDecoration: "none",
    padding: "12px 14px",
    borderRadius: 10,
    fontSize: "0.9rem",
    fontWeight: 700,
    fontFamily: f,
    textAlign: ar ? "right" : "left",
    transition: "background 0.15s ease",
    ...extra,
  });

  return (
    <>
      {open && (
        <div
          aria-hidden
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "rgba(0,0,0,0.38)",
          }}
          onClick={() => setOpen(false)}
        />
      )}
      <div ref={menuRef} style={{ position: "relative", flexShrink: 0, alignSelf: "center", zIndex: 100 }}>
        <button
          type="button"
          className="card-press"
          aria-label={ar ? "القائمة" : "Menu"}
          aria-expanded={open}
          aria-haspopup="true"
          aria-controls="hamburger-nav-panel"
          id="hamburger-nav-trigger"
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            border: `1px solid ${open ? "rgba(0,200,150,0.45)" : t.border}`,
            background: open ? "rgba(0,200,150,0.1)" : t.surface,
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: open ? 0 : 5,
            paddingInlineStart: 11,
          }}
        >
          <span
            style={{
              width: 20,
              height: 2,
              background: t.text,
              borderRadius: 2,
              opacity: 0.9,
              transformOrigin: "center",
              transform: open ? "translateY(7px) rotate(45deg)" : "none",
              transition: "transform 0.2s ease",
            }}
          />
          <span
            style={{
              width: 20,
              height: open ? 0 : 2,
              background: t.text,
              borderRadius: 2,
              opacity: open ? 0 : 0.85,
              overflow: "hidden",
              transition: "opacity 0.15s ease, height 0.15s ease",
            }}
          />
          <span
            style={{
              width: 20,
              height: 2,
              background: t.text,
              borderRadius: 2,
              opacity: 0.9,
              transformOrigin: "center",
              transform: open ? "translateY(-7px) rotate(-45deg)" : "none",
              transition: "transform 0.2s ease",
            }}
          />
        </button>

        {open && (
          <div
            id="hamburger-nav-panel"
            role="menu"
            aria-labelledby="hamburger-nav-trigger"
            dir={ar ? "rtl" : "ltr"}
            style={{
              position: "absolute",
              top: "calc(100% + 10px)",
              left: 0,
              minWidth: minMenuWidth(ar),
              maxWidth: "min(92vw, 300px)",
              maxHeight: "min(78vh, 520px)",
              overflowY: "auto",
              WebkitOverflowScrolling: "touch",
              background: t.surface,
              border: `1px solid ${t.border}`,
              borderRadius: 14,
              boxShadow: isDark ? "0 20px 56px rgba(0,0,0,0.55)" : "0 16px 48px rgba(15,23,42,0.18)",
              padding: 12,
              zIndex: 110,
            }}
          >
            <div style={{ padding: "4px 4px 12px", borderBottom: `1px solid ${t.border}` }}>
              <div style={{ ...sectionLabel, display: "flex", alignItems: "center", gap: 8 }}>
                <span aria-hidden>👤</span>
                {ar ? "حسابي" : "Profile"}
              </div>
              {!isAuthed ? (
                <>
                  <div style={{ fontSize: "0.82rem", fontWeight: 800, color: t.text, marginBottom: 4, fontFamily: f }}>
                    {ar ? "مرحباً" : "Welcome"}
                  </div>
                  <p style={{ margin: "0 0 10px", fontSize: "0.78rem", color: t.muted, lineHeight: 1.45, fontFamily: f }}>
                    {ar ? "سجّل دخولك أو أنشئ حساباً لمزامنة المفضلة." : "Log in or sign up to sync favorites."}
                  </p>
                  <Link
                    to="/profile"
                    role="menuitem"
                    onClick={() => setOpen(false)}
                    style={linkRow({ background: "rgba(0,200,150,0.1)", border: `1px solid rgba(0,200,150,0.35)` })}
                  >
                    <span aria-hidden>🔐</span>
                    {ar ? "تسجيل الدخول / إنشاء حساب" : "Log in / Sign up"}
                  </Link>
                </>
              ) : (
                <div ref={accountRef} style={{ position: "relative" }}>
                  <button
                    type="button"
                    className="card-press"
                    onClick={(e) => {
                      e.stopPropagation();
                      setAccountMenuOpen((o) => !o);
                    }}
                    style={{
                      width: "100%",
                      textAlign: ar ? "right" : "left",
                      padding: "12px 14px",
                      borderRadius: 10,
                      border: `1px solid rgba(0,200,150,0.35)`,
                      background: "rgba(0,200,150,0.1)",
                      color: "#00c896",
                      fontFamily: f,
                      fontSize: "0.88rem",
                      fontWeight: 800,
                      cursor: "pointer",
                    }}
                  >
                    👤 {user.displayName}
                  </button>
                  {accountMenuOpen && (
                    <div
                      style={{
                        marginTop: 6,
                        borderRadius: 10,
                        border: `1px solid ${t.border}`,
                        overflow: "hidden",
                        background: t.card,
                      }}
                    >
                      <button
                        type="button"
                        role="menuitem"
                        className="card-press"
                        onClick={() => {
                          logout();
                          setAccountMenuOpen(false);
                          setOpen(false);
                          navigate("/");
                        }}
                        style={{
                          width: "100%",
                          padding: "12px 14px",
                          border: "none",
                          background: "transparent",
                          color: t.text,
                          fontFamily: f,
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
              )}
            </div>

            <div style={{ padding: "12px 4px 12px", borderBottom: `1px solid ${t.border}` }}>
              <div style={{ ...sectionLabel, display: "flex", alignItems: "center", gap: 8 }}>
                <span aria-hidden>🌍</span>
                {ar ? "المظهر واللغة" : "Appearance & language"}
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                <button
                  type="button"
                  className="card-press"
                  onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
                  aria-label={ar ? "تبديل الوضع الليلي/النهاري" : "Toggle dark / light mode"}
                  style={{
                    width: 44,
                    height: 26,
                    borderRadius: 100,
                    border: `1px solid ${t.border}`,
                    background: t.card,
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
                      transform: theme === "dark" ? "translateX(0)" : "translateX(18px)",
                    }}
                  >
                    {theme === "dark" ? "🌙" : "☀️"}
                  </div>
                </button>
                <div
                  style={{
                    display: "flex",
                    gap: 3,
                    background: t.card,
                    border: `1px solid ${t.border}`,
                    borderRadius: 100,
                    padding: 3,
                  }}
                >
                  {["ar", "en"].map((l) => (
                    <button
                      key={l}
                      type="button"
                      className="card-press"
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
                        fontFamily: "'Inter',sans-serif",
                      }}
                    >
                      {l === "ar" ? "عربي" : "EN"}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div style={{ padding: "12px 4px 8px" }}>
              <div style={{ ...sectionLabel, display: "flex", alignItems: "center", gap: 8 }}>
                <span aria-hidden>🧭</span>
                {ar ? "التنقّل" : "Navigate"}
              </div>
              <nav style={{ display: "flex", flexDirection: "column", gap: 4 }} aria-label={ar ? "روابط سريعة" : "Quick links"}>
                {PRIMARY_LINKS.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    role="menuitem"
                    className="card-press"
                    onClick={() => setOpen(false)}
                    style={linkRow()}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "rgba(0,200,150,0.08)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span style={{ fontSize: "1.1rem", flexShrink: 0 }} aria-hidden>
                      {item.icon}
                    </span>
                    {ar ? item.labelAr : item.labelEn}
                  </Link>
                ))}
              </nav>
            </div>

            <div
              style={{
                height: 1,
                margin: "8px 4px",
                background: t.border,
              }}
            />
            <div style={{ ...sectionLabel, display: "flex", alignItems: "center", gap: 8, marginTop: 4 }}>
              <span aria-hidden>⚙️</span>
              {ar ? "المزيد" : "More"}
            </div>
            <nav style={{ display: "flex", flexDirection: "column", gap: 4, paddingBottom: 4 }} aria-label={ar ? "معلومات" : "Info"}>
              {SECONDARY_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  role="menuitem"
                  className="card-press"
                  onClick={() => setOpen(false)}
                  style={{ ...linkRow(), fontWeight: 600, color: t.muted }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(0,200,150,0.06)";
                    e.currentTarget.style.color = t.text;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = t.muted;
                  }}
                >
                  <span aria-hidden>{item.icon}</span>
                  {ar ? item.labelAr : item.labelEn}
                </Link>
              ))}
              <a
                href="https://www.instagram.com/dalni.jo/"
                target="_blank"
                rel="noopener noreferrer"
                role="menuitem"
                className="card-press"
                onClick={() => setOpen(false)}
                style={{ ...linkRow(), fontWeight: 600, color: t.muted }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = "rgba(0,200,150,0.06)";
                  e.currentTarget.style.color = t.text;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = "transparent";
                  e.currentTarget.style.color = t.muted;
                }}
              >
                <span aria-hidden>📷</span>
                {ar ? "إنستغرام @dalni.jo" : "Instagram @dalni.jo"}
              </a>
            </nav>
          </div>
        )}
      </div>
    </>
  );
}

function minMenuWidth(ar) {
  return ar ? 228 : 218;
}
