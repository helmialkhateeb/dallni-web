import { Outlet, useLocation } from "react-router-dom";
import { NavBar } from "../components/NavBar.jsx";
import { BottomTabBar } from "../components/BottomTabBar.jsx";
import { AppFooter } from "../components/AppFooter.jsx";
import { GlobalStyles } from "../components/GlobalStyles.jsx";
import { useSettings } from "../context/SettingsContext.jsx";

export function Layout() {
  const { theme } = useSettings();
  const { pathname } = useLocation();
  const hideTopNav = pathname === "/";
  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>
      <GlobalStyles theme={theme} />
      {!hideTopNav && <NavBar />}
      <div style={{ flex: 1, paddingBottom: "calc(88px + env(safe-area-inset-bottom, 0px))" }}>
        <Outlet />
      </div>
      <AppFooter />
      <BottomTabBar />
    </div>
  );
}
