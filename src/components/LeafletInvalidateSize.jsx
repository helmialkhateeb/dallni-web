import { useEffect } from "react";
import { useMap } from "react-leaflet";

/** يصلح بلاطات رمادية/حجم خاطئ بعد التحميل أو تدوير الشاشة (جوال). */
export function LeafletInvalidateSize() {
  const map = useMap();
  useEffect(() => {
    const fix = () => {
      try {
        map.invalidateSize({ animate: false });
      } catch (_) {}
    };
    fix();
    const t1 = window.setTimeout(fix, 120);
    const t2 = window.setTimeout(fix, 500);
    window.addEventListener("resize", fix);
    window.addEventListener("orientationchange", fix);
    let ro;
    try {
      const el = map.getContainer()?.parentElement;
      if (el && typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(fix);
        ro.observe(el);
      }
    } catch (_) {}
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      window.removeEventListener("resize", fix);
      window.removeEventListener("orientationchange", fix);
      ro?.disconnect();
    };
  }, [map]);
  return null;
}
