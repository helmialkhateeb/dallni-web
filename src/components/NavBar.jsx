import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { usePlatform } from "@dalni/brand";
import { T, fontSans } from "../theme.js";
import { LOGO_URL } from "../brand.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { HamburgerNavMenu } from "./HamburgerNavMenu.jsx";

/**
 * الشريط بـ dir=ltr ثابت: شعار يمين.
 * الويب: روابط وسط الشريط (navbar) بدون همبرغر.
 * التطبيق: همبرغر يسار للقائمة الكاملة (حساب، ثيم، لغة، إلخ).
 */
export function NavBar() {
  const { lang, theme } = useSettings();
  const platform = usePlatform();
  const ar = lang === "ar";
  const uiFont = fontSans(ar);
  const t = T[theme];
  const [burgerOpen, setBurgerOpen] = useState(false);

  const webNav = [
    { to: "/browse", ar: "استكشف", en: "Explore" },
    { to: "/map", ar: "الخريطة", en: "Map" },
    { to: "/favorites", ar: "المحفوظات", en: "Saved" },
    { to: "/profile", ar: "حسابي", en: "Profile" },
    { to: "/about", ar: "عن دلّني", en: "About" },
  ];

  return (
    <nav
      style={{
        position: "sticky",
        top: 0,
        zIndex: burgerOpen ? 220 : 100,
        background: t.navBg,
        backdropFilter: "blur(24px)",
        borderBottom: `1px solid ${t.border}`,
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: 0,
      }}
    >
      <div
        className="nav-bar-inner"
        dir="ltr"
        style={{
          maxWidth: 1100,
          margin: "0 auto",
          width: "100%",
          boxSizing: "border-box",
          paddingLeft: "max(10px, env(safe-area-inset-left, 0px))",
          paddingRight: "max(10px, env(safe-area-inset-right, 0px))",
          minHeight: "calc(58px + env(safe-area-inset-top, 0px))",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        {platform !== "web" && (
          <div className="nav-bar-burger" style={{ display: "flex", alignItems: "center", flexShrink: 0 }}>
            <HamburgerNavMenu onOpenChange={setBurgerOpen} />
          </div>
        )}

        {platform === "web" && (
          <nav
            className="nav-web-links nav-web-links--pro"
            aria-label={ar ? "روابط رئيسية" : "Primary links"}
            dir={ar ? "rtl" : "ltr"}
            style={{ fontFamily: uiFont }}
          >
            {webNav.map((item) => (
              <NavLink key={item.to} to={item.to} className={({ isActive }) => `nav-web-link ${isActive ? "is-active" : ""}`}>
                {ar ? item.ar : item.en}
              </NavLink>
            ))}
          </nav>
        )}

        <div className="nav-bar-logo nav-brand-pill" style={{ display: "flex", alignItems: "center", justifyContent: "flex-end", minWidth: 0 }}>
          <Link
            to="/"
            style={{ display: "flex", alignItems: "center", gap: 8, textDecoration: "none", minWidth: 0 }}
          >
            <img
              src={LOGO_URL}
              alt={ar ? "شعار دلّني" : "Dallni logo"}
              width={34}
              height={34}
              decoding="async"
              fetchPriority="high"
              style={{
                width: 34,
                height: 34,
                objectFit: "contain",
                display: "block",
                flexShrink: 0,
              }}
            />
            <div
              style={{
                fontFamily: uiFont,
                fontSize: "clamp(1.15rem, 3.5vw, 1.38rem)",
                fontWeight: 900,
                letterSpacing: "-0.02em",
                display: "flex",
                alignItems: "center",
                gap: 5,
                minWidth: 0,
              }}
            >
              <span className="nav-brand-text" style={{ color: t.text, whiteSpace: "nowrap" }}>
                {ar ? "دلّني" : "Dalni"}
              </span>
              <div
                style={{
                  width: 6,
                  height: 6,
                  background: "#00c896",
                  borderRadius: "50%",
                  animation: "blink 2s ease-in-out infinite",
                  flexShrink: 0,
                }}
              />
            </div>
          </Link>
        </div>
      </div>
    </nav>
  );
}
