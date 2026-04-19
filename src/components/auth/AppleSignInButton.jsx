import { shouldOfferAppleButton } from "../../utils/appleAuth.js";

export function AppleSignInButton({ ar, disabled, loading, onClick }) {
  if (!shouldOfferAppleButton()) return null;

  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        padding: "13px 18px",
        borderRadius: 12,
        border: "1px solid rgba(255,255,255,0.2)",
        background: "#000000",
        color: "#ffffff",
        fontSize: "0.95rem",
        fontWeight: 600,
        cursor: disabled || loading ? "wait" : "pointer",
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        opacity: disabled && !loading ? 0.55 : 1,
      }}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
        <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
      </svg>
      {loading ? "…" : ar ? "المتابعة مع Apple" : "Continue with Apple"}
    </button>
  );
}
