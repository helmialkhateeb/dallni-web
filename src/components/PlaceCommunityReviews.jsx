import { useState } from "react";
import { T } from "../theme.js";
import { usePlaceReviews } from "../hooks/usePlaceReviews.js";

function formatShortDate(iso, lang) {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString(lang === "ar" ? "ar-JO" : "en-GB", {
      day: "numeric",
      month: "short",
    });
  } catch {
    return "";
  }
}

export function PlaceCommunityReviews({ placeId, lang, theme }) {
  const ar = lang === "ar";
  const t = T[theme];
  const { reviews, submit, loading, loadError, source } = usePlaceReviews(placeId);
  const [text, setText] = useState("");
  const [recommend, setRecommend] = useState(true);
  const [err, setErr] = useState("");
  const [posting, setPosting] = useState(false);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErr("");
    setPosting(true);
    const r = await submit({ text, recommend });
    setPosting(false);
    if (r.ok) {
      setText("");
      setRecommend(true);
    } else if (r.error === "short") {
      setErr(ar ? "اكتب جملة أو جملتين على الأقل." : "Write at least a short sentence.");
    } else if (r.error === "auth") {
      setErr(ar ? "سجّل الدخول لنشر رأيك على السيرفر." : "Sign in to post a review.");
    } else if (r.error === "unavailable") {
      setErr(ar ? "الخدمة غير متاحة بدون سيرفر." : "This feature needs the live server.");
    } else {
      setErr(ar ? "تعذّر النشر. حاول لاحقاً." : "Could not post. Try again.");
    }
  };

  return (
    <section style={{ marginBottom: 28 }}>
      <h2
        style={{
          fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
          fontSize: "1.05rem",
          fontWeight: 900,
          color: t.text,
          marginBottom: 10,
        }}
      >
        {ar ? "رأي المجتمع" : "Community opinions"}
      </h2>
      <p style={{ fontSize: "0.82rem", color: t.muted, marginBottom: 14, lineHeight: 1.6 }}>
        {source === "api"
          ? ar
            ? "المراجعات تُحفظ على السيرفر — سجّل الدخول لنشر رأيك."
            : "Reviews are stored on the server — sign in to post."
          : source === "local"
            ? ar
              ? "تُحفظ محلياً على جهازك (وضع التطوير) — شارك تجربتك."
              : "Saved on this device (dev mode) — share your experience."
            : ar
              ? "لا يمكن تحميل المراجعات بدون ضبط واجهة الـ API في الإنتاج."
              : "Reviews need VITE_API_URL configured in production."}
      </p>
      {loadError ? (
        <p style={{ color: "#fb7185", fontSize: "0.78rem", marginBottom: 10 }}>
          {ar ? "تعذّر تحميل المراجعات." : "Could not load reviews."}
        </p>
      ) : null}

      <form
        onSubmit={onSubmit}
        style={{
          background: t.surface,
          border: `1px solid ${t.border}`,
          borderRadius: 16,
          padding: "14px 15px",
          marginBottom: 18,
        }}
      >
        <label
          style={{
            display: "block",
            fontSize: "0.65rem",
            fontWeight: 800,
            color: t.muted,
            marginBottom: 6,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
          }}
        >
          {ar ? "تعليقك" : "Your note"}
        </label>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={3}
          maxLength={500}
          dir={ar ? "rtl" : "ltr"}
          placeholder={
            ar ? "مثال: قعدة حلوة بس الزحمة يوم الجمعة..." : "e.g. Great vibe but busy on Fridays..."
          }
          style={{
            width: "100%",
            boxSizing: "border-box",
            resize: "vertical",
            borderRadius: 12,
            border: `1px solid ${t.border}`,
            background: t.card,
            color: t.text,
            padding: "10px 12px",
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            fontSize: "0.88rem",
            marginBottom: 12,
          }}
        />
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 10,
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: "0.78rem", fontWeight: 700, color: t.muted }}>
              {ar ? "أنصح فيه؟" : "Recommend?"}
            </span>
            <button
              type="button"
              onClick={() => setRecommend(true)}
              style={{
                padding: "6px 12px",
                borderRadius: 100,
                border: recommend ? "2px solid #00c896" : `1px solid ${t.border}`,
                background: recommend ? "rgba(0,200,150,0.15)" : t.card,
                color: recommend ? "#00c896" : t.muted,
                fontWeight: 800,
                fontSize: "0.75rem",
                cursor: "pointer",
                fontFamily: "'Cairo',sans-serif",
              }}
            >
              {ar ? "👍 نعم" : "👍 Yes"}
            </button>
            <button
              type="button"
              onClick={() => setRecommend(false)}
              style={{
                padding: "6px 12px",
                borderRadius: 100,
                border: !recommend ? "2px solid #fb7185" : `1px solid ${t.border}`,
                background: !recommend ? "rgba(251,113,133,0.12)" : t.card,
                color: !recommend ? "#fb7185" : t.muted,
                fontWeight: 800,
                fontSize: "0.75rem",
                cursor: "pointer",
                fontFamily: "'Cairo',sans-serif",
              }}
            >
              {ar ? "👎 لا" : "👎 No"}
            </button>
          </div>
          <button
            type="submit"
            disabled={posting || loading || source === "none"}
            style={{
              padding: "10px 18px",
              borderRadius: 100,
              border: "none",
              background: posting || loading || source === "none" ? t.border : "#00c896",
              color: "#0b0e17",
              fontWeight: 900,
              fontSize: "0.82rem",
              cursor: posting || loading || source === "none" ? "not-allowed" : "pointer",
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            }}
          >
            {posting ? (ar ? "…" : "…") : ar ? "نشر" : "Post"}
          </button>
        </div>
        {err ? (
          <p style={{ color: "#fb7185", fontSize: "0.78rem", marginTop: 10, marginBottom: 0 }}>{err}</p>
        ) : null}
      </form>

      {loading ? (
        <p style={{ color: t.muted, fontSize: "0.85rem" }}>{ar ? "جاري التحميل…" : "Loading…"}</p>
      ) : reviews.length === 0 ? (
        <p style={{ color: t.muted, fontSize: "0.85rem" }}>{ar ? "لا توجد آراء بعد — كن الأول." : "No notes yet — be the first."}</p>
      ) : (
        <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          {reviews.map((r) => (
            <li
              key={r.id}
              style={{
                background: t.surface,
                border: `1px solid ${t.border}`,
                borderRadius: 14,
                padding: "12px 14px",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <span style={{ fontSize: "0.72rem", fontWeight: 800, color: r.recommend ? "#00c896" : "#fb7185" }}>
                  {r.recommend ? (ar ? "👍 يُنصح به" : "👍 Recommends") : ar ? "👎 لا يُنصح به" : "👎 Doesn’t recommend"}
                  {r.author ? (
                    <span style={{ fontWeight: 600, color: t.muted, marginInlineStart: 8 }}>· {r.author}</span>
                  ) : null}
                </span>
                <span style={{ fontSize: "0.68rem", color: t.muted }}>{formatShortDate(r.createdAt, lang)}</span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: "0.88rem",
                  lineHeight: 1.65,
                  color: t.text,
                  fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  whiteSpace: "pre-wrap",
                }}
              >
                {r.text}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
