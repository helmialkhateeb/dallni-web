import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { T } from "../theme.js";
import { useSettings } from "../context/SettingsContext.jsx";
import { pickPlaceByQuiz } from "../utils/pickPlaceByQuiz.js";

const STEPS = ["category", "price", "vibe"];

const CATEGORY_OPTIONS = (ar) =>
  ar
    ? [
        { value: null, label: "أي نوع — عشوائي من النتائج" },
        { value: "cafe", label: "☕ كافيه وقعدة" },
        { value: "restaurant", label: "🍽️ مطعم وأكل" },
        { value: "nature", label: "🌿 طبيعة وطلعات" },
        { value: "tourism", label: "🏛️ سياحة وآثار" },
        { value: "shopping", label: "🛍️ تسوق" },
        { value: "entertainment", label: "🎬 ترفيه" },
      ]
    : [
        { value: null, label: "Any — surprise me" },
        { value: "cafe", label: "☕ Café hangout" },
        { value: "restaurant", label: "🍽️ Restaurant" },
        { value: "nature", label: "🌿 Nature" },
        { value: "tourism", label: "🏛️ Tourism" },
        { value: "shopping", label: "🛍️ Shopping" },
        { value: "entertainment", label: "🎬 Entertainment" },
      ];

const PRICE_OPTIONS = (ar) =>
  ar
    ? [
        { value: null, label: "أي ميزانية" },
        { value: "cheap", label: "💵 رخيص" },
        { value: "medium", label: "💰 متوسط" },
        { value: "expensive", label: "💎 مرتفع" },
      ]
    : [
        { value: null, label: "Any budget" },
        { value: "cheap", label: "💵 Budget" },
        { value: "medium", label: "💰 Mid-range" },
        { value: "expensive", label: "💎 Upscale" },
      ];

const VIBE_OPTIONS = (ar) =>
  ar
    ? [
        { value: null, label: "أي أجواء" },
        { value: "study_quiet", label: "📚 هدوء / دراسة" },
        { value: "family_friendly", label: "👨‍👩‍👧 عائلي" },
        { value: "rooftop", label: "🌆 رووف / إطلالة" },
        { value: "photo_spot", label: "📸 تصوير / ترند" },
        { value: "specialty_coffee", label: "☕ سبيشالتي" },
      ]
    : [
        { value: null, label: "Any vibe" },
        { value: "study_quiet", label: "📚 Quiet / study" },
        { value: "family_friendly", label: "👨‍👧 Family" },
        { value: "rooftop", label: "🌆 Rooftop / view" },
        { value: "photo_spot", label: "📸 Photo / trendy" },
        { value: "specialty_coffee", label: "☕ Specialty coffee" },
      ];

export function RandomPlaceQuizModal({ open, onClose, places, copyVariant = "browse" }) {
  const { lang, theme } = useSettings();
  const ar = lang === "ar";
  const t = T[theme];
  const isDark = theme === "dark";
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({
    category: null,
    priceRange: null,
    featureId: null,
  });

  useEffect(() => {
    if (open) {
      setStep(0);
      setAnswers({ category: null, priceRange: null, featureId: null });
    }
  }, [open]);

  if (!open) return null;

  const finish = (nextAnswers) => {
    const chosen = pickPlaceByQuiz(places, nextAnswers);
    onClose();
    if (chosen) navigate(`/place/${chosen.id}`);
  };

  const handleCategory = (value) => {
    const next = { ...answers, category: value };
    setAnswers(next);
    setStep(1);
  };

  const handlePrice = (value) => {
    const next = { ...answers, priceRange: value };
    setAnswers(next);
    setStep(2);
  };

  const handleVibe = (value) => {
    const next = { ...answers, featureId: value };
    setAnswers(next);
    finish(next);
  };

  const stepKey = STEPS[step];
  const title =
    stepKey === "category"
      ? ar
        ? "شو نفسيتك؟"
        : "What are you in the mood for?"
      : stepKey === "price"
        ? ar
          ? "شو ميزانيتك تقريباً؟"
          : "Roughly what budget?"
        : ar
          ? "شو أهم شي بالأجواء؟"
          : "What vibe matters most?";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="random-quiz-title"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 200,
        display: "flex",
        alignItems: "flex-end",
        justifyContent: "center",
        padding: "max(12px, env(safe-area-inset-top)) 12px max(20px, env(safe-area-inset-bottom))",
        background: "rgba(0,0,0,0.55)",
        backdropFilter: "blur(6px)",
      }}
      onClick={onClose}
      onKeyDown={(e) => e.key === "Escape" && onClose()}
    >
      <div
        dir={ar ? "rtl" : "ltr"}
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: 420,
          maxHeight: "85vh",
          overflow: "auto",
          background: t.card,
          border: `1px solid ${t.border}`,
          borderRadius: 22,
          padding: "20px 18px 22px",
          boxShadow: isDark ? "0 24px 60px rgba(0,0,0,0.5)" : "0 20px 50px rgba(0,0,0,0.18)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <button
            type="button"
            onClick={() => (step > 0 ? setStep((s) => s - 1) : onClose())}
            style={{
              border: "none",
              background: t.surface,
              color: t.muted,
              padding: "8px 12px",
              borderRadius: 100,
              cursor: "pointer",
              fontWeight: 700,
              fontSize: "0.8rem",
              fontFamily: "'Cairo',sans-serif",
            }}
          >
            {step > 0 ? (ar ? "← رجوع" : "← Back") : ar ? "إغلاق" : "Close"}
          </button>
          <span style={{ fontSize: "0.72rem", fontWeight: 800, color: t.muted, fontFamily: "'Cairo',sans-serif" }}>
            {ar ? `سؤال ${step + 1} من 3` : `Step ${step + 1} / 3`}
          </span>
        </div>

        <h2
          id="random-quiz-title"
          style={{
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            fontSize: "1.25rem",
            fontWeight: 900,
            color: t.text,
            margin: "0 0 6px",
            lineHeight: 1.25,
          }}
        >
          🎲 {ar ? "دلّني يختارلك" : "Let Dalni pick"}
        </h2>
        <p style={{ fontSize: "0.82rem", color: t.muted, marginBottom: 16, lineHeight: 1.5 }}>
          {copyVariant === "home"
            ? ar
              ? "من كل أماكن دلّني في الأردن — جاوب بسرعة ونفتح لك مكاناً."
              : "From all Dalni places in Jordan — quick answers, one random pick."
            : ar
              ? "من نتائجك الحالية — جاوب بسرعة ونطلع لك مكان."
              : "From your current results — quick answers, one random pick."}
        </p>

        <p style={{ fontSize: "0.9rem", fontWeight: 800, color: t.text, marginBottom: 12, fontFamily: "'Cairo',sans-serif" }}>
          {title}
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {stepKey === "category" &&
            CATEGORY_OPTIONS(ar).map((o) => (
              <button
                key={String(o.value)}
                type="button"
                onClick={() => handleCategory(o.value)}
                style={{
                  textAlign: ar ? "right" : "left",
                  padding: "14px 16px",
                  borderRadius: 14,
                  border: `1px solid ${t.border}`,
                  background: t.surface,
                  color: t.text,
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "'Cairo',sans-serif",
                }}
              >
                {o.label}
              </button>
            ))}

          {stepKey === "price" &&
            PRICE_OPTIONS(ar).map((o) => (
              <button
                key={String(o.value)}
                type="button"
                onClick={() => handlePrice(o.value)}
                style={{
                  textAlign: ar ? "right" : "left",
                  padding: "14px 16px",
                  borderRadius: 14,
                  border: `1px solid ${t.border}`,
                  background: t.surface,
                  color: t.text,
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "'Cairo',sans-serif",
                }}
              >
                {o.label}
              </button>
            ))}

          {stepKey === "vibe" &&
            VIBE_OPTIONS(ar).map((o) => (
              <button
                key={String(o.value)}
                type="button"
                onClick={() => handleVibe(o.value)}
                style={{
                  textAlign: ar ? "right" : "left",
                  padding: "14px 16px",
                  borderRadius: 14,
                  border: `1px solid ${t.border}`,
                  background: t.surface,
                  color: t.text,
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  cursor: "pointer",
                  fontFamily: "'Cairo',sans-serif",
                }}
              >
                {o.label}
              </button>
            ))}
        </div>
      </div>
    </div>
  );
}
