import { apiFetch, isApiConfigured } from "./client.js";

export { isApiConfigured };

export async function apiFetchReviews(placeId) {
  const q = encodeURIComponent(String(placeId));
  const { ok, data } = await apiFetch(`/api/reviews?placeId=${q}`);
  if (!ok || !Array.isArray(data?.reviews)) return { ok: false, error: "load_failed" };
  return { ok: true, reviews: data.reviews };
}

export async function apiSubmitReview(token, { placeId, text, recommend }) {
  const { ok, status, data } = await apiFetch("/api/reviews", {
    method: "POST",
    token,
    body: { placeId, text, recommend },
  });
  if (ok && data?.review) return { ok: true, review: data.review };
  if (status === 401) return { ok: false, error: "auth" };
  return { ok: false, error: "submit_failed" };
}
