import { useNavigate, useParams, Navigate } from "react-router-dom";
import { PLACES } from "../data/places.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useFavorites } from "../hooks/useFavorites.js";
import { DetailPage } from "../components/DetailPage.jsx";
import { usePageMeta } from "../seo/usePageMeta.js";
import { toAbsoluteOgImage } from "../seo/setPageMeta.js";

export function PlaceDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { lang, theme } = useSettings();
  const { user, token } = useAuth();
  const { toggle, isFav } = useFavorites(user, token);
  const pid = parseInt(id, 10);
  const place = PLACES.find((p) => p.id === pid);
  const ar = lang === "ar";
  const placeTitle = place ? (ar ? place.nameAr : place.name) : "";
  const placeDesc = place ? (ar ? place.descriptionAr : place.description) : "";
  usePageMeta({
    title: place ? `${placeTitle} | ${ar ? "دلّني" : "Dallni"}` : ar ? "دلّني" : "Dallni",
    description: placeDesc ? placeDesc.slice(0, 300) : "",
    canonicalPath: place ? `/place/${place.id}` : "/",
    imageUrl: place?.image ? toAbsoluteOgImage(place.image) : undefined,
  });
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
