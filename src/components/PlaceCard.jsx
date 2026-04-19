import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { T } from "../theme.js";
import {
  priceStr,
  catInfo,
  toAr,
  formatRating,
  formatIntForLang,
  shouldShowPlaceRating,
  formatOpeningHours,
  formatVibeTags,
} from "../utils/format.js";
import { formatGovernorateLabel } from "../data/places.js";
import { placeListHeroImage } from "../utils/placeListHeroImage.js";

export function PlaceCard({ place, lang, theme, index, isFavorite, onToggleFavorite, distanceKm = null }) {
  const ar = lang === "ar";
  const t = T[theme];
  const ci = catInfo(place.category);
  const [hov, setHov] = useState(false);
  const navigate = useNavigate();
  const heroSrc = placeListHeroImage(place, "banner");

  return (
    <div
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && navigate(`/place/${place.id}`)}
      onClick={() => navigate(`/place/${place.id}`)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: t.card,
        border: `1px solid ${
          isFavorite ? "rgba(244,63,94,0.55)" : hov ? "rgba(0,200,150,0.35)" : t.border
        }`,
        borderRadius: 22,
        overflow: "hidden",
        cursor: "pointer",
        transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
        transform: hov ? "translateY(-6px) scale(1.01)" : "none",
        boxShadow: hov
          ? "0 24px 48px rgba(0,0,0,0.22)"
          : isFavorite
            ? "0 0 0 1px rgba(244,63,94,0.2), 0 8px 28px rgba(244,63,94,0.1)"
            : theme === "light"
              ? "0 2px 14px rgba(0,0,0,0.06)"
              : "none",
        animation: "cardIn 0.45s ease both",
        animationDelay: `${index * 0.04}s`,
        display: "flex",
        flexDirection: "column",
        position: "relative",
      }}
    >
      <div
        style={{
          height: 185,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          background: heroSrc
            ? `${place.color}`
            : `radial-gradient(ellipse at 35% 45%,${place.accent}88 0%,${place.color} 65%)`,
          overflow: "hidden",
        }}
      >
        {heroSrc && (
          <img
            src={heroSrc}
            alt={ar ? place.nameAr : place.name}
            loading="lazy"
            decoding="async"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              zIndex: 1,
            }}
          />
        )}
        {heroSrc && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              background: `linear-gradient(145deg, ${place.color}aa 0%, transparent 45%, rgba(0,0,0,0.35) 100%)`,
            }}
          />
        )}
        <span
          style={{
            fontSize: heroSrc ? "2.85rem" : "4.2rem",
            transition: "transform 0.35s ease",
            transform: hov ? "scale(1.13) translateY(-4px)" : "scale(1)",
            filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.45))",
            zIndex: 3,
            position: heroSrc ? "absolute" : "relative",
            bottom: heroSrc ? 14 : undefined,
            [ar ? "left" : "right"]: heroSrc ? 14 : undefined,
          }}
        >
          {place.emoji}
        </span>
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: `linear-gradient(135deg,${place.accent}22 0%,transparent 60%)`,
            opacity: hov ? 1 : 0,
            transition: "opacity 0.3s",
            zIndex: heroSrc ? 4 : 1,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 75,
            background: `linear-gradient(to top,${t.card},transparent)`,
            zIndex: heroSrc ? 5 : 3,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 11,
            left: 11,
            right: 11,
            display: "flex",
            alignItems: "center",
            gap: 8,
            zIndex: heroSrc ? 6 : 4,
          }}
          dir={ar ? "rtl" : "ltr"}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 4,
              background: "rgba(0,0,0,0.55)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(255,255,255,0.12)",
              color: "#fff",
              fontSize: "0.63rem",
              fontWeight: 600,
              padding: "4px 9px",
              borderRadius: 100,
              maxWidth: "calc(100% - 120px)",
              minWidth: 0,
            }}
          >
            <span style={{ fontSize: "0.8rem", flexShrink: 0 }}>{ci.icon}</span>
            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {ar ? ci.labelAr : ci.labelEn}
            </span>
          </div>
          <div style={{ flex: 1, minWidth: 4 }} aria-hidden />
          <button
            type="button"
            aria-label={isFavorite ? "remove favorite" : "add favorite"}
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite?.(place.id);
            }}
            style={{
              flexShrink: 0,
              width: 40,
              height: 40,
              borderRadius: "50%",
              border: isFavorite ? "2px solid rgba(255,255,255,0.95)" : "none",
              background: isFavorite ? "linear-gradient(145deg, #f43f5e, #e11d48)" : "rgba(0,0,0,0.45)",
              backdropFilter: isFavorite ? "none" : "blur(10px)",
              cursor: "pointer",
              fontSize: "1.1rem",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: isFavorite ? "0 4px 14px rgba(244,63,94,0.55)" : "none",
            }}
          >
            {isFavorite ? "❤️" : "🤍"}
          </button>
          <div
            style={{
              flexShrink: 0,
              background: "#00c896",
              color: "#0b0e17",
              fontSize: "0.63rem",
              fontWeight: 900,
              padding: "4px 9px",
              borderRadius: 100,
            }}
          >
            {priceStr(place.priceRange)}
          </div>
        </div>
        {shouldShowPlaceRating(place.rating) && (
          <div
            dir="ltr"
            style={{
              position: "absolute",
              bottom: 11,
              [ar ? "right" : "left"]: 13,
              zIndex: heroSrc ? 7 : 5,
              display: "flex",
              alignItems: "center",
              gap: 4,
              background: "rgba(240,192,64,0.18)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(240,192,64,0.4)",
              color: "#f0c040",
              fontSize: "0.72rem",
              fontWeight: 800,
              padding: "4px 10px",
              borderRadius: 100,
              unicodeBidi: "isolate",
            }}
          >
            ★ {formatRating(place.rating, lang)}{" "}
            <span style={{ color: "rgba(240,192,64,0.55)", fontWeight: 400, fontSize: "0.62rem" }}>
              ({formatIntForLang(place.reviewCount, lang)})
            </span>
          </div>
        )}
      </div>
      <div
        style={{
          padding: "13px 15px 11px",
          flex: 1,
          display: "flex",
          flexDirection: "column",
          gap: 7,
        }}
        dir={ar ? "rtl" : "ltr"}
      >
        <div>
          <div
            style={{
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
              fontSize: "1.04rem",
              fontWeight: 900,
              color: t.text,
              lineHeight: 1.2,
              marginBottom: ar ? 2 : 0,
            }}
          >
            {ar ? place.nameAr : place.name}
          </div>
          {ar && (
            <div style={{ fontSize: "0.69rem", color: t.mid, fontFamily: "'Outfit',sans-serif" }}>{place.name}</div>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 7, flexWrap: "wrap" }}>
          <span style={{ fontSize: "0.69rem", color: t.muted }}>
            📍 {ar ? place.area : formatGovernorateLabel(lang, place.governorate)}
          </span>
          {distanceKm != null && Number.isFinite(distanceKm) && (
            <>
              <span style={{ width: 3, height: 3, background: t.mid, borderRadius: "50%", flexShrink: 0 }} />
              <span
                style={{
                  fontSize: "0.69rem",
                  fontWeight: 800,
                  color: "#00c896",
                  fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                }}
              >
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
              </span>
            </>
          )}
          <span style={{ width: 3, height: 3, background: t.mid, borderRadius: "50%", flexShrink: 0 }} />
          <span
            style={{
              fontSize: "0.67rem",
              color: t.muted,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              maxWidth: 120,
            }}
          >
            🕐 {formatOpeningHours(place.openingHours, lang)}
          </span>
          {place.branches?.length > 1 && (
            <>
              <span style={{ width: 3, height: 3, background: t.mid, borderRadius: "50%", flexShrink: 0 }} />
              <span
                style={{
                  fontSize: "0.65rem",
                  color: "#00c896",
                  fontWeight: 800,
                  fontFamily: "'Cairo',sans-serif",
                }}
              >
                🏪 {formatIntForLang(place.branches.length, lang)} {ar ? "فروع" : "branches"}
              </span>
            </>
          )}
        </div>
        <div
          style={{
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            fontSize: "0.77rem",
            color: t.muted,
            lineHeight: 1.62,
            flex: 1,
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
          }}
        >
          {ar ? place.descriptionAr : place.description}
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 2 }}>
          <div style={{ display: "flex", gap: 4, flexWrap: "wrap", minWidth: 0 }}>
            {formatVibeTags(place.tags, lang)
              .slice(0, 2)
              .map((tag, i) => (
                <span
                  key={`${place.id}-${i}-${tag}`}
                  style={{
                    fontSize: "0.6rem",
                    fontWeight: 600,
                    background: t.surface,
                    border: `1px solid ${t.border}`,
                    color: t.muted,
                    padding: "2px 8px",
                    borderRadius: 100,
                    fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  }}
                >
                  {tag}
                </span>
              ))}
          </div>
          <span
            style={{
              fontSize: "0.73rem",
              fontWeight: 700,
              color: "#00c896",
              fontFamily: "'Outfit',sans-serif",
            }}
          >
            {ar ? "التفاصيل ←" : "Details →"}
          </span>
        </div>
      </div>
    </div>
  );
}
