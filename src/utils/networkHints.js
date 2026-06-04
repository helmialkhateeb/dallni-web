/**
 * تلميحات من الجهاز/المتصفح لتخفيف الواجهة والعمل الثقيل على إنترنت بطيء أو «توفير البيانات».
 */

export function shouldReduceVisualEffects() {
  try {
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return true;
    }
    const c = typeof navigator !== "undefined" ? navigator.connection : undefined;
    if (c?.saveData) return true;
    if (c?.effectiveType === "2g" || c?.effectiveType === "slow-2g") return true;
  } catch {
    /* ignore */
  }
  return false;
}

/** تأجيل إشعارات/عمل ثانوي حتى لا يتنافس مع التحميل الأول */
export function shouldDeferBackgroundWork() {
  try {
    const c = typeof navigator !== "undefined" ? navigator.connection : undefined;
    if (c?.saveData) return true;
    if (c?.effectiveType === "2g" || c?.effectiveType === "slow-2g") return true;
  } catch {
    /* ignore */
  }
  return false;
}
