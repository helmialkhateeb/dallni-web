import { createContext, useContext, useMemo, useState, useEffect, useCallback, useRef } from "react";
import {
  dbLogin,
  dbSignup,
  dbLoginOrRegisterApple,
  dbLoginOrRegisterGoogle,
} from "../db/database.js";
import { signInWithAppleWeb } from "../utils/appleAuth.js";
import {
  isApiConfigured,
  apiRegister,
  apiLogin,
  apiMe,
  apiGoogleLogin,
  apiAppleLogin,
  apiRefresh,
  apiLogout,
} from "../api/authApi.js";
import { decodeJwtPayload } from "../utils/jwt.js";
import {
  clearSecureSession,
  readLegacySessionFromLocalStorage,
  readSecureSession,
  writeSecureSession,
} from "../utils/secureSession.js";

const AuthContext = createContext(null);
const EMPTY_SESSION = { user: null, token: null, refreshToken: null };

function normalizeSession(raw) {
  if (!raw?.user) return EMPTY_SESSION;
  return {
    user: raw.user,
    token: raw.token ?? null,
    refreshToken: raw.refreshToken ?? null,
  };
}

function needsServerInProduction() {
  return import.meta.env.PROD && !isApiConfigured();
}

function canUseLocalAuth() {
  return !import.meta.env.PROD && !isApiConfigured();
}

function getTokenExpiryMs(token) {
  if (!token) return null;
  try {
    const payload = decodeJwtPayload(token);
    if (typeof payload?.exp !== "number") return null;
    return payload.exp * 1000;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [{ user, token, refreshToken }, setSession] = useState(EMPTY_SESSION);
  const [booted, setBooted] = useState(false);
  const bootRef = useRef(false);
  const refreshTimerRef = useRef(null);
  const refreshTokenRef = useRef(null);

  useEffect(() => {
    refreshTokenRef.current = refreshToken;
  }, [refreshToken]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const secure = await readSecureSession();
        const legacy = secure ? null : readLegacySessionFromLocalStorage();
        const next = normalizeSession(secure || legacy);
        if (!cancelled) setSession(next);
        if (legacy) await writeSecureSession(next);
      } catch {
        if (!cancelled) setSession(EMPTY_SESSION);
      } finally {
        if (!cancelled) setBooted(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!booted) return;
    if (user) {
      writeSecureSession({ user, token: token ?? null, refreshToken: refreshToken ?? null }).catch(() => {});
      return;
    }
    clearSecureSession().catch(() => {});
  }, [booted, user, token, refreshToken]);

  const trySilentRefresh = useCallback(async () => {
    const rt = refreshTokenRef.current;
    if (!isApiConfigured() || !rt) {
      setSession(EMPTY_SESSION);
      return;
    }
    const r = await apiRefresh(rt);
    if (r.ok) {
      setSession({ user: r.user, token: r.token, refreshToken: r.refreshToken });
    } else {
      setSession(EMPTY_SESSION);
    }
  }, []);

  useEffect(() => {
    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = null;
    }
    if (!token) return;
    const expAtMs = getTokenExpiryMs(token);
    if (!expAtMs) return;
    const msTotal = expAtMs - Date.now();
    if (refreshToken) {
      const fireIn = Math.max(0, expAtMs - Date.now() - 90_000);
      refreshTimerRef.current = setTimeout(() => {
        void trySilentRefresh();
      }, fireIn);
    } else if (msTotal <= 0) {
      setSession(EMPTY_SESSION);
    } else {
      refreshTimerRef.current = setTimeout(() => setSession(EMPTY_SESSION), msTotal);
    }
    return () => {
      if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    };
  }, [token, refreshToken, trySilentRefresh]);

  useEffect(() => {
    if (!booted || !isApiConfigured() || bootRef.current) return;
    const t = token;
    const rt = refreshToken;
    if (!t) return;
    bootRef.current = true;
    let cancelled = false;
    (async () => {
      let curT = t;
      let curRt = rt;
      let r = await apiMe(curT);
      if (cancelled) return;
      if (!r.ok && curRt) {
        const ref = await apiRefresh(curRt);
        if (cancelled) return;
        if (ref.ok) {
          curT = ref.token;
          curRt = ref.refreshToken;
          setSession({ user: ref.user, token: curT, refreshToken: curRt });
          r = await apiMe(curT);
        }
      }
      if (cancelled) return;
      if (!r.ok) setSession(EMPTY_SESSION);
      else setSession({ user: r.user, token: curT, refreshToken: curRt });
    })();
    return () => {
      cancelled = true;
    };
  }, [booted, token, refreshToken]);

  const login = useCallback(async (email, password) => {
    if (needsServerInProduction()) {
      return { ok: false, error: "service_unavailable" };
    }
    if (isApiConfigured()) {
      const r = await apiLogin(email, password);
      if (!r.ok) return r;
      setSession({
        user: r.user,
        token: r.token,
        refreshToken: r.refreshToken ?? null,
      });
      return { ok: true };
    }
    if (canUseLocalAuth()) {
      const r = await dbLogin({ email, password });
      if (!r.ok) return r;
      setSession({ user: r.user, token: null, refreshToken: null });
      return { ok: true };
    }
    return { ok: false, error: "service_unavailable" };
  }, []);

  const signup = useCallback(async ({ email, password, displayName }) => {
    if (needsServerInProduction()) {
      return { ok: false, error: "service_unavailable" };
    }
    if (isApiConfigured()) {
      const r = await apiRegister({ email, password, displayName });
      if (!r.ok) return r;
      setSession({
        user: r.user,
        token: r.token,
        refreshToken: r.refreshToken ?? null,
      });
      return { ok: true };
    }
    if (canUseLocalAuth()) {
      const r = await dbSignup({ email, password, displayName });
      if (!r.ok) return r;
      const loginRes = await dbLogin({ email, password });
      if (loginRes.ok) setSession({ user: loginRes.user, token: null, refreshToken: null });
      return { ok: true };
    }
    return { ok: false, error: "service_unavailable" };
  }, []);

  const logout = useCallback(() => {
    if (isApiConfigured() && refreshToken) {
      void apiLogout(refreshToken);
    }
    setSession(EMPTY_SESSION);
  }, [refreshToken]);

  const loginWithApple = useCallback(async () => {
    if (needsServerInProduction()) {
      return { ok: false, error: "service_unavailable" };
    }
    try {
      const { sub, email, displayName, idToken } = await signInWithAppleWeb();
      if (isApiConfigured() && idToken) {
        const r = await apiAppleLogin(idToken);
        if (!r.ok) return r;
        setSession({
          user: r.user,
          token: r.token,
          refreshToken: r.refreshToken ?? null,
        });
        return { ok: true };
      }
      if (canUseLocalAuth()) {
        const r = await dbLoginOrRegisterApple({ appleSub: sub, email, displayName });
        if (!r.ok) return r;
        setSession({ user: r.user, token: null, refreshToken: null });
        return { ok: true };
      }
      return { ok: false, error: "service_unavailable" };
    } catch (e) {
      if (e?.code === "APPLE_NOT_CONFIGURED" || e?.message === "APPLE_NOT_CONFIGURED") {
        return { ok: false, error: "apple_not_configured" };
      }
      return { ok: false, error: "apple_failed", detail: e?.message };
    }
  }, []);

  const loginWithGoogle = useCallback(async (payload) => {
    if (needsServerInProduction()) {
      return { ok: false, error: "service_unavailable" };
    }
    if (payload?.idToken && isApiConfigured()) {
      const r = await apiGoogleLogin(payload.idToken);
      if (!r.ok) return r;
      setSession({
        user: r.user,
        token: r.token,
        refreshToken: r.refreshToken ?? null,
      });
      return { ok: true };
    }
    if (canUseLocalAuth()) {
      const { sub, email, displayName } = payload || {};
      const r = await dbLoginOrRegisterGoogle({ googleSub: sub, email, displayName });
      if (!r.ok) return r;
      setSession({ user: r.user, token: null, refreshToken: null });
      return { ok: true };
    }
    return { ok: false, error: "service_unavailable" };
  }, []);

  const value = useMemo(
    () => ({
      user,
      token,
      refreshToken,
      login,
      signup,
      logout,
      loginWithApple,
      loginWithGoogle,
      isAuthed: !!user && booted,
      apiMode: isApiConfigured() && !!token,
    }),
    [user, token, refreshToken, booted, login, signup, logout, loginWithApple, loginWithGoogle],
  );

  if (!booted) return null;
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth outside provider");
  return ctx;
}
