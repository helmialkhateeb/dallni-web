import { catInfo } from "./format.js";

function firstSentence(text) {
  if (!text || typeof text !== "string") return "";
  const t = text.trim();
  const cut = t.split(/[.!?؟。]/)[0];
  return (cut || t).trim().slice(0, 220);
}

/**
 * أقسام «نصيحة صاحب» — من الوصف والفئة عندما لا توجد حقول يدوية.
 * @param {object} place
 * @returns {{ key: string, titleAr: string, titleEn: string, bodyAr: string, bodyEn: string }[]}
 */
export function buildFriendAdviceBlocks(place, lang) {
  const ar = lang === "ar";
  const ci = catInfo(place.category);
  const custom = Array.isArray(place.adviceBlocks) ? place.adviceBlocks : null;
  if (custom?.length) {
    return custom.map((b, i) => {
      const titleAr = b.titleAr || "";
      const titleEn = b.titleEn || "";
      const bodyAr = b.bodyAr || "";
      const bodyEn = b.bodyEn || "";
      return {
        key: `c-${i}`,
        titleAr,
        titleEn,
        bodyAr,
        bodyEn,
        title: ar ? titleAr : titleEn,
        body: ar ? bodyAr : bodyEn,
      };
    });
  }

  const descAr = place.descriptionAr || "";
  const descEn = place.description || "";
  const sumAr = firstSentence(descAr) || "تجربة تستحق التجربة ضمن اختيارات دلّني.";
  const sumEn = firstSentence(descEn) || "Worth trying — a Dalni pick in this category.";

  const goodForAr = (() => {
    switch (place.category) {
      case "cafe":
        return "قعدات، قهوة، أحياناً شغل أو دراسة حسب الزحمة والفرع.";
      case "restaurant":
        return "عزايم، عائلات، أو عشاء خارجي — حسب المطبخ والسعر.";
      case "nature":
        return "تنزه، تصوير، واسترخاء — جهّز ماء وتوقّع زحمة أوقات العطل.";
      case "tourism":
        return "زيارة مريحة لمحبي التاريخ والتصوير؛ رتّب وقتاً كافياً للتجوّل.";
      case "shopping":
        return "تسوق وتجربة مطاعم داخل المجمع — مناسب لجلسات طويلة.";
      case "entertainment":
        return "تسلية وخروج جماعي؛ تحقق من أوقات الذروة.";
      default:
        return "مناسب لاكتشاف المنطقة ضمن اختياراتنا.";
    }
  })();

  const goodForEn = (() => {
    switch (place.category) {
      case "cafe":
        return "Hangouts, coffee, sometimes work/study — depends on crowd and branch.";
      case "restaurant":
        return "Gatherings, families, or dinner out — depends on cuisine and price.";
      case "nature":
        return "Walks, photos, chill time — bring water; weekends can be busy.";
      case "tourism":
        return "History and photo lovers; allow enough time to explore.";
      case "shopping":
        return "Shopping mall days — food courts and long strolls.";
      case "entertainment":
        return "Fun group outings — peak hours may mean queues.";
      default:
        return "A solid pick to explore the area.";
    }
  })();

  const honestAr = (() => {
    if (place.priceRange === "expensive")
      return "توقع سعر أعلى من المعدل؛ الأفضل تحجز أو تتأكد من أوقات الذروة.";
    if (place.priceRange === "cheap")
      return "سعر لطيف غالباً؛ الجودة تختلف حسب الفرع والوقت.";
    return "تجربة متوازنة للسعر؛ الأوقات الذروة قد تؤثر على الخدمة والجلوس.";
  })();

  const honestEn = (() => {
    if (place.priceRange === "expensive")
      return "Expect above-average pricing; consider booking or off-peak visits.";
    if (place.priceRange === "cheap")
      return "Usually easy on the wallet; quality can vary by branch and time.";
    return "Balanced value; peak hours may affect seating and service.";
  })();

  const catAr = ci.labelAr || "المكان";
  const catEn = ci.labelEn || "Place";

  return [
    {
      key: "goodfor",
      titleAr: "لمين مناسب؟",
      titleEn: "Good for",
      bodyAr: goodForAr,
      bodyEn: goodForEn,
    },
    {
      key: "vibe",
      titleAr: "شو اللي يميّزه؟",
      titleEn: "What stands out",
      bodyAr: sumAr,
      bodyEn: sumEn,
    },
    {
      key: "honest",
      titleAr: "ملاحظة صادقة",
      titleEn: "Honest note",
      bodyAr: `${honestAr} (${catAr})`,
      bodyEn: `${honestEn} (${catEn})`,
    },
  ].map((b) => ({
    ...b,
    title: ar ? b.titleAr : b.titleEn,
    body: ar ? b.bodyAr : b.bodyEn,
  }));
}
