import { useCallback, useEffect, useState } from "react";
import {
  getReviewsForPlace,
  addPlaceReview,
} from "../utils/placeReviewsStorage.js";
import { isApiConfigured, apiFetchReviews, apiSubmitReview } from "../api/reviewsApi.js";
import { useAuth } from "../context/AuthContext.jsx";

export function usePlaceReviews(placeId) {
  const { token, isAuthed } = useAuth();
  const apiOn = isApiConfigured();
  const prodNoApi = import.meta.env.PROD && !apiOn;

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(apiOn && !prodNoApi);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (prodNoApi) {
      setReviews([]);
      setLoading(false);
      setLoadError(null);
      return;
    }
    if (!apiOn) {
      setReviews(getReviewsForPlace(placeId));
      setLoading(false);
      setLoadError(null);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setLoadError(null);
    apiFetchReviews(placeId).then((r) => {
      if (cancelled) return;
      if (r.ok) setReviews(r.reviews);
      else setLoadError(r.error || "load_failed");
      setLoading(false);
    });
    return () => {
      cancelled = true;
    };
  }, [placeId, apiOn, prodNoApi]);

  const submit = useCallback(
    async ({ text, recommend }) => {
      if (prodNoApi) return { ok: false, error: "unavailable" };
      if (apiOn) {
        if (!token) return { ok: false, error: "auth" };
        const r = await apiSubmitReview(token, { placeId, text, recommend });
        if (r.ok) {
          setReviews((prev) => [r.review, ...prev]);
          return { ok: true };
        }
        return r;
      }
      const r = addPlaceReview(placeId, { text, recommend });
      if (r.ok) setReviews(getReviewsForPlace(placeId));
      return r;
    },
    [apiOn, prodNoApi, placeId, token],
  );

  const source = prodNoApi ? "none" : apiOn ? "api" : "local";

  return { reviews, submit, loading, loadError, source };
}
