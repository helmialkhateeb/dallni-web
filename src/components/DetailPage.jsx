import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import { T } from "../theme.js";
import { PlaceLocationMap } from "./PlaceLocationMap.jsx";
import { PlaceCommunityReviews } from "./PlaceCommunityReviews.jsx";
import { featureLabel } from "../data/placeFeatures.js";
import { buildFriendAdviceBlocks } from "../utils/friendAdvice.js";
import {
  priceStr,
  catInfo,
  formatRating,
  formatIntForLang,
  shouldShowPlaceRating,
  formatOpeningHours,
  formatVibeTags,
  formatPhoneForDisplay,
  phoneToTelHref,
} from "../utils/format.js";
import { PLACES, formatGovernorateLabel, branchLabel } from "../data/places.js";
import { distanceKmToPlace } from "../utils/geo.js";

function normArea(s) {
  return (s || "").trim().toLowerCase();
}

function pickNearbySuggestions(
  place,
  branchLat,
  branchLng,
  excludeId,
  limit = 6,
) {
  const others = PLACES.filter((p) => p.id !== excludeId);
  const g = place.governorate;
  const refArea = normArea(place.area);
  const inGov = others.filter((p) => p.governorate === g);
  const pool = inGov.length
    ? inGov
    : others.filter((p) => p.category === place.category);

  const refLat = branchLat;
  const refLng = branchLng;
  const hasRef = Number.isFinite(refLat) && Number.isFinite(refLng);

  return pool
    .map((p) => {
      let score = 0;
      const pa = normArea(p.area);
      if (refArea && pa === refArea) score += 120;
      else if (refArea && pa && (pa.includes(refArea) || refArea.includes(pa)))
        score += 55;
      if (p.category === place.category) score += 25;
      let distKm = Infinity;
      if (hasRef) {
        distKm = distanceKmToPlace(refLat, refLng, p);
        score += Math.max(0, 45 - Math.min(distKm, 45));
      }
      return { p, score, distKm };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.distKm - b.distKm;
    })
    .slice(0, limit)
    .map((x) => x.p);
}

export function DetailPage({
  place,
  lang,
  theme,
  onBack,
  isFavorite,
  onToggleFavorite,
}) {
  const ar = lang === "ar";
  const t = T[theme];
  const hasBranches = Boolean(place.branches?.length);
  const multiBranch = Boolean(place.branches?.length > 1);
  const [selectedBranchIndex, setSelectedBranchIndex] = useState(0);

  useEffect(() => {
    setSelectedBranchIndex(0);
  }, [place.id]);

  const branchIdx = hasBranches
    ? Math.min(selectedBranchIndex, Math.max(0, place.branches.length - 1))
    : 0;
  const currentBranch = hasBranches ? place.branches[branchIdx] : null;
  const currentBranchLabel = currentBranch ? branchLabel(currentBranch, lang) : "";

  const branchLat = hasBranches && currentBranch != null ? Number(currentBranch.lat) : NaN;
  const branchLng = hasBranches && currentBranch != null ? Number(currentBranch.lng) : NaN;
  const mapLat = Number.isFinite(branchLat) ? branchLat : Number(place.lat);
  const mapLng = Number.isFinite(branchLng) ? branchLng : Number(place.lng);

  const mapsSearchQuery = useMemo(() => {
    const name = ar ? place.nameAr : place.name;
    const gov = formatGovernorateLabel(lang, place.governorate);
    const jordan = ar ? "الأردن" : "Jordan";
    if (hasBranches && currentBranchLabel) {
      return `${name} ${currentBranchLabel} ${gov} ${jordan}`.trim();
    }
    const area = place.area ? `${place.area} ` : "";
    return `${name} ${area}${gov} ${jordan}`.trim().replace(/\s+/g, " ");
  }, [
    ar,
    place.nameAr,
    place.name,
    place.area,
    place.governorate,
    lang,
    hasBranches,
    currentBranchLabel,
  ]);

  /**
   * متعدد الفروع: رابط خاص بالفرع إن وُجد، وإلا اتجاهات حسب اسم الفرع.
   * فرع واحد: رابط المكان العام أو اتجاهات بالاسم.
   */
  const mapsSearchUrl = useMemo(() => {
    if (hasBranches && currentBranch) {
      const bu =
        typeof currentBranch.googleMapsUrl === "string"
          ? currentBranch.googleMapsUrl.trim()
          : "";
      if (/^https?:\/\//i.test(bu)) return bu;
    }
    /** أكثر من فرع: رابط `place.googleMapsUrl` غالباً لفرع واحد — يضلّل الخريطة والـURL عند التبديل */
    if (!multiBranch) {
      const raw = place.googleMapsUrl;
      if (typeof raw === "string") {
        const u = raw.trim();
        if (/^https?:\/\//i.test(u)) return u;
      }
    }
    if (Number.isFinite(mapLat) && Number.isFinite(mapLng)) {
      const lat = Number(mapLat);
      const lng = Number(mapLng);
      return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
    }
    const dest = encodeURIComponent(mapsSearchQuery);
    return `https://www.google.com/maps/dir/?api=1&destination=${dest}`;
  }, [
    hasBranches,
    currentBranch,
    multiBranch,
    place.googleMapsUrl,
    mapsSearchQuery,
    mapLat,
    mapLng,
  ]);

  const ci = catInfo(place.category);
  const nearbySuggestions = useMemo(
    () => pickNearbySuggestions(place, mapLat, mapLng, place.id, 8),
    [place, mapLat, mapLng],
  );
  const friendBlocks = useMemo(
    () => buildFriendAdviceBlocks(place, lang),
    [place, lang],
  );
  const phoneTel = place.phone ? phoneToTelHref(place.phone) : null;
  const phoneLabel = place.phone
    ? formatPhoneForDisplay(place.phone, lang)
    : "";

  return (
    <div
      style={{
        background: t.bg,
        minHeight: "100vh",
        color: t.text,
        fontFamily: "'Outfit',sans-serif",
      }}
    >
      <div
        style={{
          height: 300,
          position: "relative",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: place.image
            ? place.color
            : `radial-gradient(ellipse at 30% 40%,${place.accent}66 0%,${place.color} 70%)`,
          overflow: "hidden",
        }}
      >
        {place.image && (
          <img
            src={place.image}
            alt={ar ? place.nameAr : place.name}
            fetchPriority="high"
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
        {place.image && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              zIndex: 2,
              background: `linear-gradient(to bottom, ${place.color}99 0%, transparent 40%, ${t.bg} 100%)`,
            }}
          />
        )}
        <span
          style={{
            fontSize: place.image ? "4.2rem" : "7rem",
            zIndex: 3,
            position: "relative",
            filter: "drop-shadow(0 12px 32px rgba(0,0,0,0.4))",
          }}
        >
          {place.emoji}
        </span>
        {!place.image && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(to bottom,transparent 50%,${t.bg} 100%)`,
              zIndex: 3,
              pointerEvents: "none",
            }}
          />
        )}
        <button
          type="button"
          onClick={onBack}
          style={{
            position: "absolute",
            top: 18,
            [ar ? "right" : "left"]: 18,
            zIndex: 10,
            width: 44,
            height: 44,
            background: "rgba(0,0,0,0.45)",
            backdropFilter: "blur(12px)",
            border: "1px solid rgba(255,255,255,0.18)",
            borderRadius: "50%",
            color: "#fff",
            fontSize: "1.1rem",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {ar ? "→" : "←"}
        </button>
        <button
          type="button"
          aria-pressed={isFavorite}
          onClick={() => onToggleFavorite?.(place.id)}
          style={{
            position: "absolute",
            top: 18,
            [ar ? "left" : "right"]: 18,
            zIndex: 10,
            width: 44,
            height: 44,
            background: isFavorite
              ? "linear-gradient(145deg, #f43f5e, #e11d48)"
              : "rgba(0,0,0,0.45)",
            backdropFilter: isFavorite ? "none" : "blur(12px)",
            border: isFavorite
              ? "2px solid rgba(255,255,255,0.9)"
              : "1px solid rgba(255,255,255,0.18)",
            borderRadius: "50%",
            cursor: "pointer",
            fontSize: "1.2rem",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: isFavorite ? "0 6px 20px rgba(244,63,94,0.45)" : "none",
          }}
        >
          {isFavorite ? "❤️" : "🤍"}
        </button>
      </div>
      <div
        style={{
          maxWidth: 680,
          margin: "0 auto",
          padding: "0 20px calc(200px + env(safe-area-inset-bottom, 0px))",
          direction: ar ? "rtl" : "ltr",
        }}
      >
        <div
          style={{
            display: "flex",
            gap: 8,
            flexWrap: "wrap",
            marginTop: -18,
            marginBottom: 16,
            position: "relative",
            zIndex: 5,
          }}
        >
          <span
            style={{
              padding: "5px 13px",
              borderRadius: 100,
              fontSize: "0.74rem",
              fontWeight: 700,
              background: "rgba(0,200,150,0.12)",
              border: "1px solid rgba(0,200,150,0.3)",
              color: "#00c896",
            }}
          >
            {ci.icon} {ar ? ci.labelAr : ci.labelEn}
          </span>
          <span
            style={{
              padding: "5px 13px",
              borderRadius: 100,
              fontSize: "0.74rem",
              fontWeight: 700,
              background: "rgba(255,107,53,0.1)",
              border: "1px solid rgba(255,107,53,0.3)",
              color: "#ff6b35",
            }}
          >
            {priceStr(place.priceRange)}
          </span>
          {shouldShowPlaceRating(place.rating) && (
            <span
              style={{
                padding: "5px 13px",
                borderRadius: 100,
                fontSize: "0.74rem",
                fontWeight: 700,
                background: "rgba(240,192,64,0.1)",
                border: "1px solid rgba(240,192,64,0.3)",
                color: "#f0c040",
              }}
            >
              {ar ? (
                <>
                  <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
                    {formatRating(place.rating, lang)} ★ ·{" "}
                    {formatIntForLang(place.reviewCount, lang)}
                  </span>{" "}
                  تقييم
                </>
              ) : (
                <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
                  ★ {formatRating(place.rating, lang)} ·{" "}
                  {formatIntForLang(place.reviewCount, lang)} reviews
                </span>
              )}
            </span>
          )}
          {isFavorite && (
            <span
              style={{
                padding: "5px 13px",
                borderRadius: 100,
                fontSize: "0.74rem",
                fontWeight: 800,
                background: "rgba(244,63,94,0.2)",
                border: "1px solid rgba(251,113,133,0.7)",
                color: "#fda4af",
              }}
            >
              ❤️ {ar ? "محفوظ بالمفضلة" : "In favorites"}
            </span>
          )}
        </div>
        <h1
          style={{
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            fontSize: "clamp(1.8rem,5vw,2.3rem)",
            fontWeight: 900,
            color: t.text,
            marginBottom: ar ? 4 : 8,
          }}
        >
          {ar ? place.nameAr : place.name}
        </h1>
        {ar && (
          <p
            style={{
              fontSize: "0.87rem",
              color: t.muted,
              marginBottom: 18,
              fontFamily: "'Outfit',sans-serif",
            }}
          >
            {place.name}
          </p>
        )}
        <p
          style={{
            fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
            fontSize: "0.97rem",
            lineHeight: 1.85,
            color: t.muted,
            marginBottom: 18,
          }}
        >
          {ar ? place.descriptionAr : place.description}
        </p>

        {Array.isArray(place.features) && place.features.length > 0 && (
          <div style={{ marginBottom: 22 }}>
            <div
              style={{
                fontSize: "0.6rem",
                color: t.muted,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: 8,
                fontWeight: 800,
              }}
            >
              {ar ? "خصائص مفيدة للفلترة" : "Features"}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {place.features.map((fid) => (
                <span
                  key={fid}
                  style={{
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    padding: "6px 12px",
                    borderRadius: 100,
                    background: "rgba(0,200,150,0.1)",
                    border: "1px solid rgba(0,200,150,0.28)",
                    color: "#00c896",
                    fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  }}
                >
                  {featureLabel(fid, lang)}
                </span>
              ))}
            </div>
          </div>
        )}

        <div
          style={{
            marginBottom: 22,
            background: t.surface,
            border: `1px solid ${t.border}`,
            borderRadius: 16,
            padding: "16px 17px",
          }}
        >
          <div
            style={{
              fontSize: "0.72rem",
              fontWeight: 800,
              color: "#00c896",
              marginBottom: 12,
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
              letterSpacing: "0.04em",
            }}
          >
            {ar ? "دلّني ينصحك — كأنك سألت صاحبك" : "Straight-up friend advice"}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {friendBlocks.map((b) => (
              <div key={b.key}>
                <div
                  style={{
                    fontSize: "0.68rem",
                    fontWeight: 800,
                    color: t.muted,
                    marginBottom: 4,
                    fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  }}
                >
                  {b.title}
                </div>
                <div
                  style={{
                    fontSize: "0.9rem",
                    lineHeight: 1.75,
                    color: t.text,
                    fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  }}
                >
                  {b.body}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 10,
            marginBottom: 26,
          }}
        >
          <div
            style={{
              background: t.surface,
              border: `1px solid ${t.border}`,
              borderRadius: 13,
              padding: "12px 15px",
            }}
          >
            <div
              style={{
                fontSize: "0.6rem",
                color: t.muted,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              {ar ? "الموقع" : "Location"}
            </div>
            <div
              style={{
                fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                fontSize: "0.88rem",
                fontWeight: 700,
                color: t.text,
              }}
            >
              {ar
                ? hasBranches && currentBranchLabel
                  ? `${formatGovernorateLabel(lang, place.governorate)} · ${currentBranchLabel}`
                  : `${formatGovernorateLabel(lang, place.governorate)} · ${place.area}`
                : hasBranches && currentBranchLabel
                  ? `${currentBranchLabel} — ${formatGovernorateLabel(lang, place.governorate)}`
                  : formatGovernorateLabel(lang, place.governorate)}
            </div>
          </div>
          <div
            style={{
              background: t.surface,
              border: `1px solid ${t.border}`,
              borderRadius: 13,
              padding: "12px 15px",
            }}
          >
            <div
              style={{
                fontSize: "0.6rem",
                color: t.muted,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              {ar ? "أوقات العمل" : "Hours"}
            </div>
            <div
              style={{
                fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                fontSize: "0.88rem",
                fontWeight: 700,
                color: t.text,
              }}
            >
              {formatOpeningHours(place.openingHours, lang)}
            </div>
          </div>
          {place.phone ? (
            <div
              style={{
                gridColumn: "1 / -1",
                background: t.surface,
                border: `1px solid ${t.border}`,
                borderRadius: 13,
                padding: "12px 15px",
              }}
            >
              <div
                style={{
                  fontSize: "0.6rem",
                  color: t.muted,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 4,
                }}
              >
                {ar ? "الهاتف" : "Phone"}
              </div>
              <div
                style={{
                  fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  fontSize: "0.88rem",
                  fontWeight: 700,
                  color: t.text,
                }}
              >
                {phoneTel ? (
                  <a
                    href={phoneTel}
                    dir="ltr"
                    style={{
                      unicodeBidi: "isolate",
                      color: "#00c896",
                      fontWeight: 700,
                      textDecoration: "none",
                      borderBottom: "1px solid rgba(0,200,150,0.45)",
                    }}
                  >
                    {phoneLabel}
                  </a>
                ) : (
                  <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
                    {phoneLabel}
                  </span>
                )}
              </div>
            </div>
          ) : null}
          <div
            style={{
              background: t.surface,
              border: `1px solid ${t.border}`,
              borderRadius: 13,
              padding: "12px 15px",
              minWidth: 0,
              ...(hasBranches ? {} : { gridColumn: "1 / -1" }),
            }}
          >
            <div
              style={{
                fontSize: "0.6rem",
                color: t.muted,
                letterSpacing: "0.1em",
                textTransform: "uppercase",
                marginBottom: 4,
              }}
            >
              {ar ? "الأجواء" : "Vibe"}
            </div>
            <div
              style={{
                fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                fontSize: "0.88rem",
                fontWeight: 700,
                color: t.text,
              }}
            >
              {formatVibeTags(place.tags, lang).slice(0, 3).join(" · ")}
            </div>
          </div>
          {hasBranches ? (
            <div
              style={{
                background: t.surface,
                border: `1px solid ${t.border}`,
                borderRadius: 13,
                padding: "12px 15px",
                minWidth: 0,
              }}
            >
              <div
                style={{
                  fontSize: "0.6rem",
                  color: t.muted,
                  letterSpacing: "0.1em",
                  textTransform: "uppercase",
                  marginBottom: 6,
                }}
              >
                🏪 {ar ? "الفروع" : "Branches"} (
                {formatIntForLang(place.branches.length, lang)})
              </div>
              <label
                htmlFor={`branch-select-${place.id}`}
                style={{
                  display: "block",
                  fontSize: "0.68rem",
                  fontWeight: 800,
                  color: t.text,
                  fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  marginBottom: 6,
                  lineHeight: 1.35,
                }}
              >
                {multiBranch
                  ? ar
                    ? "اختر الفرع — يتحدّث الموقع والخريطة والاتجاهات"
                    : "Choose branch — map & directions update"
                  : ar
                    ? "الفرع — الموقع والخريطة والاتجاهات"
                    : "Branch — map & directions"}
              </label>
              <select
                id={`branch-select-${place.id}`}
                name="branch"
                value={branchIdx}
                onChange={(e) => setSelectedBranchIndex(Number(e.target.value))}
                aria-label={ar ? "اختيار الفرع" : "Select branch"}
                style={{
                  width: "100%",
                  maxWidth: "100%",
                  boxSizing: "border-box",
                  padding: "10px 12px",
                  borderRadius: 10,
                  border: `1px solid ${t.border}`,
                  background: t.card,
                  color: t.text,
                  fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  fontSize: "0.82rem",
                  fontWeight: 700,
                  cursor: multiBranch ? "pointer" : "default",
                  appearance: "auto",
                }}
              >
                {place.branches.map((b, i) => (
                  <option key={`branch-opt-${place.id}-${i}`} value={i}>
                    {branchLabel(b, lang)}
                  </option>
                ))}
              </select>
            </div>
          ) : null}
        </div>
        {Number.isFinite(mapLat) && Number.isFinite(mapLng) && (
          <PlaceLocationMap
            key={`${place.id}-b${branchIdx}-${Number(mapLat).toFixed(5)}-${Number(mapLng).toFixed(5)}`}
            lat={mapLat}
            lng={mapLng}
            theme={theme}
            lang={lang}
            openInGoogleMapsUrl={mapsSearchUrl}
            approximate={
              place.locationApproximate === true ||
              (hasBranches && currentBranch?.locationApproximate === true)
            }
          />
        )}

        <PlaceCommunityReviews placeId={place.id} lang={lang} theme={theme} />
      </div>
      <div
        style={{
          position: "fixed",
          bottom: "calc(96px + env(safe-area-inset-bottom, 0px))",
          left: 0,
          right: 0,
          zIndex: 160,
          background: t.bg,
          borderTop: `1px solid ${t.border}`,
          padding: "12px 0 14px",
          boxShadow:
            theme === "dark"
              ? "0 -12px 40px rgba(0,0,0,0.45)"
              : "0 -8px 32px rgba(0,0,0,0.08)",
        }}
      >
        <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 20px" }}>
          <a
            href={mapsSearchUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
              width: "100%",
              padding: "14px 16px",
              background: "#00c896",
              color: "#0e1117",
              borderRadius: 16,
              fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
              fontSize: "0.95rem",
              fontWeight: 900,
              textDecoration: "none",
              boxShadow: "0 8px 28px rgba(0,200,150,0.28)",
              marginBottom: nearbySuggestions.length > 0 ? 12 : 0,
            }}
          >
            📍 {ar ? "الوصول الدقيق — خرائط جوجل" : "Directions — Google Maps"}
          </a>
          {nearbySuggestions.length > 0 && (
            <div>
              <p
                style={{
                  fontSize: "0.72rem",
                  fontWeight: 800,
                  color: t.muted,
                  fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
                  marginBottom: 8,
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                }}
              >
                {ar ? "اقتراحات قريبة من هنا" : "Nearby picks"}
              </p>
              <div
                className="nearby-picks-noscroll"
                dir={ar ? "rtl" : "ltr"}
                style={{
                  display: "flex",
                  gap: 10,
                  overflowX: "auto",
                  paddingBottom: 2,
                  WebkitOverflowScrolling: "touch",
                }}
              >
                {nearbySuggestions.map((p) => (
                  <Link
                    key={p.id}
                    to={`/place/${p.id}`}
                    style={{
                      flex: "0 0 auto",
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      minWidth: 0,
                      maxWidth: 220,
                      padding: "8px 11px",
                      background: t.surface,
                      border: `1px solid ${t.border}`,
                      borderRadius: 14,
                      textDecoration: "none",
                      color: t.text,
                    }}
                  >
                    <div
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        overflow: "hidden",
                        background: `radial-gradient(ellipse,${p.accent}55,${p.color})`,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: "1.1rem",
                        flexShrink: 0,
                      }}
                    >
                      {p.image ? (
                        <img
                          src={p.image}
                          alt={ar ? p.nameAr : p.name}
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      ) : (
                        p.emoji
                      )}
                    </div>
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div
                        style={{
                          fontFamily: ar
                            ? "'Cairo',sans-serif"
                            : "'Outfit',sans-serif",
                          fontWeight: 800,
                          fontSize: "0.78rem",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {ar ? p.nameAr : p.name}
                      </div>
                      <div
                        style={{
                          fontSize: "0.65rem",
                          color: t.muted,
                          marginTop: 2,
                        }}
                      >
                        {ar
                          ? p.area
                          : formatGovernorateLabel(lang, p.governorate)}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
