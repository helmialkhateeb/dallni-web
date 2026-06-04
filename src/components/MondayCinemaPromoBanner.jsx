import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { usePlatform } from "@dalni/brand";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import {
  shouldShowMondayCinemaBanner,
  dismissMondayCinemaBanner,
  tryMondayCinemaBrowserNotification,
  requestNotificationPermission,
  scheduleMondayBrowserNotification,
} from "../utils/mondayCinemaPromo.js";
import { shouldReduceVisualEffects } from "../utils/networkHints.js";

/**
 * كل اثنين: تذكير داخل التطبيق بخصم السينما ٥٠٪ + إشعار متصفح إن كان المستخدم منح الإذن.
 * الإشعار أثناء إغلاق الموقع يحتاج Push من خادم — هذا يغطي «يوصل» عند فتح التطبيق يوم الاثنين.
 */
export function MondayCinemaPromoBanner() {
  const { lang, theme } = useSettings();
  const { pathname } = useLocation();
  const platform = usePlatform();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!shouldShowMondayCinemaBanner()) return;
    setVisible(true);
    return scheduleMondayBrowserNotification(ar);
  }, [ar]);

  if (!visible) return null;

  const lightChrome = shouldReduceVisualEffects();

  const topOffset =
    pathname === "/" && platform === "app"
      ? "calc(env(safe-area-inset-top, 0px) + 8px)"
      : "calc(env(safe-area-inset-top, 0px) + 54px)";

  const canNotify = typeof Notification !== "undefined";
  const showEnableBtn = canNotify && Notification.permission === "default";

  return (
    <div
      role="status"
      style={{
        position: "fixed",
        left: "max(12px, env(safe-area-inset-left, 0px))",
        right: "max(12px, env(safe-area-inset-right, 0px))",
        top: topOffset,
        zIndex: 190,
        maxWidth: 520,
        margin: "0 auto",
        padding: "12px 14px",
        borderRadius: 14,
        border: `1px solid ${isDark ? "rgba(0,200,150,0.35)" : "rgba(0,200,150,0.45)"}`,
        background: isDark ? "rgba(15,22,32,0.97)" : "rgba(255,255,255,0.98)",
        boxShadow: isDark ? "0 12px 40px rgba(0,0,0,0.45)" : "0 10px 36px rgba(15,23,42,0.12)",
        backdropFilter: lightChrome ? "none" : "blur(12px)",
        display: "flex",
        flexDirection: "column",
        gap: 10,
        dir: ar ? "rtl" : "ltr",
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
        <span style={{ fontSize: "1.35rem", lineHeight: 1, flexShrink: 0 }} aria-hidden>
          🎬
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
              fontWeight: 900,
              fontSize: "0.92rem",
              color: t.text,
              lineHeight: 1.35,
              marginBottom: 4,
            }}
          >
            {ar ? "عرض الاثنين — خصم ٥٠٪ في السينما" : "Monday deal — 50% off at the cinema"}
          </div>
          <p
            style={{
              margin: 0,
              fontSize: "0.8rem",
              fontWeight: 600,
              color: t.muted,
              lineHeight: 1.5,
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            }}
          >
            {ar
              ? "كل اثنين نذكّرك بالعرض. تصفّح صالات السينما والترفيه من دلّني."
              : "We remind you every Monday. Browse cinemas & entertainment on Dalni."}
          </p>
        </div>
        <button
          type="button"
          aria-label={ar ? "إغلاق" : "Dismiss"}
          onClick={() => {
            dismissMondayCinemaBanner();
            setVisible(false);
          }}
          style={{
            flexShrink: 0,
            width: 32,
            height: 32,
            borderRadius: 10,
            border: `1px solid ${t.border}`,
            background: t.surface,
            color: t.muted,
            cursor: "pointer",
            fontSize: "1.1rem",
            lineHeight: 1,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          ×
        </button>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <Link
          to="/cat/entertainment"
          onClick={() => {
            dismissMondayCinemaBanner();
            setVisible(false);
          }}
          style={{
            display: "inline-flex",
            alignItems: "center",
            padding: "8px 14px",
            borderRadius: 100,
            background: "#00c896",
            color: "#0b0e17",
            fontWeight: 800,
            fontSize: "0.78rem",
            textDecoration: "none",
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
          }}
        >
          {ar ? "شاهد أماكن الترفيه" : "See entertainment"}
        </Link>
        {showEnableBtn && (
          <button
            type="button"
            onClick={async () => {
              const p = await requestNotificationPermission();
              if (p === "granted") tryMondayCinemaBrowserNotification(ar);
            }}
            style={{
              padding: "8px 12px",
              borderRadius: 100,
              border: `1px solid ${t.border}`,
              background: t.surface,
              color: t.text,
              fontWeight: 700,
              fontSize: "0.76rem",
              cursor: "pointer",
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            }}
          >
            {ar ? "فعّل إشعارات المتصفح" : "Enable browser alerts"}
          </button>
        )}
      </div>
    </div>
  );
}
