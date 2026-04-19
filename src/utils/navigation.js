/** مسار داخلي آمن بعد تسجيل الدخول (يمنع open redirect) */
export function safeRedirectPath(from, fallback = "/") {
  if (typeof from !== "string" || !from.startsWith("/") || from.startsWith("//")) return fallback;
  return from;
}
