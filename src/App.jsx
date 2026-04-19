import { useState, useCallback } from "react";
import { Routes, Route } from "react-router-dom";
import { useSettings } from "./context/SettingsContext.jsx";
import { SplashScreen } from "./components/SplashScreen.jsx";
import { Layout } from "./pages/Layout.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { CategoryPage } from "./pages/CategoryPage.jsx";
import { PlaceDetailPage } from "./pages/PlaceDetailPage.jsx";
import { MapPage } from "./pages/MapPage.jsx";
import { FavoritesPage } from "./pages/FavoritesPage.jsx";
import { LoginPage } from "./pages/LoginPage.jsx";
import { SignupPage } from "./pages/SignupPage.jsx";
import { AboutPage } from "./pages/AboutPage.jsx";
import { PrivacyPage } from "./pages/PrivacyPage.jsx";
import { TermsPage } from "./pages/TermsPage.jsx";
import { ProfilePage } from "./pages/ProfilePage.jsx";
import { BrowsePage } from "./pages/BrowsePage.jsx";
import { LegacyBrowseRedirect } from "./pages/LegacyBrowseRedirect.jsx";

export default function App() {
  const { lang } = useSettings();
  const [showSplash, setShowSplash] = useState(true);
  const onSplashDone = useCallback(() => setShowSplash(false), []);

  if (showSplash) return <SplashScreen lang={lang} onDone={onSplashDone} />;

  return (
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
  );
}
