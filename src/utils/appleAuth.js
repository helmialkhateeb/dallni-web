import { Capacitor } from "@capacitor/core";
import { decodeJwtPayload } from "./jwt.js";

const SCRIPT_SRC = "https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js";

/** زر Apple: يظهر على iPhone/iPad، تطبيق iOS الأصلي، أو عند ضبط VITE_APPLE_CLIENT_ID (للتجربة على سطح المكتب). */
export function shouldOfferAppleButton() {
  if (typeof navigator === "undefined") return isAppleSignInConfigured();
  const iosUa = /iPhone|iPad|iPod/i.test(navigator.userAgent);
  try {
    const nativeIos = Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";
    return iosUa || nativeIos || isAppleSignInConfigured();
  } catch {
    return iosUa || isAppleSignInConfigured();
  }
}

export function loadAppleScript() {
  return new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && window.AppleID?.auth) {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[src="${SCRIPT_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("apple_script")));
      return;
    }
    const s = document.createElement("script");
    s.src = SCRIPT_SRC;
    s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("apple_script"));
    document.head.appendChild(s);
  });
}

/**
 * Web Sign in with Apple (popup). Requires Apple Developer: Services ID + domain + redirect URI.
 * Set VITE_APPLE_CLIENT_ID and optionally VITE_APPLE_REDIRECT_URI in .env
 */
export async function signInWithAppleWeb() {
  const clientId = import.meta.env.VITE_APPLE_CLIENT_ID;
  const redirectURI = import.meta.env.VITE_APPLE_REDIRECT_URI || window.location.origin;

  if (!clientId?.trim()) {
    const err = new Error("APPLE_NOT_CONFIGURED");
    err.code = "APPLE_NOT_CONFIGURED";
    throw err;
  }

  await loadAppleScript();
  if (!window.AppleID?.auth) throw new Error("apple_unavailable");

  window.AppleID.auth.init({
    clientId: clientId.trim(),
    scope: "name email",
    redirectURI: redirectURI.trim(),
    usePopup: true,
  });

  const res = await window.AppleID.auth.signIn();
  const idToken = res?.authorization?.id_token;
  if (!idToken) throw new Error("no_id_token");

  const payload = decodeJwtPayload(idToken);
  const sub = payload.sub;
  const email = payload.email || "";

  let displayName = "";
  if (res.user?.name) {
    const n = res.user.name;
    displayName = [n.firstName, n.lastName].filter(Boolean).join(" ").trim();
  }

  return { sub, email, displayName, idToken };
}

export function isAppleSignInConfigured() {
  return Boolean(import.meta.env.VITE_APPLE_CLIENT_ID?.trim());
}
