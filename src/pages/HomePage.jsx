import { HomeLanding } from "../components/HomeLanding.jsx";
import { useSettings } from "../context/SettingsContext.jsx";
import { usePageMeta } from "../seo/usePageMeta.js";

/** الصفحة الرئيسية: تصميم فقط (فئات + اختيارات الأسبوع) — بدون قائمة الأماكن تحتها */
export function HomePage() {
  const { lang } = useSettings();
  const ar = lang === "ar";
  usePageMeta({
    title: ar ? "دلّني — دليل أماكن في الأردن" : "Dallni — Discover places in Jordan",
    description: ar
      ? "دلّني — دليل أماكن في الأردن: مطاعم، مقاهي، أنشطة وخريطة. اكتشف ما حولك."
      : "Dallni — places in Jordan: restaurants, cafés, activities & map. Discover what’s near you.",
    canonicalPath: "/",
  });
  return <HomeLanding />;
}
