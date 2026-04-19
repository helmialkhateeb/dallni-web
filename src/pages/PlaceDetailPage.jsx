import { useNavigate, useParams, Navigate } from "react-router-dom";
import { PLACES } from "../data/places.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useFavorites } from "../hooks/useFavorites.js";
import { DetailPage } from "../components/DetailPage.jsx";

export function PlaceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, theme } = useSettings();
  const { user, token } = useAuth();
  const { toggle, isFav } = useFavorites(user, token);
  const pid = parseInt(id, 10);
  const place = PLACES.find((p) => p.id === pid);
  if (!place) return <Navigate to="/" replace />;

  return (
    <DetailPage
      place={place}
      lang={lang}
      theme={theme}
      onBack={() => navigate(-1)}
      isFavorite={isFav(place.id)}
      onToggleFavorite={() => toggle(place.id)}
    />
  );
}
