import { useState, useEffect, useRef, useCallback } from "react";
import { PLACES, GOVERNORATE_OPTIONS } from "../data/places.js";
import { CATEGORIES } from "../data/categories.js";
import { toAr } from "../utils/format.js";
import { LOGO_URL } from "../brand.js";
import { T } from "../theme.js";

/** خروج تلقائي — ناعم */
const EXIT_MS = 400;
/** خروج عند تخطي — أسرع بدون شاشة بيضاء */
const SKIP_EXIT_MS = 160;
/** أقصر قليلاً لتشعّس أسرع دون إزعاج من يحب الرسوم */
const SPLASH_MS = 1700;

export function SplashScreen({ lang, onDone }) {
  const [phase, setPhase] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [exitDuration, setExitDuration] = useState(EXIT_MS);
  const [reduceMotion, setReduceMotion] = useState(false);
  const ar = lang === "ar";
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const endedRef = useRef(false);
  const t = T.dark;

  const complete = useCallback(() => {
    if (endedRef.current) return;
    endedRef.current = true;
    doneRef.current();
  }, []);

  const beginLeave = useCallback((ms) => {
    setExitDuration(ms);
    setLeaving(true);
    window.setTimeout(complete, ms);
  }, [complete]);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncReduce = () => setReduceMotion(mq.matches);
    syncReduce();
    mq.addEventListener("change", syncReduce);

    if (mq.matches) {
      setPhase(3);
      const exitAt = setTimeout(() => beginLeave(SKIP_EXIT_MS), 280);
      return () => {
        mq.removeEventListener("change", syncReduce);
        clearTimeout(exitAt);
      };
    }

    const a = requestAnimationFrame(() => setPhase(1));
    const t2 = setTimeout(() => setPhase(2), 380);
    const t3 = setTimeout(() => setPhase(3), 820);
    const tExit = setTimeout(() => beginLeave(EXIT_MS), SPLASH_MS);
    return () => {
      mq.removeEventListener("change", syncReduce);
      cancelAnimationFrame(a);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(tExit);
    };
  }, [beginLeave]);

  const pinY = phase >= 1 ? 0 : -120;
  const logoScale = phase >= 2 ? 1 : 0.65;
  const logoOp = phase >= 2 ? 1 : 0;
  const textOp = phase >= 3 ? 1 : 0;

  const ringAnim = reduceMotion ? "none" : "splashRing 2.4s ease-in-out infinite";
  const shineAnim = reduceMotion || phase < 2 ? "none" : "splashShine 2.4s ease-in-out infinite";

  const shellBg = `linear-gradient(155deg, ${t.bg} 0%, #121826 42%, #0d121c 100%)`;

  return (
    <div
      dir={ar ? "rtl" : "ltr"}
      role="status"
      aria-live="polite"
      aria-busy={!leaving}
      aria-label={ar ? "جاري فتح دلّني" : "Opening Dallni"}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 2147483000,
        minHeight: "100dvh",
        background: shellBg,
        fontFamily: "'Outfit',sans-serif",
        overflow: "hidden",
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
    >
      {/* الطبقة الداخلية فقط تتلاشى — الخلفية تبقى داكنة حتى إزالة المكوّن */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          paddingInline: 20,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          opacity: leaving ? 0 : 1,
          transform: leaving ? "translateY(-6px) scale(0.992)" : "translateY(0) scale(1)",
          transition: `opacity ${exitDuration}ms cubic-bezier(0.4, 0, 0.2, 1), transform ${exitDuration}ms cubic-bezier(0.4, 0, 0.2, 1)`,
          pointerEvents: leaving ? "none" : "auto",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 85% 55% at 50% 38%, rgba(204,32,32,0.14) 0%, transparent 58%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 120% 80% at 80% 100%, rgba(0,200,150,0.08) 0%, transparent 45%)",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(255,255,255,0.028) 1px,transparent 1px)",
            backgroundSize: "28px 28px",
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0,0.35) 100%)",
            pointerEvents: "none",
          }}
        />

        <style>{`
        @keyframes splashRing {
          0%, 100% { transform: scale(1); opacity: 0.38; }
          50% { transform: scale(1.06); opacity: 0.82; }
        }
        @keyframes splashShine {
          0%, 100% { filter: brightness(1) drop-shadow(0 0 0 rgba(0,200,150,0)); }
          50% { filter: brightness(1.12) drop-shadow(0 0 28px rgba(0,200,150,0.22)); }
        }
        @keyframes splashProgress {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
        .splash-skip:hover {
          background: rgba(255,255,255,0.1) !important;
          border-color: rgba(0,200,150,0.35) !important;
          color: rgba(238,242,255,0.92) !important;
        }
        .splash-skip:focus-visible {
          outline: 2px solid rgba(0,200,150,0.55);
          outline-offset: 3px;
        }
      `}</style>

        <div
          aria-hidden
          style={{
            position: "absolute",
            width: 300,
            height: 300,
            borderRadius: "50%",
            border: "1px solid rgba(0,200,150,0.12)",
            animation: ringAnim,
          }}
        />
        <div
          aria-hidden
          style={{
            position: "absolute",
            width: 360,
            height: 360,
            borderRadius: "50%",
            border: "1px solid rgba(255,255,255,0.04)",
            animation: reduceMotion ? "none" : "splashRing 3.2s ease-in-out infinite 0.35s",
          }}
        />

        <div
          style={{
            position: "relative",
            zIndex: 5,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            transform: `translateY(${pinY}px)`,
            transition: reduceMotion ? "none" : "transform 0.78s cubic-bezier(0.34,1.3,0.64,1)",
          }}
        >
          <div
            style={{
              transform: `scale(${logoScale})`,
              opacity: logoOp,
              transition: reduceMotion ? "none" : "transform 0.68s cubic-bezier(0.34,1.56,0.64,1), opacity 0.52s ease",
              animation: shineAnim,
            }}
          >
            <img
              src={LOGO_URL}
              alt=""
              width={140}
              height={140}
              decoding="async"
              fetchPriority="high"
              style={{
                width: 140,
                height: 140,
                maxWidth: "min(48vw, 188px)",
                maxHeight: "min(48vw, 188px)",
                objectFit: "contain",
                display: "block",
              }}
            />
          </div>

          <h1
            style={{
              fontFamily: "'Cairo',sans-serif",
              fontSize: "clamp(2.4rem, 8vw, 3.2rem)",
              fontWeight: 900,
              color: t.text,
              letterSpacing: "-0.03em",
              lineHeight: 1,
              marginTop: 10,
              opacity: textOp,
              transition: reduceMotion ? "none" : "opacity 0.55s ease",
            }}
          >
            دلّني
          </h1>
          <p
            style={{
              fontFamily: "'Outfit',sans-serif",
              fontSize: "0.72rem",
              color: "rgba(238,242,255,0.42)",
              letterSpacing: "0.28em",
              textTransform: "uppercase",
              marginTop: 8,
              opacity: textOp,
              transition: reduceMotion ? "none" : "opacity 0.55s ease",
            }}
          >
            DALLNI
          </p>
          <p
            style={{
              fontFamily: "'Cairo',sans-serif",
              fontSize: "clamp(0.88rem, 3.2vw, 0.98rem)",
              color: "rgba(238,242,255,0.58)",
              marginTop: 16,
              textAlign: "center",
              maxWidth: 320,
              lineHeight: 1.45,
              opacity: textOp,
              transition: reduceMotion ? "none" : "opacity 0.55s ease",
            }}
          >
            {ar ? "اكتشف أحلى أماكن الأردن" : "Discover Jordan's best spots"}
          </p>
          <p
            style={{
              fontFamily: "'Cairo',sans-serif",
              fontSize: "clamp(0.72rem, 2.6vw, 0.82rem)",
              color: "rgba(238,242,255,0.45)",
              marginTop: 10,
              textAlign: "center",
              maxWidth: 340,
              lineHeight: 1.5,
              opacity: textOp,
              transition: reduceMotion ? "none" : "opacity 0.55s ease",
            }}
          >
            {ar
              ? "تصفّح · خريطة · مفضلة — فلاتر سريعة ووصف بالعربي أو الإنجليزي."
              : "Browse · map · favorites — quick filters in Arabic or English."}
          </p>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 8,
              marginTop: 14,
              opacity: textOp,
              transition: reduceMotion ? "none" : "opacity 0.55s ease",
              maxWidth: 360,
            }}
          >
            {(ar
              ? ["محافظات حقيقية", "اقتراحات ذكية", "قريب منك"]
              : ["Real governorates", "Smart hints", "Near you"]
            ).map((label) => (
              <span
                key={label}
                style={{
                  fontSize: "0.68rem",
                  fontWeight: 800,
                  padding: "6px 12px",
                  borderRadius: 100,
                  border: "1px solid rgba(0,200,150,0.22)",
                  color: "rgba(180,255,230,0.85)",
                  fontFamily: "'Cairo',sans-serif",
                  letterSpacing: "0.02em",
                }}
              >
                {label}
              </span>
            ))}
          </div>

          <div
            style={{
              display: "flex",
              gap: "clamp(16px, 5vw, 26px)",
              marginTop: 26,
              opacity: textOp,
              transition: reduceMotion ? "none" : "opacity 0.55s ease",
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            {[
              { n: `${toAr(PLACES.length)}+`, l: ar ? "مكان" : "Places" },
              { n: toAr(GOVERNORATE_OPTIONS.length), l: ar ? "محافظات" : "Govs" },
              { n: toAr(CATEGORIES.filter((c) => c.value).length), l: ar ? "فئات" : "Cats" },
            ].map(({ n, l }) => (
              <div key={l} style={{ textAlign: "center", minWidth: 72 }}>
                <div
                  style={{
                    fontFamily: "'Cairo',sans-serif",
                    fontSize: "1.22rem",
                    fontWeight: 900,
                    color: "#00c896",
                    letterSpacing: "-0.02em",
                  }}
                >
                  {n}
                </div>
                <div
                  style={{
                    fontSize: "0.65rem",
                    color: "rgba(238,242,255,0.38)",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    marginTop: 2,
                  }}
                >
                  {l}
                </div>
              </div>
            ))}
          </div>

          <button
            type="button"
            className="splash-skip"
            onClick={() => beginLeave(SKIP_EXIT_MS)}
            style={{
              marginTop: 30,
              padding: "11px 30px",
              borderRadius: 999,
              border: "1px solid rgba(255,255,255,0.14)",
              background: "rgba(255,255,255,0.055)",
              color: "rgba(238,242,255,0.72)",
              fontFamily: "'Cairo',sans-serif",
              fontSize: "0.84rem",
              cursor: "pointer",
              opacity: textOp,
              transition: "background 0.2s ease, border-color 0.2s ease, color 0.2s ease, opacity 0.55s ease",
            }}
          >
            {ar ? "تخطي" : "Skip"}
          </button>
        </div>

        <div
          aria-hidden
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            bottom: 0,
            height: 3,
            background: "rgba(255,255,255,0.06)",
            zIndex: 10,
          }}
        >
          <div
            style={{
              height: "100%",
              width: "100%",
              background: "linear-gradient(90deg, rgba(0,200,150,0.15), #00c896, rgba(0,200,150,0.45))",
              transform: "scaleX(0)",
              transformOrigin: ar ? "right center" : "left center",
              animation: reduceMotion
                ? "splashProgress 0.55s ease-out forwards"
                : `splashProgress ${(SPLASH_MS + EXIT_MS) / 1000}s linear forwards`,
            }}
          />
        </div>
      </div>
    </div>
  );
}
