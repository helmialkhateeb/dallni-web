import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  accountKeyFromUser,
  dbToggleFavorite,
  dbListFavoriteIds,
} from "../db/database.js";
import { isApiConfigured } from "../api/authApi.js";
import { apiListFavorites, apiToggleFavorite } from "../api/favoritesApi.js";

export function useFavorites(user, token) {
  const navigate = useNavigate();
  const location = useLocation();
  const authed = Boolean(user);
  const accountKey = accountKeyFromUser(user);
  const useServer = Boolean(authed && isApiConfigured() && token);

  const [ids, setIds] = useState(() => new Set());
  const [ready, setReady] = useState(false);

  const refresh = useCallback(async () => {
    if (!authed) {
      setIds(new Set());
      setReady(true);
      return;
    }
    if (useServer) {
      const r = await apiListFavorites(token);
      if (r.ok) setIds(new Set(r.placeIds));
      else setIds(new Set());
      setReady(true);
      return;
    }
    const s = await dbListFavoriteIds(accountKey);
    setIds(s);
    setReady(true);
  }, [authed, useServer, token, accountKey]);

  useEffect(() => {
    setReady(false);
    refresh();
  }, [refresh]);

  const toggle = useCallback(
    async (placeId) => {
      if (!authed) {
        navigate("/login", {
          state: { from: `${location.pathname}${location.search}` },
        });
        return;
      }
      if (useServer) {
        const r = await apiToggleFavorite(token, placeId);
        if (r.ok) await refresh();
        return;
      }
      await dbToggleFavorite(accountKey, placeId);
      await refresh();
    },
    [authed, navigate, location.pathname, location.search, useServer, token, accountKey, refresh]
  );

  const isFav = useCallback((placeId) => ids.has(placeId), [ids]);

  return { ids, ready, toggle, isFav, refresh, accountKey };
}
