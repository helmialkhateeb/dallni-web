/** API base URL from VITE_API_URL; when unset, app uses local Dexie only. */

export function isApiConfigured() {
  return Boolean(import.meta.env.VITE_API_URL?.trim());
}

export function getApiBase() {
  const raw = import.meta.env.VITE_API_URL?.trim() || "";
  if (!raw) return "";
  const base = raw.replace(/\/$/, "");
  if (import.meta.env.PROD && /^http:\/\//i.test(base)) {
    throw new Error("insecure_api_url");
  }
  return base;
}

/**
 * @param {string} path
 * @param {{ method?: string, body?: unknown, token?: string | null }} [opts]
 */
export async function apiFetch(path, opts = {}) {
  const base = getApiBase();
  if (!base) throw new Error("api_not_configured");

  const headers = { ...opts.headers };
  if (opts.body != null && typeof opts.body === "object" && !(opts.body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;

  const res = await fetch(`${base}${path}`, {
    method: opts.method || "GET",
    headers,
    body:
      opts.body != null && typeof opts.body === "object" && !(opts.body instanceof FormData)
        ? JSON.stringify(opts.body)
        : opts.body,
    signal: opts.signal,
  });

  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { _raw: text };
  }
  return { ok: res.ok, status: res.status, data };
}
