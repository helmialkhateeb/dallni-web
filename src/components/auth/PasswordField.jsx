import { useId, useState } from "react";

const toggleBtnStyle = (isDark) => ({
  minWidth: 52,
  height: 32,
  padding: "0 12px",
  border: "none",
  borderRadius: 8,
  background: isDark ? "rgba(0,200,150,0.14)" : "rgba(0,200,150,0.18)",
  color: "#00c896",
  cursor: "pointer",
  fontSize: "0.72rem",
  fontWeight: 800,
  fontFamily: "'Cairo',sans-serif",
  whiteSpace: "nowrap",
  flexShrink: 0,
});

/**
 * @param {import('react').ReactNode} [labelEnd] — يظهر بجانب الـ label (مثل زر إظهار/إخفاء مرتبط من الأب).
 * @param {boolean} [hideToggle] — بدون زر داخل الحقل؛ مع passwordVisible من الأب.
 */
export function PasswordField({
  value,
  onChange,
  label,
  labelStyle,
  inputStyle,
  autoComplete,
  ar,
  isDark,
  hideToggle = false,
  passwordVisible: controlledVisible,
  labelEnd = null,
}) {
  const [internalVisible, setInternalVisible] = useState(false);
  const uid = useId();

  const visible = hideToggle ? Boolean(controlledVisible) : internalVisible;

  const actionLabel = visible ? (ar ? "إخفاء" : "Hide") : ar ? "إظهار" : "Show";

  const wrap = {
    position: "relative",
    display: "flex",
    alignItems: "center",
  };

  const inputExt = hideToggle
    ? { ...inputStyle }
    : {
        ...inputStyle,
        paddingInlineEnd: ar ? 76 : 62,
      };

  const btn = {
    position: "absolute",
    [ar ? "left" : "right"]: 8,
    top: "50%",
    transform: "translateY(-50%)",
    ...toggleBtnStyle(isDark),
    minWidth: ar ? 56 : 48,
  };

  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {labelEnd != null ? (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            flexWrap: "wrap",
          }}
        >
          <span style={labelStyle}>{label}</span>
          {labelEnd}
        </div>
      ) : (
        <span style={labelStyle}>{label}</span>
      )}
      <div style={wrap}>
        <input
          id={uid}
          className="auth-input"
          type={visible ? "text" : "password"}
          required
          autoComplete={autoComplete}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          style={inputExt}
        />
        {!hideToggle && (
          <button
            type="button"
            tabIndex={-1}
            onClick={() => setInternalVisible((v) => !v)}
            style={btn}
            aria-label={actionLabel}
            aria-pressed={visible}
            title={
              visible
                ? ar
                  ? "إخفاء كلمة المرور"
                  : "Hide password"
                : ar
                  ? "إظهار كلمة المرور"
                  : "Show password"
            }
          >
            {actionLabel}
          </button>
        )}
      </div>
    </label>
  );
}

export { toggleBtnStyle };
