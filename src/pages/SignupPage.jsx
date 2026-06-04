import { useState, useCallback } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { PasswordField, toggleBtnStyle } from "../components/auth/PasswordField.jsx";
import { AppleSignInButton } from "../components/auth/AppleSignInButton.jsx";
import { GoogleSignInButton } from "../components/auth/GoogleSignInButton.jsx";
import { shouldOfferAppleButton } from "../utils/appleAuth.js";
import { shouldOfferGoogleButton } from "../utils/googleAuth.js";
import "./AuthPages.css";
import { safeRedirectPath } from "../utils/navigation.js";
import { toAr } from "../utils/format.js";
import { usePageMeta } from "../seo/usePageMeta.js";

const accent = "#00c896";
const accent2 = "#00a87e";

export function SignupPage() {
  const { lang, theme } = useSettings();
  const { signup, loginWithApple, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";

  usePageMeta({
    title: ar ? "إنشاء حساب | دلّني" : "Create account | Dallni",
    description: ar
      ? "إنشاء حساب في دلّني لحفظ المفضلة والمزامنة."
      : "Create a Dallni account to save favorites and sync.",
    canonicalPath: location.pathname,
    noIndex: true,
  });

  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordsVisible, setPasswordsVisible] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);
  const [appleLoading, setAppleLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [acceptedLegal, setAcceptedLegal] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setErr("");
    if (!acceptedLegal) {
      setErr(
        ar
          ? "يرجى تفعيل خانة الموافقة (فوق زر التسجيل)."
          : "Please tick the agreement checkbox above Sign up."
      );
      return;
    }
    const hasDigit = /\d/.test(password);
    const hasSymbol = /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(password);
    if (password.length < 8 || (!hasDigit && !hasSymbol)) {
      setErr(
        ar
          ? `كلمة المرور ${toAr(8)} أحرف على الأقل، مع رقم أو رمز.`
          : "Password must be at least 8 characters with a number or symbol.",
      );
      return;
    }
    if (password !== confirmPassword) {
      setErr(ar ? "كلمتا المرور غير متطابقتين" : "Passwords do not match");
      return;
    }
    setLoading(true);
    const r = await signup({ email, password, displayName });
    setLoading(false);
    if (!r.ok) {
      if (r.error === "email_taken") {
        setErr(ar ? "البريد مستخدم مسبقاً" : "Email already registered");
      } else if (r.error === "weak_password") {
        setErr(ar ? "كلمة المرور ضعيفة (٨+ أحرف، رقم أو رمز)." : "Weak password (8+ chars, number or symbol).");
      } else if (r.error === "invalid_email") {
        setErr(ar ? "صيغة البريد غير صالحة." : "Invalid email format.");
      } else if (r.error === "service_unavailable") {
        setErr(ar ? "الخدمة غير متاحة بدون سيرفر. اضبط VITE_API_URL في الإنتاج." : "Service needs the API. Set VITE_API_URL for production.");
      } else {
        setErr(ar ? "تعذّر إنشاء الحساب. حاول لاحقاً." : "Could not create account. Try again.");
      }
      return;
    }
    navigate(safeRedirectPath(location.state?.from, "/"));
  };

  const handleApple = async () => {
    setErr("");
    if (!acceptedLegal) {
      setErr(
        ar
          ? "فعّل خانة الموافقة فوق زر التسجيل أولاً."
          : "Tick the agreement checkbox above Sign up first."
      );
      return;
    }
    setAppleLoading(true);
    const r = await loginWithApple();
    setAppleLoading(false);
    if (r.ok) {
      navigate(safeRedirectPath(location.state?.from, "/"));
      return;
    }
    if (r.error === "apple_not_configured") {
      setErr(
        ar
          ? "تسجيل الدخول بأبل يحتاج إعداداً من المطوّر: أضف VITE_APPLE_CLIENT_ID و VITE_APPLE_REDIRECT_URI في ملف .env وفعّل Services ID في Apple Developer."
          : "Sign in with Apple needs setup: add VITE_APPLE_CLIENT_ID and VITE_APPLE_REDIRECT_URI to .env and configure your Services ID in Apple Developer."
      );
      return;
    }
    if (r.error === "service_unavailable") {
      setErr(ar ? "الخدمة غير متاحة بدون سيرفر." : "Service needs the API server.");
      return;
    }
    setErr(ar ? "تعذّر إكمال التسجيل بأبل. حاول مرة أخرى." : "Apple Sign In could not complete. Please try again.");
  };

  const handleGoogle = useCallback(
    async (payload) => {
      if (!acceptedLegal) {
        setErr(
          ar
            ? "فعّل خانة الموافقة فوق زر التسجيل أولاً."
            : "Tick the agreement checkbox above Sign up first."
        );
        return;
      }
      if (!payload || payload.error) {
        setErr(ar ? "تعذّر قراءة بيانات غوغل." : "Could not read Google sign-in data.");
        return;
      }
      setErr("");
      setGoogleLoading(true);
      const r = await loginWithGoogle(payload);
      setGoogleLoading(false);
      if (r.ok) {
        navigate(safeRedirectPath(location.state?.from, "/"));
        return;
      }
      if (r.error === "service_unavailable") {
        setErr(ar ? "الخدمة غير متاحة بدون سيرفر." : "Service needs the API server.");
        return;
      }
      setErr(ar ? "تعذّر إكمال التسجيل بغوغل." : "Google sign-up could not complete.");
    },
    [acceptedLegal, ar, loginWithGoogle, navigate, location.state?.from]
  );

  const inputStyle = {
    padding: "13px 16px",
    borderRadius: 14,
    border: `1px solid ${t.border2}`,
    background: isDark ? "rgba(255,255,255,0.04)" : t.card,
    color: t.text,
    fontSize: "0.95rem",
    width: "100%",
    boxSizing: "border-box",
    caretColor: accent,
  };

  const labelStyle = {
    fontSize: "0.72rem",
    color: accent,
    fontWeight: 700,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    fontFamily: "'Outfit',sans-serif",
  };

  return (
    <div
      className="auth-shell"
      style={{
        minHeight: "calc(100vh - 58px)",
        background: isDark
          ? `linear-gradient(165deg, ${t.bg} 0%, #0d121c 45%, ${t.bg} 100%)`
          : `linear-gradient(180deg, #e8f7f2 0%, ${t.bg} 38%, ${t.bg} 100%)`,
        padding: "40px 16px 56px",
        ["--auth-muted"]: t.muted,
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <div style={{ maxWidth: 420, margin: "0 auto" }}>
        <div
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 14px",
            borderRadius: 100,
            background: isDark ? "rgba(0,200,150,0.1)" : "rgba(0,200,150,0.14)",
            border: `1px solid ${isDark ? "rgba(0,200,150,0.28)" : "rgba(0,200,150,0.35)"}`,
            color: accent,
            fontSize: "0.72rem",
            fontWeight: 700,
            marginBottom: 16,
            fontFamily: "'Cairo',sans-serif",
          }}
        >
          <span style={{ fontSize: "1rem" }}>✨</span>
          {ar ? "انضم لدلّني" : "Join Dallni"}
        </div>

        <h1
          style={{
            fontFamily: "'Cairo',sans-serif",
            fontSize: "clamp(1.65rem, 4vw, 2rem)",
            fontWeight: 900,
            color: t.text,
            marginBottom: 8,
            lineHeight: 1.2,
          }}
        >
          {ar ? "إنشاء حساب" : "Create account"}
        </h1>
        <p style={{ color: t.muted, fontSize: "0.92rem", marginBottom: 26, lineHeight: 1.6 }}>
          {ar ? "احفظ مفضلتك على هذا الجهاز بأمان" : "Save favorites securely on this device"}
        </p>

        <form
          onSubmit={submit}
          style={{
            background: t.surface,
            border: `1px solid ${isDark ? "rgba(0,200,150,0.12)" : t.border}`,
            borderRadius: 22,
            padding: 28,
            display: "flex",
            flexDirection: "column",
            gap: 18,
            boxShadow: isDark
              ? "0 24px 56px rgba(0,0,0,0.35), 0 0 0 1px rgba(255,255,255,0.04)"
              : "0 16px 48px rgba(0,80,60,0.08), 0 0 0 1px rgba(0,200,150,0.06)",
          }}
        >
          <div
            style={{
              height: 4,
              borderRadius: 4,
              background: "linear-gradient(90deg, #cc2020, #00c896, #5bbcd4)",
              margin: "-8px -8px 4px -8px",
              opacity: 0.95,
            }}
          />

          {(shouldOfferGoogleButton() || shouldOfferAppleButton()) && (
            <>
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                <GoogleSignInButton
                  ar={ar}
                  disabled={loading || appleLoading}
                  loading={googleLoading}
                  onCredential={handleGoogle}
                />
                <AppleSignInButton
                  ar={ar}
                  disabled={loading || googleLoading}
                  loading={appleLoading}
                  onClick={handleApple}
                />
              </div>
              <div className="auth-divider" style={{ color: t.muted }}>
                {ar ? "أو بإنشاء حساب" : "Or create with email"}
              </div>
            </>
          )}

          <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={labelStyle}>{ar ? "الاسم الظاهر" : "Display name"}</span>
            <input
              className="auth-input"
              type="text"
              autoComplete="name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              style={inputStyle}
            />
          </label>
          <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <span style={labelStyle}>Email</span>
            <input
              className="auth-input"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={inputStyle}
            />
          </label>

          <PasswordField
            label={ar ? "كلمة المرور" : "Password"}
            value={password}
            onChange={setPassword}
            labelStyle={labelStyle}
            inputStyle={inputStyle}
            autoComplete="new-password"
            ar={ar}
            isDark={isDark}
            hideToggle
            passwordVisible={passwordsVisible}
          />

          <PasswordField
            label={ar ? "تأكيد كلمة المرور" : "Confirm password"}
            value={confirmPassword}
            onChange={setConfirmPassword}
            labelStyle={labelStyle}
            inputStyle={inputStyle}
            autoComplete="new-password"
            ar={ar}
            isDark={isDark}
            hideToggle
            passwordVisible={passwordsVisible}
          />

          <div
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
              marginTop: 2,
            }}
          >
            <span style={{ fontSize: "0.74rem", color: t.muted, fontFamily: "'Cairo',sans-serif" }}>
              {ar ? "إظهار أو إخفاء كلمتي المرور" : "Show or hide both passwords"}
            </span>
            <button
              type="button"
              onClick={() => setPasswordsVisible((v) => !v)}
              style={toggleBtnStyle(isDark)}
              aria-pressed={passwordsVisible}
            >
              {passwordsVisible ? (ar ? "إخفاء" : "Hide") : ar ? "إظهار" : "Show"}
            </button>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 12,
              fontSize: "0.82rem",
              color: t.text,
              lineHeight: 1.55,
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
              marginTop: 4,
              padding: "14px 16px",
              borderRadius: 14,
              background: isDark ? "rgba(255,255,255,0.04)" : "rgba(0,200,150,0.06)",
              border: `1px solid ${isDark ? "rgba(0,200,150,0.15)" : "rgba(0,200,150,0.2)"}`,
            }}
          >
            <div>
              {ar ? (
                <>
                  أوافق على{" "}
                  <Link to="/terms" style={{ color: accent, fontWeight: 700 }}>
                    شروط الاستخدام
                  </Link>{" "}
                  و{" "}
                  <Link to="/privacy" style={{ color: accent, fontWeight: 700 }}>
                    سياسة الخصوصية
                  </Link>
                </>
              ) : (
                <>
                  I agree to the{" "}
                  <Link to="/terms" style={{ color: accent, fontWeight: 700 }}>
                    Terms of Use
                  </Link>{" "}
                  and{" "}
                  <Link to="/privacy" style={{ color: accent, fontWeight: 700 }}>
                    Privacy Policy
                  </Link>
                  .
                </>
              )}
            </div>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <input
                type="checkbox"
                id="signup-accept-legal"
                checked={acceptedLegal}
                onChange={(e) => {
                  setAcceptedLegal(e.target.checked);
                  if (e.target.checked) setErr("");
                }}
                aria-label={
                  ar ? "الموافقة على شروط الاستخدام وسياسة الخصوصية" : "Accept Terms of Use and Privacy Policy"
                }
                style={{
                  width: 18,
                  height: 18,
                  accentColor: accent,
                  flexShrink: 0,
                  cursor: "pointer",
                }}
              />
              <label
                htmlFor="signup-accept-legal"
                style={{ cursor: "pointer", fontSize: "0.78rem", color: t.muted, userSelect: "none" }}
              >
                {ar ? "أؤكد الموافقة" : "I confirm"}
              </label>
            </div>
          </div>

          {err && (
            <p
              style={{
                color: isDark ? "#fca5a5" : "#b91c1c",
                fontSize: "0.86rem",
                fontFamily: "'Cairo',sans-serif",
                margin: 0,
                padding: "12px 14px",
                borderRadius: 12,
                background: isDark ? "rgba(248,113,113,0.12)" : "rgba(220,38,38,0.08)",
                border: `1px solid ${isDark ? "rgba(248,113,113,0.35)" : "rgba(220,38,38,0.22)"}`,
              }}
            >
              {err}
            </p>
          )}

          <button
            type="submit"
            className="auth-submit"
            disabled={loading || appleLoading || googleLoading || !acceptedLegal}
            style={{
              marginTop: 4,
              padding: "15px 18px",
              borderRadius: 14,
              border: "none",
              background: `linear-gradient(135deg, ${accent}, ${accent2})`,
              color: "#061018",
              fontFamily: "'Cairo',sans-serif",
              fontWeight: 900,
              fontSize: "1.02rem",
              cursor: loading ? "wait" : !acceptedLegal ? "not-allowed" : "pointer",
              opacity: loading ? 0.75 : !acceptedLegal ? 0.5 : 1,
              boxShadow: "0 8px 24px rgba(0,200,150,0.28)",
            }}
          >
            {loading ? "…" : ar ? "تسجيل" : "Sign up"}
          </button>
        </form>

        <p style={{ marginTop: 22, color: t.muted, fontSize: "0.9rem", textAlign: "center" }}>
          {ar ? "عندك حساب؟" : "Have an account?"}{" "}
          <Link to="/login" state={location.state} className="auth-link" style={{ color: accent, fontWeight: 800 }}>
            {ar ? "دخول" : "Log in"}
          </Link>
        </p>
      </div>
    </div>
  );
}
