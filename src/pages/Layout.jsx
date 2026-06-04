import { useEffect, useMemo, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { usePlatform } from "@dalni/brand";
import { NavBar } from "../components/NavBar.jsx";
import { BottomTabBar } from "../components/BottomTabBar.jsx";
import { AppFooter } from "../components/AppFooter.jsx";
import { GlobalStyles } from "../components/GlobalStyles.jsx";
import { MondayCinemaPromoBanner } from "../components/MondayCinemaPromoBanner.jsx";
import { AdStripBanner, isAdStripConfigured, AD_STRIP_DISMISS_KEY } from "../components/AdStripBanner.jsx";
import { useSettings } from "../context/SettingsContext.jsx";

const AD_STRIP_EXTRA_PAD = 42;

function adStripReservePx() {
  if (!isAdStripConfigured()) return 0;
  try {
    if (sessionStorage.getItem(AD_STRIP_DISMISS_KEY) === "1") return 0;
  } catch {
    /* ignore */
  }
  return AD_STRIP_EXTRA_PAD;
}

export function Layout() {
  const { theme } = useSettings();
  const { pathname } = useLocation();
  const platform = usePlatform();
  const hideTopNav = platform === "app" && pathname === "/";

  const [adReserve, setAdReserve] = useState(adStripReservePx);

  useEffect(() => {
    const sync = () => setAdReserve(adStripReservePx());
    window.addEventListener("dalni-ad-strip-dismiss", sync);
    return () => window.removeEventListener("dalni-ad-strip-dismiss", sync);
  }, []);

  const outletPadBottom = useMemo(
    () => `calc(88px + env(safe-area-inset-bottom, 0px) + ${adReserve}px)`,
    [adReserve],
  );

  return (
    <div
      className={`layout-root layout-root--${platform}`}
      style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", maxWidth: "100%", overflowX: "clip" }}
    >
      <GlobalStyles theme={theme} />
      {!hideTopNav && <NavBar />}
      <MondayCinemaPromoBanner />
      <div className="layout-outlet" style={{ flex: 1, paddingBottom: outletPadBottom, minWidth: 0 }}>
        <Outlet />
      </div>
      <AppFooter />
      <AdStripBanner />
      <BottomTabBar />
    </div>
  );
}
