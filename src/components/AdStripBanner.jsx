import { useMemo, useState, useCallback } from "react";
import { T, fontSans } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { shouldReduceVisualEffects } from "../utils/networkHints.js";

export const AD_STRIP_DISMISS_KEY = "dalni.adStrip.dismissedSession";

function readEnv(key) {
  const v = import.meta.env[key];
  return typeof v === "string" ? v.trim() : "";
}

/**
 * شريط إعلان أفقي فوق التبويب السفلي — يُفعَّل بمتغيرات VITE (انظر .env.example).
 * رابط الإعلان: rel="sponsored" عند التوجيه خارجياً.
 */
export function AdStripBanner() {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";

  const config = useMemo(() => {
    const url = readEnv("VITE_AD_STRIP_URL");
    const imageUrl = readEnv("VITE_AD_STRIP_IMAGE");
    const lineAr = readEnv("VITE_AD_STRIP_TEXT_AR");
    const lineEn = readEnv("VITE_AD_STRIP_TEXT_EN");
    return { url, imageUrl, lineAr, lineEn };
  }, []);

  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem(AD_STRIP_DISMISS_KEY) === "1";
    } catch {
      return false;
    }
  });

  const dismiss = useCallback(() => {
    try {
      sessionStorage.setItem(AD_STRIP_DISMISS_KEY, "1");
    } catch {
      /* ignore */
    }
    setDismissed(true);
    window.dispatchEvent(new CustomEvent("dalni-ad-strip-dismiss"));
  }, []);

  const visible =
    !dismissed &&
    (Boolean(config.url) ||
      Boolean(config.imageUrl) ||
      Boolean(config.lineAr) ||
      Boolean(config.lineEn));

  if (!visible) return null;

  const line =
    (ar ? config.lineAr || config.lineEn : config.lineEn || config.lineAr) ||
    (ar ? "اعرف المزيد عن العرض" : "Learn more about this offer");

  const lightChrome = shouldReduceVisualEffects();

  const inner = (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 10,
        minHeight: 36,
        padding: "6px 10px",
        borderRadius: 12,
        border: `1px solid ${isDark ? "rgba(0,200,150,0.28)" : "rgba(0,200,150,0.35)"}`,
        background: isDark ? "rgba(12,18,28,0.96)" : "rgba(255,255,255,0.97)",
        boxShadow: isDark ? "0 4px 20px rgba(0,0,0,0.35)" : "0 4px 16px rgba(15,23,42,0.08)",
        backdropFilter: lightChrome ? "none" : "blur(10px)",
        maxWidth: 560,
        margin: "0 auto",
      }}
    >
      <span
        style={{
          flexShrink: 0,
          fontSize: "0.62rem",
          fontWeight: 800,
          letterSpacing: "0.06em",
          textTransform: "uppercase",
          color: t.muted,
          fontFamily: fontSans(ar),
        }}
      >
        {ar ? "إعلان" : "Ad"}
      </span>
      {config.imageUrl ? (
        <img
          src={config.imageUrl}
          alt=""
          loading="lazy"
          decoding="async"
          style={{ height: 28, width: "auto", maxWidth: 120, objectFit: "contain", flexShrink: 0 }}
        />
      ) : null}
      <span
        style={{
          flex: 1,
          minWidth: 0,
          fontSize: "0.78rem",
          fontWeight: 700,
          color: t.text,
          lineHeight: 1.35,
          fontFamily: fontSans(ar),
          overflow: "hidden",
          textOverflow: "ellipsis",
          whiteSpace: "nowrap",
        }}
      >
        {line}
      </span>
    </div>
  );

  const wrap = (child) =>
    config.url ? (
      <a
        href={config.url}
        target="_blank"
        rel="noopener noreferrer sponsored"
        style={{ textDecoration: "none", flex: 1, minWidth: 0 }}
      >
        {child}
      </a>
    ) : (
      child
    );

  return (
    <div
      role="complementary"
      aria-label={ar ? "إعلان" : "Advertisement"}
      dir={ar ? "rtl" : "ltr"}
      style={{
        position: "fixed",
        left: "max(8px, env(safe-area-inset-left, 0px))",
        right: "max(8px, env(safe-area-inset-right, 0px))",
        bottom: "calc(76px + env(safe-area-inset-bottom, 0px))",
        zIndex: 145,
        pointerEvents: "auto",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ flex: 1, minWidth: 0 }}>{wrap(inner)}</div>
        <button
          type="button"
          onClick={dismiss}
          aria-label={ar ? "إخفاء الإعلان" : "Dismiss ad"}
          style={{
            flexShrink: 0,
            width: 30,
            height: 30,
            borderRadius: 10,
            border: `1px solid ${t.border}`,
            background: t.surface,
            color: t.muted,
            cursor: "pointer",
            fontSize: "1rem",
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ×
        </button>
      </div>
    </div>
  );
}

/** هل الشريط سيُعرض؟ (لحساب الهامش السفلي في Layout) */
export function isAdStripConfigured() {
  return (
    Boolean(readEnv("VITE_AD_STRIP_URL")) ||
    Boolean(readEnv("VITE_AD_STRIP_IMAGE")) ||
    Boolean(readEnv("VITE_AD_STRIP_TEXT_AR")) ||
    Boolean(readEnv("VITE_AD_STRIP_TEXT_EN"))
  );
}
