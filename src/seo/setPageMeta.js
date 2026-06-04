/** @typedef {{ title: string; description: string; canonicalPath?: string; imageUrl?: string; noIndex?: boolean }} PageMeta */

export function getSiteOrigin() {
  const env = import.meta.env.VITE_SITE_URL?.trim().replace(/\/$/, "");
  if (env) return env;
  if (typeof window !== "undefined" && window.location?.origin) return window.location.origin;
  return "";
}

export function absoluteFromSitePath(pathname) {
  const origin = getSiteOrigin();
  if (!origin) return "";
  const path = pathname?.startsWith("/") ? pathname : `/${pathname || ""}`;
  try {
    return new URL(path, `${origin}/`).href;
  } catch {
    return "";
  }
}

export function defaultOgImageUrl() {
  const origin = getSiteOrigin();
  if (!origin) return "";
  const base = import.meta.env.BASE_URL || "/";
  const rel = base === "./" ? "dalni-logo.svg" : `${String(base).replace(/\/?$/, "/")}dalni-logo.svg`;
  try {
    return new URL(rel, `${origin}/`).href;
  } catch {
    return "";
  }
}

/** @param {string | undefined} urlOrPath */
export function toAbsoluteOgImage(urlOrPath) {
  if (!urlOrPath) return defaultOgImageUrl();
  if (/^https?:\/\//i.test(urlOrPath)) return urlOrPath;
  const origin = getSiteOrigin();
  if (!origin) return defaultOgImageUrl();
  try {
    return new URL(urlOrPath, `${origin}/`).href;
  } catch {
    return defaultOgImageUrl();
  }
}

function upsertMetaName(name, content) {
  let el = document.head.querySelector(`meta[name="${name.replace(/"/g, "")}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("name", name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertMetaProperty(property, content) {
  let el = document.head.querySelector(`meta[property="${property.replace(/"/g, "")}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute("property", property);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function upsertLinkCanonical(href) {
  if (!href) return;
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", "canonical");
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

/**
 * تحديث وسم الرأس للعناوين ومحركات البحث ومشاركات الشبكات الاجتماعية.
 * @param {PageMeta} p
 */
export function setPageMeta({ title, description, canonicalPath = "/", imageUrl, noIndex = false }) {
  if (typeof document === "undefined") return;

  document.title = title;

  upsertMetaName("description", description);

  const canonical = absoluteFromSitePath(canonicalPath || "/");
  upsertLinkCanonical(canonical);

  upsertMetaName("robots", noIndex ? "noindex, nofollow" : "index, follow");

  const ogImage = toAbsoluteOgImage(imageUrl) || defaultOgImageUrl();
  const ogUrl = canonical || absoluteFromSitePath("/");

  upsertMetaProperty("og:type", "website");
  upsertMetaProperty("og:title", title);
  upsertMetaProperty("og:description", description);
  if (ogUrl) upsertMetaProperty("og:url", ogUrl);
  if (ogImage) upsertMetaProperty("og:image", ogImage);
  upsertMetaProperty("og:locale", /[\u0600-\u06FF]/.test(title + description) ? "ar_JO" : "en_US");

  upsertMetaName("twitter:card", "summary_large_image");
  upsertMetaName("twitter:title", title);
  upsertMetaName("twitter:description", description);
  if (ogImage) upsertMetaName("twitter:image", ogImage);
}
