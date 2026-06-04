import { useNavigate } from "react-router-dom";
import { T } from "../theme.js";
import { formatRating, formatIntForLang, shouldShowPlaceRating, catInfo, toAr } from "../utils/format.js";
import { placeListHeroImage } from "../utils/placeListHeroImage.js";

/**
 * بطاقة أفقية للقوائم المتحركة (قريب منك / ترند) — قريبة من شكل الـ mockup.
 */
export function PlaceCardCompact({ place, lang, theme, distanceKm = null, index = 0 }) {
  const ar = lang === "ar";
  const t = T[theme];
  const navigate = useNavigate();
  const ci = catInfo(place.category);
  const thumbSrc = placeListHeroImage(place, "square");

  return (
    <button
      type="button"
      className="card-press"
      onClick={() => navigate(`/place/${place.id}`)}
      style={{
        flex: "0 0 auto",
        width: "min(280px, calc(100vw - 28px))",
        display: "flex",
        flexDirection: ar ? "row-reverse" : "row",
        alignItems: "stretch",
        gap: 0,
        padding: 0,
        border: `1px solid ${t.border}`,
        borderRadius: 16,
        background: t.card,
        cursor: "pointer",
        textAlign: ar ? "right" : "left",
        overflow: "hidden",
        boxShadow: theme === "light" ? "0 2px 12px rgba(0,0,0,0.06)" : "0 4px 20px rgba(0,0,0,0.2)",
        animation: "cardIn 0.4s ease both",
        animationDelay: `${Math.min(index, 8) * 0.04}s`,
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <div
        style={{
          width: 102,
          flexShrink: 0,
          position: "relative",
          background: place.color,
          minHeight: 102,
        }}
      >
        {thumbSrc ? (
          <img
            src={thumbSrc}
            alt=""
            loading="lazy"
            decoding="async"
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block", minHeight: 102 }}
          />
        ) : (
          <div
            style={{
              width: "100%",
              height: "100%",
              minHeight: 102,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2.2rem",
            }}
          >
            {place.emoji}
          </div>
        )}
        <div
          style={{
            position: "absolute",
            bottom: 6,
            [ar ? "right" : "left"]: 6,
            background: "rgba(0,0,0,0.55)",
            color: "#fff",
            fontSize: "0.55rem",
            fontWeight: 700,
            padding: "2px 6px",
            borderRadius: 6,
          }}
        >
          {ci.icon ?? "📍"}
        </div>
      </div>
      <div
        style={{
          flex: 1,
          padding: "10px 12px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 4,
          minWidth: 0,
        }}
      >
        <div
          style={{
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            fontWeight: 800,
            fontSize: "0.88rem",
            color: t.text,
            lineHeight: 1.25,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {ar ? place.nameAr : place.name}
        </div>
        {shouldShowPlaceRating(place.rating) && (
          <div dir="ltr" style={{ fontSize: "0.72rem", fontWeight: 800, color: "#f0c040" }}>
            ★ {formatRating(place.rating, lang)}{" "}
            <span style={{ color: t.muted, fontWeight: 500, fontSize: "0.65rem" }}>
              ({formatIntForLang(place.reviewCount, lang)})
            </span>
          </div>
        )}
        {distanceKm != null && Number.isFinite(distanceKm) && (
          <div style={{ fontSize: "0.7rem", fontWeight: 800, color: "#00c896", fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif" }}>
            {ar ? (
              <>
                ≈{" "}
                <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
                  {toAr(distanceKm.toFixed(1))}
                </span>{" "}
                كم
              </>
            ) : (
              `≈ ${distanceKm.toFixed(1)} km`
            )}
          </div>
        )}
      </div>
    </button>
  );
}
