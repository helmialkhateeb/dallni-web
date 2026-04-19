import { apiFetch, isApiConfigured } from "./client.js";

export { isApiConfigured };

async function safeApiFetch(path, opts) {
  try {
    return await apiFetch(path, opts);
  } catch (e) {
    if (e?.message === "insecure_api_url") {
      return { ok: false, status: 0, data: { error: "insecure_api_url" } };
    }
    throw e;
  }
}

export async function apiRegister({ email, password, displayName }) {
  const { ok, status, data } = await safeApiFetch("/api/auth/register", {
    method: "POST",
    body: { email, password, displayName },
  });
  if (!ok) {
    if (status === 409) return { ok: false, error: "email_taken" };
    if (status === 400 && data?.error === "weak_password") return { ok: false, error: "weak_password" };
    if (status === 400 && data?.error === "invalid_email") return { ok: false, error: "invalid_email" };
    return { ok: false, error: "register_failed" };
  }
  return { ok: true, user: data.user, token: data.token, refreshToken: data.refreshToken };
}

export async function apiLogin(email, password) {
  const { ok, status, data } = await safeApiFetch("/api/auth/login", {
    method: "POST",
    body: { email, password },
  });
  if (!ok) {
    if (status === 401) return { ok: false, error: "invalid" };
    return { ok: false, error: "login_failed" };
  }
  return { ok: true, user: data.user, token: data.token, refreshToken: data.refreshToken };
}

export async function apiMe(token) {
  const { ok, data } = await safeApiFetch("/api/auth/me", { token });
  if (!ok) return { ok: false };
  return { ok: true, user: data.user };
}

export async function apiRefresh(refreshToken) {
  const { ok, status, data } = await safeApiFetch("/api/auth/refresh", {
    method: "POST",
    body: { refreshToken },
  });
  if (!ok || status === 401) return { ok: false };
  if (!data?.token || !data?.user) return { ok: false };
  return {
    ok: true,
    user: data.user,
    token: data.token,
    refreshToken: data.refreshToken,
  };
}

export async function apiLogout(refreshToken) {
  if (!refreshToken) return { ok: true };
  await safeApiFetch("/api/auth/logout", {
    method: "POST",
    body: { refreshToken },
  });
  return { ok: true };
}

export async function apiLogoutAll(token) {
  const { ok } = await safeApiFetch("/api/auth/logout-all", {
    method: "POST",
    token,
  });
  return { ok };
}

export async function apiChangePassword(token, { currentPassword, newPassword }) {
  const { ok, status, data } = await safeApiFetch("/api/auth/password", {
    method: "PATCH",
    token,
    body: { currentPassword, newPassword },
  });
  if (!ok) {
    if (status === 401) return { ok: false, error: "invalid_credentials" };
    if (status === 400 && data?.error === "weak_password") return { ok: false, error: "weak_password" };
    if (status === 400 && data?.error === "password_login_only") return { ok: false, error: "oauth_only" };
    return { ok: false, error: "change_failed" };
  }
  return { ok: true, user: data.user, token: data.token, refreshToken: data.refreshToken };
}

export async function apiListSessions(token) {
  const { ok, data } = await safeApiFetch("/api/sessions", { token });
  if (!ok || !Array.isArray(data?.sessions)) return { ok: false, sessions: [] };
  return { ok: true, sessions: data.sessions };
}

export async function apiRevokeSession(token, sessionId) {
  const { ok, status } = await safeApiFetch("/api/sessions/revoke", {
    method: "POST",
    token,
    body: { sessionId },
  });
  if (!ok) {
    if (status === 404) return { ok: false, error: "not_found" };
    return { ok: false, error: "revoke_failed" };
  }
  return { ok: true };
}

export async function apiGoogleLogin(idToken) {
  const { ok, status, data } = await safeApiFetch("/api/auth/google", {
    method: "POST",
    body: { idToken },
  });
  if (!ok) {
    if (status === 503) return { ok: false, error: "google_not_configured" };
    return { ok: false, error: "google_failed" };
  }
  return { ok: true, user: data.user, token: data.token, refreshToken: data.refreshToken };
}

export async function apiAppleLogin(idToken) {
  const { ok, status, data } = await safeApiFetch("/api/auth/apple", {
    method: "POST",
    body: { idToken },
  });
  if (!ok) {
    if (status === 503) return { ok: false, error: "apple_not_configured" };
    return { ok: false, error: "apple_failed" };
  }
  return { ok: true, user: data.user, token: data.token, refreshToken: data.refreshToken };
}
