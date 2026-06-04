import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { usePageMeta } from "../seo/usePageMeta.js";

const accent = "#00c896";

/** إطار موحّد لصفحات النصوص الرسمية — خلفية وبطاقة بنفس أسلوب صفحات الدخول */
export function LegalDocLayout({ title, children }) {
  const { lang, theme } = useSettings();
  const location = useLocation();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";

  const legalDescription = useMemo(() => {
    const p = location.pathname;
    if (p.includes("privacy")) {
      return ar
        ? "سياسة خصوصية تطبيق دلّني: البيانات التي قد تُجمع، التخزين، والحقوق."
        : "Dallni privacy policy: data we may collect, storage, and your rights.";
    }
    if (p.includes("terms")) {
      return ar
        ? "شروط استخدام تطبيق دلّني: الترخيص، المسؤولية، والحساب."
        : "Dallni terms of use: licence, liability, and accounts.";
    }
    return ar
      ? "نبذة عن تطبيق دلّني — دليل أماكن في الأردن والمفضلة والخريطة."
      : "About Dallni — a Jordan places guide with map and favorites.";
  }, [location.pathname, ar]);

  usePageMeta({
    title: `${title} | ${ar ? "دلّني" : "Dallni"}`,
    description: legalDescription.slice(0, 300),
    canonicalPath: location.pathname,
  });

  return (
    <div
      style={{
        minHeight: "calc(100vh - 58px)",
        background: isDark
          ? `linear-gradient(165deg, ${t.bg} 0%, #0d121c 45%, ${t.bg} 100%)`
          : `linear-gradient(180deg, #e8f7f2 0%, ${t.bg} 38%, ${t.bg} 100%)`,
        padding: "32px 16px 56px",
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <div style={{ maxWidth: 720, margin: "0 auto" }}>
        <Link
          to="/"
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            marginBottom: 18,
            color: accent,
            fontSize: "0.88rem",
            fontWeight: 700,
            textDecoration: "none",
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
          }}
        >
          ← {ar ? "الرئيسية" : "Home"}
        </Link>

        <div
          style={{
            background: t.surface,
            border: `1px solid ${isDark ? "rgba(0,200,150,0.12)" : t.border}`,
            borderRadius: 22,
            padding: "26px 24px 32px",
            boxShadow: isDark
              ? "0 24px 56px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.04)"
              : "0 16px 48px rgba(0,80,60,0.08), 0 0 0 1px rgba(0,200,150,0.06)",
          }}
        >
          <div
            style={{
              height: 4,
              borderRadius: 4,
              background: "linear-gradient(90deg, #cc2020, #00c896, #5bbcd4)",
              margin: "-6px -6px 18px -6px",
              opacity: 0.95,
            }}
          />
          <h1
            style={{
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
              fontSize: "clamp(1.35rem, 3.5vw, 1.75rem)",
              fontWeight: 900,
              color: t.text,
              marginBottom: 20,
              lineHeight: 1.3,
            }}
          >
            {title}
          </h1>
          <div
            style={{
              color: t.text,
              fontSize: "0.92rem",
              lineHeight: 1.85,
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
