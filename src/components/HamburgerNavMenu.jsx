import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";

const ACCENT = "#00c896";

const PRIMARY_LINKS = [
  { to: "/browse", labelAr: "تصفح الأماكن", labelEn: "Browse places" },
  { to: "/map", labelAr: "الخريطة", labelEn: "Map" },
  { to: "/favorites", labelAr: "المفضلة", labelEn: "Saved" },
  { to: "/profile", labelAr: "حسابي", labelEn: "Profile" },
];

const SECONDARY_LINKS = [
  { to: "/about", labelAr: "عن دلّني", labelEn: "About" },
  { to: "/privacy", labelAr: "الخصوصية", labelEn: "Privacy" },
  { to: "/terms", labelAr: "الشروط", labelEn: "Terms" },
];

/**
 * زر همبرغر + قائمة منسدلة (إغلاق بالخلفية، خارج اللوحة، أو Escape).
 */
export function HamburgerNavMenu({ t, ar, isDark, onOpenChange }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    onOpenChange?.(open);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("click", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const linkRow = {
    display: "block",
    color: t.text,
    textDecoration: "none",
    padding: "12px 14px",
    borderRadius: 10,
    fontSize: "0.9rem",
    fontWeight: 700,
    fontFamily: ar ? "'Cairo',sans-serif" : "'Outfit',sans-serif",
    textAlign: ar ? "right" : "left",
    transition: "background 0.15s ease",
  };

  return (
    <>
      {open && (
        <div
          aria-hidden
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 80,
            background: "rgba(0,0,0,0.38)",
          }}
          onClick={() => setOpen(false)}
        />
      )}
      <div ref={menuRef} style={{ position: "relative", flexShrink: 0, alignSelf: "flex-start", zIndex: 100 }}>
        <button
          type="button"
          aria-label={ar ? "القائمة" : "Menu"}
          aria-expanded={open}
          aria-haspopup="true"
          aria-controls="hamburger-nav-panel"
          id="hamburger-nav-trigger"
          onClick={(e) => {
            e.stopPropagation();
            setOpen((o) => !o);
          }}
          style={{
            width: 44,
            height: 44,
            borderRadius: 14,
            border: `1px solid ${open ? "rgba(0,200,150,0.45)" : t.border}`,
            background: open ? "rgba(0,200,150,0.1)" : t.surface,
            cursor: "pointer",
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-start",
            justifyContent: "center",
            gap: open ? 0 : 5,
            paddingInlineStart: 11,
          }}
        >
          <span
            style={{
              width: 20,
              height: 2,
              background: t.text,
              borderRadius: 2,
              opacity: 0.9,
              transformOrigin: "center",
              transform: open ? "translateY(7px) rotate(45deg)" : "none",
              transition: "transform 0.2s ease",
            }}
          />
          <span
            style={{
              width: 20,
              height: open ? 0 : 2,
              background: t.text,
              borderRadius: 2,
              opacity: open ? 0 : 0.85,
              overflow: "hidden",
              transition: "opacity 0.15s ease, height 0.15s ease",
            }}
          />
          <span
            style={{
              width: 20,
              height: 2,
              background: t.text,
              borderRadius: 2,
              opacity: 0.9,
              transformOrigin: "center",
              transform: open ? "translateY(-7px) rotate(-45deg)" : "none",
              transition: "transform 0.2s ease",
            }}
          />
        </button>

        {open && (
          <div
            id="hamburger-nav-panel"
            role="menu"
            aria-labelledby="hamburger-nav-trigger"
            style={{
              position: "absolute",
              top: "calc(100% + 10px)",
              left: 0,
              minWidth: minMenuWidth(ar),
              maxWidth: "min(92vw, 280px)",
              background: t.surface,
              border: `1px solid ${t.border}`,
              borderRadius: 14,
              boxShadow: isDark ? "0 20px 56px rgba(0,0,0,0.55)" : "0 16px 48px rgba(15,23,42,0.18)",
              padding: 8,
              zIndex: 110,
            }}
          >
            <div style={{ padding: "4px 6px 8px", borderBottom: `1px solid ${t.border}` }}>
              <div style={{ fontSize: "0.68rem", fontWeight: 800, color: ACCENT, letterSpacing: "0.06em" }}>
                {ar ? "تنقّل" : "Navigate"}
              </div>
            </div>
            <nav style={{ display: "flex", flexDirection: "column", gap: 2, paddingTop: 6 }} aria-label={ar ? "روابط سريعة" : "Quick links"}>
              {PRIMARY_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  style={linkRow}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(0,200,150,0.08)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                  }}
                >
                  {ar ? item.labelAr : item.labelEn}
                </Link>
              ))}
            </nav>
            <div
              style={{
                height: 1,
                margin: "8px 4px",
                background: t.border,
              }}
            />
            <nav style={{ display: "flex", flexDirection: "column", gap: 2 }} aria-label={ar ? "معلومات" : "Info"}>
              {SECONDARY_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  role="menuitem"
                  onClick={() => setOpen(false)}
                  style={{ ...linkRow, fontWeight: 600, color: t.muted }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = "rgba(0,200,150,0.06)";
                    e.currentTarget.style.color = t.text;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.color = t.muted;
                  }}
                >
                  {ar ? item.labelAr : item.labelEn}
                </Link>
              ))}
            </nav>
          </div>
        )}
      </div>
    </>
  );
}

function minMenuWidth(ar) {
  return ar ? 200 : 190;
}
