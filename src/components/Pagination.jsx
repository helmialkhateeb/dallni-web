import { Link } from "react-router-dom";
import { T } from "../theme.js";
import { toAr } from "../utils/format.js";

export function Pagination({ theme, lang, basePath, page, totalPages }) {
  const t = T[theme];
  const ar = lang === "ar";
  if (totalPages <= 1) return null;

  const href = (p) => {
    if (p <= 1) return basePath === "/" ? "/" : basePath;
    if (basePath === "/") return `/page/${p}`;
    return `${basePath}/page/${p}`;
  };

  const btn = (disabled) => ({
    padding: "8px 14px",
    borderRadius: 10,
    border: `1px solid ${t.border}`,
    background: disabled ? t.surface : t.card,
    color: disabled ? t.mid : t.text,
    textDecoration: "none",
    fontSize: "0.8rem",
    fontWeight: 700,
    pointerEvents: disabled ? "none" : "auto",
    opacity: disabled ? 0.45 : 1,
    fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
  });

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 10,
        flexWrap: "wrap",
        marginTop: 28,
        marginBottom: 16,
      }}
      dir={ar ? "rtl" : "ltr"}
    >
      <Link to={href(page - 1)} style={btn(page <= 1)}>
        {ar ? "← السابق" : "← Previous"}
      </Link>
      <span
        style={{
          color: t.muted,
          fontSize: "0.85rem",
          fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
        }}
      >
        {ar ? (
          <>
            صفحة{" "}
            <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
              {toAr(page)}
            </span>{" "}
            من{" "}
            <span dir="ltr" style={{ unicodeBidi: "isolate" }}>
              {toAr(totalPages)}
            </span>
          </>
        ) : (
          <>
            Page {page} / {totalPages}
          </>
        )}
      </span>
      <Link to={href(page + 1)} style={btn(page >= totalPages)}>
        {ar ? "التالي →" : "Next →"}
      </Link>
    </div>
  );
}
