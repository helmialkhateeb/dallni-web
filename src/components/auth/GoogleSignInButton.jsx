import { useEffect, useRef } from "react";
import { loadGoogleScript, parseGoogleCredentialJwt, shouldOfferGoogleButton } from "../../utils/googleAuth.js";

export function GoogleSignInButton({ ar, disabled, loading, onCredential }) {
  const ref = useRef(null);
  const cbRef = useRef(onCredential);
  cbRef.current = onCredential;

  useEffect(() => {
    if (!shouldOfferGoogleButton() || disabled) return;
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
    if (!clientId || !ref.current) return;

    let cancelled = false;

    const mount = () => {
      if (cancelled || !ref.current || !window.google?.accounts?.id) return;
      const w = Math.max(Math.min(ref.current.offsetWidth || 360, 420), 280);
      ref.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: (res) => {
          if (cancelled || !res?.credential) return;
          try {
            const payload = parseGoogleCredentialJwt(res.credential);
            cbRef.current?.({ ...payload, idToken: res.credential });
          } catch {
            cbRef.current?.({ error: "parse" });
          }
        },
      });
      window.google.accounts.id.renderButton(ref.current, {
        theme: "outline",
        size: "large",
        width: w,
        text: "continue_with",
        locale: ar ? "ar" : "en",
      });
    };

    loadGoogleScript()
      .then(() => {
        if (cancelled) return;
        requestAnimationFrame(() => {
          requestAnimationFrame(mount);
        });
      })
      .catch(() => {});

    return () => {
      cancelled = true;
      if (ref.current) ref.current.innerHTML = "";
    };
  }, [ar, disabled]);

  if (!shouldOfferGoogleButton()) return null;

  return (
    <div
      ref={ref}
      style={{
        width: "100%",
        minHeight: 44,
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        opacity: disabled || loading ? 0.45 : 1,
        pointerEvents: disabled || loading ? "none" : "auto",
      }}
    />
  );
}
