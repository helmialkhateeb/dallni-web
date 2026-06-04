import { useState, useCallback, lazy, Suspense } from "react";
import { Routes, Route } from "react-router-dom";
import { useSettings } from "./context/SettingsContext.jsx";
import { T } from "./theme.js";
import { SplashScreen } from "./components/SplashScreen.jsx";
import { Layout } from "./pages/Layout.jsx";

const HomePage = lazy(() => import("./pages/HomePage.jsx").then((m) => ({ default: m.HomePage })));
const BrowsePage = lazy(() => import("./pages/BrowsePage.jsx").then((m) => ({ default: m.BrowsePage })));
const LegacyBrowseRedirect = lazy(() =>
  import("./pages/LegacyBrowseRedirect.jsx").then((m) => ({ default: m.LegacyBrowseRedirect })),
);
const CategoryPage = lazy(() => import("./pages/CategoryPage.jsx").then((m) => ({ default: m.CategoryPage })));
const PlaceDetailPage = lazy(() => import("./pages/PlaceDetailPage.jsx").then((m) => ({ default: m.PlaceDetailPage })));
const MapPage = lazy(() => import("./pages/MapPage.jsx").then((m) => ({ default: m.MapPage })));
const FavoritesPage = lazy(() => import("./pages/FavoritesPage.jsx").then((m) => ({ default: m.FavoritesPage })));
const LoginPage = lazy(() => import("./pages/LoginPage.jsx").then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import("./pages/SignupPage.jsx").then((m) => ({ default: m.SignupPage })));
const AboutPage = lazy(() => import("./pages/AboutPage.jsx").then((m) => ({ default: m.AboutPage })));
const PrivacyPage = lazy(() => import("./pages/PrivacyPage.jsx").then((m) => ({ default: m.PrivacyPage })));
const TermsPage = lazy(() => import("./pages/TermsPage.jsx").then((m) => ({ default: m.TermsPage })));
const ProfilePage = lazy(() => import("./pages/ProfilePage.jsx").then((m) => ({ default: m.ProfilePage })));

function RouteFallback() {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];
  return (
    <div
      role="status"
      style={{
        flex: 1,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "50dvh",
        background: t.bg,
        color: t.muted,
        fontFamily: "'Cairo',sans-serif",
        fontSize: "0.88rem",
      }}
    >
      {ar ? "جارٍ التحميل…" : "Loading…"}
    </div>
  );
}

export default function App() {
  const { lang } = useSettings();
  const [showSplash, setShowSplash] = useState(true);
  const onSplashDone = useCallback(() => setShowSplash(false), []);

  if (showSplash) return <SplashScreen lang={lang} onDone={onSplashDone} />;

  return (
    <Suspense fallback={<RouteFallback />}>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="browse" element={<BrowsePage />} />
          <Route path="browse/page/:page" element={<BrowsePage />} />
          <Route path="page/:page" element={<LegacyBrowseRedirect />} />
          <Route path="cat/:slug" element={<CategoryPage />} />
          <Route path="cat/:slug/page/:page" element={<CategoryPage />} />
          <Route path="place/:id" element={<PlaceDetailPage />} />
          <Route path="map" element={<MapPage />} />
          <Route path="favorites" element={<FavoritesPage />} />
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="privacy" element={<PrivacyPage />} />
          <Route path="terms" element={<TermsPage />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
