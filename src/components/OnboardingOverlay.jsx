import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { T, fontSans } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { LOGO_URL } from "../brand.js";

const STORAGE_KEY = "dalni_onboarding_v2";

export function isOnboardingDone() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    return true;
  }
}

export function OnboardingOverlay() {
  const { lang, theme } = useSettings();
  const navigate = useNavigate();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const [open, setOpen] = useState(() => !isOnboardingDone());

  const finish = useCallback(() => {
    try {
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {
      /* */
    }
    setOpen(false);
  }, []);

  const goBrowse = () => {
    finish();
    navigate("/browse");
  };

  if (!open) return null;

  const steps = ar
    ? [
        { icon: "🔍", title: "تصفّح وصفّي", text: "اختر المحافظة، الفئة، السعر، أو اكتب شو بدك — النتائج تتحدّث فوراً." },
        { icon: "🗺️", title: "خريطة تفاعلية", text: "شوف الأماكن على الخريطة، قارب منك، وافتح التفاصيل من الدبوس." },
        { icon: "❤️", title: "مفضلة ومساعدة", text: "سجّل دخول واحفظ أماكنك. جرّب «شي مختلف» أو الاختبار السريع من الشريط السفلي." },
      ]
    : [
        { icon: "🔍", title: "Browse & filter", text: "Pick governorate, category, price, or type what you want — results update live." },
        { icon: "🗺️", title: "Interactive map", text: "See pins on the map, explore near you, open details from the map." },
        { icon: "❤️", title: "Favorites & help", text: "Sign in to save places. Try «something different» or the quick picker in the tab bar." },
      ];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="onb-title"
      dir={ar ? "rtl" : "ltr"}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2147482000,
        background: isDark ? "rgba(4,8,14,0.92)" : "rgba(15,23,42,0.88)",
        backdropFilter: "blur(14px)",
        WebkitBackdropFilter: "blur(14px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "max(16px, env(safe-area-inset-top)) max(16px, env(safe-area-inset-right)) max(24px, env(safe-area-inset-bottom)) max(16px, env(safe-area-inset-left))",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          borderRadius: 22,
          border: `1px solid ${isDark ? "rgba(0,200,150,0.35)" : "rgba(0,200,150,0.45)"}`,
          background: isDark ? "linear-gradient(165deg, #121a2e 0%, #0b0e17 55%)" : t.card,
          boxShadow: isDark ? "0 24px 64px rgba(0,0,0,0.55)" : "0 20px 48px rgba(0,0,0,0.12)",
          padding: "22px 20px 20px",
          color: t.text,
          fontFamily: ar ? "'Cairo',sans-serif" : fontSans(ar),
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <img src={LOGO_URL} alt="" width={48} height={48} style={{ borderRadius: 14, objectFit: "contain" }} />
          <div>
            <h2 id="onb-title" style={{ margin: 0, fontSize: "1.25rem", fontWeight: 900, letterSpacing: "-0.02em" }}>
              {ar ? "مرحبًا في دلّني" : "Welcome to Dallni"}
            </h2>
            <p style={{ margin: "4px 0 0", fontSize: "0.78rem", color: t.muted, fontWeight: 600, lineHeight: 1.45 }}>
              {ar ? "ثلاث خطوات وتعرف وين تطلع 👇" : "Three quick steps — then you’re set 👇"}
            </p>
          </div>
        </div>

        <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          {steps.map((s, i) => (
            <li
              key={s.title}
              style={{
                display: "flex",
                gap: 12,
                alignItems: "flex-start",
                padding: "12px 14px",
                borderRadius: 14,
                background: isDark ? "rgba(0,200,150,0.06)" : "rgba(0,200,150,0.06)",
                border: `1px solid ${isDark ? "rgba(255,255,255,0.06)" : t.border}`,
              }}
            >
              <span style={{ fontSize: "1.35rem", lineHeight: 1 }} aria-hidden>
                {s.icon}
              </span>
              <div>
                <div style={{ fontWeight: 900, fontSize: "0.9rem", marginBottom: 4 }}>
                  {i + 1}. {s.title}
                </div>
                <div style={{ fontSize: "0.78rem", color: t.muted, lineHeight: 1.55, fontWeight: 600 }}>{s.text}</div>
              </div>
            </li>
          ))}
        </ul>

        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 18 }}>
          <button
            type="button"
            onClick={goBrowse}
            style={{
              width: "100%",
              padding: "14px 18px",
              borderRadius: 14,
              border: "none",
              cursor: "pointer",
              fontWeight: 900,
              fontSize: "0.95rem",
              fontFamily: "inherit",
              background: "linear-gradient(145deg, #00e8b0, #00c896 38%, #00996e)",
              color: "#0b0e17",
              boxShadow: "0 10px 28px rgba(0,200,150,0.4)",
            }}
          >
            {ar ? "ابدأ الاستكشاف ←" : "Start exploring →"}
          </button>
          <button
            type="button"
            onClick={finish}
            style={{
              width: "100%",
              padding: "12px 16px",
              borderRadius: 14,
              border: `1px solid ${t.border}`,
              cursor: "pointer",
              fontWeight: 700,
              fontSize: "0.85rem",
              fontFamily: "inherit",
              background: t.surface,
              color: t.muted,
            }}
          >
            {ar ? "تم، فهمت — إلى الرئيسية" : "Got it — stay on home"}
          </button>
        </div>
      </div>
    </div>
  );
}
