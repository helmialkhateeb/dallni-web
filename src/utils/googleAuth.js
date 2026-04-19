import { decodeJwtPayload } from "./jwt.js";

const GSI_SRC = "https://accounts.google.com/gsi/client";

export function isGoogleSignInConfigured() {
  return Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim());
}

/** يظهر زر Google عند ضبط OAuth Client ID (مجاني من Google Cloud Console). */
export function shouldOfferGoogleButton() {
  return isGoogleSignInConfigured();
}

export function loadGoogleScript() {
  return new Promise((resolve, reject) => {
    if (typeof window !== "undefined" && window.google?.accounts?.id) {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[src="${GSI_SRC}"]`);
    if (existing) {
      existing.addEventListener("load", () => resolve());
      existing.addEventListener("error", () => reject(new Error("google_script")));
      return;
    }
    const s = document.createElement("script");
    s.src = GSI_SRC;
    s.async = true;
    s.defer = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("google_script"));
    document.head.appendChild(s);
  });
}

/** Parse Google credential JWT from Sign In With Google button / One Tap. */
export function parseGoogleCredentialJwt(credential) {
  const payload = decodeJwtPayload(credential);
  const sub = payload.sub;
  const email = (payload.email || "").trim();
  const displayName = (payload.name || `${payload.given_name || ""} ${payload.family_name || ""}`.trim() || "").trim();
  return { sub, email, displayName };
}
