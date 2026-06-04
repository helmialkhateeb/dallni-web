import { Link, useNavigate, useLocation } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { usePageMeta } from "../seo/usePageMeta.js";

export function ProfilePage() {
  const { lang, theme } = useSettings();
  const { user, logout, isAuthed } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const ar = lang === "ar";
  const t = T[theme];

  usePageMeta({
    title: ar ? "حسابي | دلّني" : "My account | Dallni",
    description: ar
      ? "إعدادات حسابك في دلّني وتسجيل الخروج."
      : "Your Dallni account settings and sign out.",
    canonicalPath: location.pathname,
    noIndex: true,
  });

  const btn = {
    display: "block",
    width: "100%",
    textAlign: "center",
    padding: "14px 20px",
    borderRadius: 14,
    fontFamily: "'Cairo',sans-serif",
    fontWeight: 800,
    fontSize: "0.95rem",
    textDecoration: "none",
    border: "none",
    cursor: "pointer",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: t.bg,
        color: t.text,
        padding: "28px 20px 100px",
        fontFamily: "'Outfit',sans-serif",
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <h1
        style={{
          fontFamily: "'Cairo',sans-serif",
          fontSize: "1.65rem",
          fontWeight: 900,
          marginBottom: 8,
        }}
      >
        {ar ? "حسابي" : "Profile"}
      </h1>
      <p style={{ color: t.muted, fontSize: "0.9rem", marginBottom: 28, lineHeight: 1.6 }}>
        {ar ? "سجّل دخولك لحفظ المفضلة ومزامنتها لاحقًا." : "Sign in to save favorites and sync later."}
      </p>

      {isAuthed ? (
        <div
          style={{
            background: t.card,
            border: `1px solid ${t.border}`,
            borderRadius: 18,
            padding: 22,
            marginBottom: 16,
          }}
        >
          <div style={{ fontSize: "0.75rem", color: t.muted, marginBottom: 6 }}>{ar ? "مرحبًا" : "Signed in as"}</div>
          <div style={{ fontFamily: "'Cairo',sans-serif", fontWeight: 800, fontSize: "1.1rem", marginBottom: 18 }}>
            {user.displayName}
          </div>
          <button
            type="button"
            onClick={() => {
              logout();
              navigate("/");
            }}
            style={{
              ...btn,
              background: "rgba(244,63,94,0.15)",
              color: "#fb7185",
              border: "1px solid rgba(244,63,94,0.35)",
            }}
          >
            {ar ? "تسجيل الخروج" : "Log out"}
          </button>
        </div>
      ) : (
        <>
          <Link
            to="/login"
            style={{
              ...btn,
              background: "#00c896",
              color: "#0b0e17",
              marginBottom: 12,
            }}
          >
            {ar ? "تسجيل الدخول" : "Log in"}
          </Link>
          <Link
            to="/signup"
            style={{
              ...btn,
              background: t.surface,
              color: t.text,
              border: `1px solid ${t.border}`,
            }}
          >
            {ar ? "إنشاء حساب" : "Create account"}
          </Link>
        </>
      )}

      <Link
        to="/favorites"
        style={{
          ...btn,
          marginTop: 20,
          background: t.surface,
          color: "#00c896",
          border: `1px solid rgba(0,200,150,0.35)`,
        }}
      >
        ❤️ {ar ? "مفضلاتي" : "My favorites"}
      </Link>
    </div>
  );
}
