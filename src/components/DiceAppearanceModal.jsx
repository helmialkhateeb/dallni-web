import { useRef, useState } from "react";
import { T, fontSans } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { resetDiceUi, saveDiceCustomDataUrl, saveDiceStyle } from "../utils/diceUiPrefs.js";

/** @typedef {import("../utils/diceUiPrefs.js").DiceUiStyle} DiceUiStyle */

export function DiceMark({ style, customDataUrl, size = 44 }) {
  const s = size;
  if (style === "custom" && customDataUrl) {
    return (
      <img
        src={customDataUrl}
        alt=""
        width={s}
        height={s}
        style={{ borderRadius: s * 0.22, objectFit: "cover", display: "block" }}
      />
    );
  }
  if (style === "glass") {
    return (
      <div
        style={{
          width: s,
          height: s,
          borderRadius: s * 0.22,
          background: "rgba(255,255,255,0.1)",
          border: "1px solid rgba(255,255,255,0.22)",
          display: "grid",
          placeItems: "center",
          fontSize: s * 0.55,
        }}
      >
        🎲
      </div>
    );
  }
  if (style === "minimal") {
    return (
      <div
        style={{
          width: s,
          height: s,
          borderRadius: s * 0.22,
          border: "2px solid rgba(0,200,150,0.65)",
          color: "#00e8b0",
          display: "grid",
          placeItems: "center",
          fontWeight: 900,
          fontSize: s * 0.5,
        }}
      >
        🎲
      </div>
    );
  }
  if (style === "emoji") return <span style={{ fontSize: s * 0.78 }}>🎲</span>;
  if (style === "dark") return <span style={{ fontSize: s * 0.78, filter: "grayscale(1) brightness(0.75)" }}>🎲</span>;
  if (style === "funny") return <span style={{ fontSize: s * 0.78 }}>🤪</span>;
  return (
    <div
      style={{
        width: s,
        height: s,
        borderRadius: s * 0.22,
        background: "linear-gradient(145deg,#123b33,#0b1c18)",
        border: "1px solid rgba(0,200,150,0.55)",
        boxShadow: "0 0 18px rgba(0,200,150,0.2)",
        display: "grid",
        placeItems: "center",
        fontSize: s * 0.55,
      }}
    >
      🎲
    </div>
  );
}

const OPTIONS = /** @type {const} */ ([
  { id: "neon", ar: "نرد نيون", en: "Neon dice" },
  { id: "glass", ar: "زجاجي", en: "Glass" },
  { id: "minimal", ar: "بسيط", en: "Minimal" },
  { id: "emoji", ar: "إيموجي", en: "Emoji" },
  { id: "dark", ar: "داكن", en: "Dark" },
  { id: "funny", ar: "مزح", en: "Funny" },
]);

/**
 * @param {{
 *   open: boolean,
 *   onClose: () => void,
 *   diceStyle: DiceUiStyle,
 *   customDataUrl: string|null,
 *   onPreview: (s: DiceUiStyle, url: string|null) => void,
 * }} props
 */
export function DiceAppearanceModal({ open, onClose, diceStyle, customDataUrl, onPreview }) {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];
  const f = fontSans(ar);
  const fileRef = useRef(null);
  const [err, setErr] = useState(null);

  if (!open) return null;

  const apply = (s, url = null) => {
    saveDiceStyle(s);
    saveDiceCustomDataUrl(url);
    onPreview(s, url);
  };

  const onPickFile = () => {
    setErr(null);
    fileRef.current?.click();
  };

  const onFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file || !file.type.startsWith("image/")) return;
    if (file.size > 480 * 1024) {
      setErr(ar ? "الصورة كبيرة — اختر أقل من ٤٨٠ كيلوبايت" : "Image too large — pick under 480KB");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === "string" ? reader.result : null;
      if (!dataUrl || dataUrl.length > 1_200_000) {
        setErr(ar ? "تعذّر حفظ الصورة — جرّب صورة أصغر" : "Could not store — try a smaller image");
        return;
      }
      apply("custom", dataUrl);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={ar ? "تغيير شكل النرد" : "Dice appearance"}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 400,
        background: "rgba(4,5,8,0.72)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: "max(12px, env(safe-area-inset-bottom))",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 520,
          borderRadius: "24px 24px 18px 18px",
          background: theme === "dark" ? "rgba(11,14,23,0.96)" : t.surface,
          border: `1px solid ${theme === "dark" ? "rgba(0,200,150,0.28)" : t.border}`,
          boxShadow: "0 22px 60px rgba(0,0,0,0.45)",
          padding: "16px 16px 18px",
          fontFamily: f,
        }}
      >
        <div style={{ width: 44, height: 4, borderRadius: 100, background: "rgba(255,255,255,0.12)", margin: "0 auto 12px" }} />
        <h2 style={{ margin: 0, textAlign: "center", fontSize: "1.05rem", fontWeight: 900, color: t.text }}>
          {ar ? "غيّر شكل النرد 🎲" : "Change the dice look 🎲"}
        </h2>
        <p style={{ margin: "8px 0 14px", textAlign: "center", fontSize: "0.78rem", fontWeight: 600, color: t.muted, lineHeight: 1.45 }}>
          {ar ? "اضغط مطوّل على زر النرد في الصفحة الرئيسية لفتح هذه اللوحة." : "Long-press the home dice button to open this sheet."}
        </p>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
            gap: 10,
            marginBottom: 12,
          }}
        >
          {OPTIONS.map((o) => {
            const active = diceStyle === o.id;
            return (
              <button
                key={o.id}
                type="button"
                className="card-press"
                onClick={() => apply(o.id, null)}
                style={{
                  borderRadius: 16,
                  padding: "10px 8px",
                  border: active ? "1px solid rgba(0,232,176,0.85)" : `1px solid ${t.border}`,
                  background: active ? "rgba(0,200,150,0.12)" : t.card,
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 8,
                  color: t.text,
                  transform: active ? "scale(1.03)" : "none",
                  transition: "transform 0.2s ease, border-color 0.2s ease",
                }}
              >
                <DiceMark style={o.id} customDataUrl={null} size={40} />
                <span style={{ fontSize: "0.72rem", fontWeight: 800 }}>{ar ? o.ar : o.en}</span>
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: 10, marginBottom: err ? 8 : 0 }}>
          <button
            type="button"
            className="card-press"
            onClick={onPickFile}
            style={{
              flex: 1,
              padding: "12px 10px",
              borderRadius: 14,
              border: `1px solid rgba(0,200,150,0.45)`,
              background: "transparent",
              color: t.text,
              fontWeight: 800,
              fontSize: "0.82rem",
              cursor: "pointer",
            }}
          >
            {ar ? "رفع صورة مخصّصة" : "Upload image"}
          </button>
          <button
            type="button"
            className="card-press"
            onClick={() => {
              resetDiceUi();
              onPreview("neon", null);
            }}
            style={{
              flex: 1,
              padding: "12px 10px",
              borderRadius: 14,
              border: `1px solid ${t.border}`,
              background: t.card,
              color: t.muted,
              fontWeight: 800,
              fontSize: "0.82rem",
              cursor: "pointer",
            }}
          >
            {ar ? "إعادة الافتراضي" : "Reset default"}
          </button>
        </div>
        {err ? (
          <p style={{ margin: "0 0 10px", fontSize: "0.75rem", fontWeight: 700, color: "#f87171", textAlign: "center" }}>{err}</p>
        ) : null}
        <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={onFile} />

        <div style={{ display: "flex", justifyContent: "center", marginTop: 6 }}>
          <DiceMark style={diceStyle} customDataUrl={customDataUrl} size={56} />
        </div>

        <button
          type="button"
          className="card-press"
          onClick={onClose}
          style={{
            marginTop: 14,
            width: "100%",
            padding: "12px",
            borderRadius: 14,
            border: `1px solid ${t.border}`,
            background: t.surface,
            color: t.text,
            fontWeight: 800,
            cursor: "pointer",
          }}
        >
          {ar ? "تم" : "Done"}
        </button>
      </div>
    </div>
  );
}
