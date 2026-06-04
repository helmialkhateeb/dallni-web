import { shouldDeferBackgroundWork } from "./networkHints.js";

/** مفاتيح localStorage — تذكير عرض السينما كل اثنين (واجهة + إشعار متصفح إن وُجد). */
const KEY_DISMISS = "dalni.mondayCinema.dismissedYmd";
const KEY_NOTIFIED = "dalni.mondayCinema.browserNotifiedYmd";

function ymd(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** يوم الاثنين بالتوقيت المحلي للجهاز (0 = أحد … 1 = اثنين). */
export function isLocalMonday(d = new Date()) {
  return d.getDay() === 1;
}

export function shouldShowMondayCinemaBanner() {
  if (!isLocalMonday()) return false;
  try {
    return localStorage.getItem(KEY_DISMISS) !== ymd();
  } catch {
    return isLocalMonday();
  }
}

export function dismissMondayCinemaBanner() {
  try {
    localStorage.setItem(KEY_DISMISS, ymd());
  } catch {
    /* ignore */
  }
}

function notificationIconUrl() {
  try {
    const base = import.meta.env.BASE_URL || "/";
    const path = `${base.replace(/\/?$/, "/")}dalni-logo.svg`;
    return new URL(path, window.location.origin).href;
  } catch {
    return undefined;
  }
}

/**
 * إشعار نظام (Chrome/Safari…) مرة واحدة لكل يوم اثنين إذا كان الإذن granted.
 * لا يستبدل خادم Push — لا يعمل والتبويب مغلق بالكامل.
 */
export function tryMondayCinemaBrowserNotification(ar) {
  if (!isLocalMonday()) return;
  if (typeof window === "undefined" || typeof Notification === "undefined") return;
  const todayYmd = ymd();
  try {
    if (localStorage.getItem(KEY_NOTIFIED) === todayYmd) return;
  } catch {
    return;
  }
  if (Notification.permission !== "granted") return;

  const title = ar ? "دلّني — عرض الاثنين" : "Dalni — Monday offer";
  const body = ar
    ? "خصم ٥٠٪ في السينما اليوم — تصفّح صالات الترفيه من دلّني."
    : "50% off at the cinema today — browse entertainment spots on Dalni.";

  try {
    new Notification(title, {
      body,
      icon: notificationIconUrl(),
      tag: "dalni-monday-cinema",
      renotify: false,
    });
  } catch {
    /* بعض المتصفحات ترفض بدون أيقونة صالحة */
  }
  try {
    localStorage.setItem(KEY_NOTIFIED, todayYmd);
  } catch {
    /* ignore */
  }
}

export async function requestNotificationPermission() {
  if (typeof Notification === "undefined") return "denied";
  return Notification.requestPermission();
}

/**
 * يطلق إشعار الاثنين بعد أن يهدأ التحميل — على شبكة بطيئة أو «توفير البيانات» يتأخر حتى لا يضر بالأداء.
 * @returns {() => void} إلغاء الجدولة عند unmount
 */
export function scheduleMondayBrowserNotification(ar) {
  if (!isLocalMonday()) return () => {};

  const run = () => tryMondayCinemaBrowserNotification(ar);

  if (shouldDeferBackgroundWork()) {
    const id = window.setTimeout(run, 6000);
    return () => clearTimeout(id);
  }

  if (typeof requestIdleCallback !== "undefined") {
    const id = requestIdleCallback(run, { timeout: 5000 });
    return () => cancelIdleCallback(id);
  }

  const id = window.setTimeout(run, 1200);
  return () => clearTimeout(id);
}
