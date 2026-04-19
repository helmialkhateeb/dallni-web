import { useState, useEffect } from "react";
import { PRECISE_GEO_OPTIONS } from "../utils/geo.js";

/**
 * يتابع الموقع عبر watchPosition بخيارات دقة عالية (بدون كاش قديم، مهلة طويلة لـ GPS)
 * ويحدّث النقطة عند كل قراءة أدق من المتصفح.
 */
export function usePreciseUserLocation() {
  const [loc, setLoc] = useState(null);

  useEffect(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) return;

    const apply = (pos) => {
      const lat = pos.coords.latitude;
      const lng = pos.coords.longitude;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return;
      const acc = pos.coords.accuracy;
      setLoc({
        lat,
        lng,
        accuracy: Number.isFinite(acc) ? acc : null,
      });
    };

    const onErr = () => setLoc(null);

    if (typeof navigator.geolocation.watchPosition === "function") {
      const id = navigator.geolocation.watchPosition(apply, onErr, PRECISE_GEO_OPTIONS);
      return () => navigator.geolocation.clearWatch(id);
    }

    navigator.geolocation.getCurrentPosition(apply, onErr, PRECISE_GEO_OPTIONS);
  }, []);

  return loc;
}
