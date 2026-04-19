import { apiFetch } from "./client.js";

export async function apiListFavorites(token) {
  const { ok, data } = await apiFetch("/api/favorites", { token });
  if (!ok) return { ok: false };
  const ids = Array.isArray(data?.placeIds) ? data.placeIds : [];
  return { ok: true, placeIds: ids };
}

export async function apiToggleFavorite(token, placeId) {
  const { ok, data } = await apiFetch("/api/favorites/toggle", {
    method: "POST",
    body: { placeId },
    token,
  });
  if (!ok) return { ok: false };
  return { ok: true, isFavorite: Boolean(data?.isFavorite) };
}
