/** بطاقة اقتراح الصفحة الرئيسية — محتوى حسب الوقت + إخفاء من المستخدم (للفترة الحالية من اليوم). */

const KEY_DISMISS = "dalni.homeTimeSuggestion.dismissed";

function ymd(d = new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function homeTimeSuggestionDismissKey(slotId, d = new Date()) {
  return `${slotId}:${ymd(d)}`;
}

export function isHomeTimeSuggestionDismissed(slotId, d = new Date()) {
  try {
    return localStorage.getItem(KEY_DISMISS) === homeTimeSuggestionDismissKey(slotId, d);
  } catch {
    return false;
  }
}

export function dismissHomeTimeSuggestion(slotId, d = new Date()) {
  try {
    localStorage.setItem(KEY_DISMISS, homeTimeSuggestionDismissKey(slotId, d));
  } catch {
    /* ignore */
  }
}

/**
 * @param {{ hour?: number, lastCategory?: string, hasLocation?: boolean, now?: Date }} ctx
 */
export function getHomeTimeSuggestion(ctx = {}) {
  const now = ctx.now instanceof Date ? ctx.now : new Date();
  const h = typeof ctx.hour === "number" ? ctx.hour : now.getHours();
  const lastCategory = ctx.lastCategory || "";
  const hasLocation = Boolean(ctx.hasLocation);

  if (h >= 22 || h < 6) {
    return {
      slotId: "night",
      titleAr: "وقت سهر — بدك مكان يفتح متأخر 🌙",
      titleEn: "Night out — want a place open late? 🌙",
      subtitleAr: "جرّب دلّني… أو اترك شي على المزاج.",
      subtitleEn: "Try Dalni… or leave it to the vibe.",
      primary: {
        labelAr: "تصفح واكتب «سهر»",
        labelEn: "Browse with “late night”",
        to: "/browse",
        searchQuery: { ar: "سهر", en: "late night" },
      },
      secondary: {
        labelAr: "شي مختلف اليوم 🎲",
        labelEn: "Something different today 🎲",
        to: "/browse?adventure=1",
        purple: true,
      },
    };
  }

  if (h >= 6 && h < 12) {
    if (lastCategory === "restaurant") {
      return {
        slotId: "morning-cafe",
        titleAr: "صبح الخير — بدك قعدة كافيه؟ ☕",
        titleEn: "Good morning — fancy a café? ☕",
        subtitleAr: "بعد مطعم أمس، نغيّر الجو.",
        subtitleEn: "After restaurants yesterday — switch the vibe.",
        primary: { labelAr: "كافيهات", labelEn: "Cafés", to: "/cat/cafe" },
        secondary: {
          labelAr: "شي مختلف اليوم 🎲",
          labelEn: "Something different today 🎲",
          to: "/browse?adventure=1",
          purple: true,
        },
      };
    }
    return {
      slotId: "morning",
      titleAr: "صباح الخير — بدك قعدة صبح رايقة؟ ☕",
      titleEn: "Good morning — a relaxed morning spot? ☕",
      subtitleAr: "كافيهات ومقاهي قريبة منك.",
      subtitleEn: "Cafés and morning spots near you.",
      primary: { labelAr: "كافيهات", labelEn: "Cafés", to: "/cat/cafe" },
      secondary: {
        labelAr: "شي مختلف اليوم 🎲",
        labelEn: "Something different today 🎲",
        to: "/browse?adventure=1",
        purple: true,
      },
    };
  }

  if (h >= 12 && h < 17) {
    return {
      slotId: "afternoon",
      titleAr: "الجو حلو — بدك مكان برّة أو غداء؟ 🌤️",
      titleEn: "Nice afternoon — outdoors or lunch? 🌤️",
      subtitleAr: "طبيعة، سياحة، أو مطعم حسب مزاجك.",
      subtitleEn: "Nature, sights, or dining — your call.",
      primary: { labelAr: "طبيعة وسياحة", labelEn: "Nature & sights", to: "/cat/nature" },
      secondary: { labelAr: "مطاعم", labelEn: "Restaurants", to: "/cat/restaurant" },
    };
  }

  if (lastCategory === "cafe" && h >= 17 && h <= 21) {
    return {
      slotId: "evening-restaurant",
      titleAr: "آخر مرة كافيه… نجرب مطعم الليلة؟ 🍽️",
      titleEn: "You browsed cafés — try dinner tonight? 🍽️",
      subtitleAr: "طلعة مساء مختلفة.",
      subtitleEn: "A different evening plan.",
      primary: { labelAr: "مطاعم", labelEn: "Restaurants", to: "/cat/restaurant" },
      secondary: {
        labelAr: "شي مختلف اليوم 🎲",
        labelEn: "Something different today 🎲",
        to: "/browse?adventure=1",
        purple: true,
      },
    };
  }

  if (hasLocation) {
    return {
      slotId: "evening-nearby",
      titleAr: "مساء الخير — نطالع أقرب الأماكن؟ 📍",
      titleEn: "Good evening — see what’s closest? 📍",
      subtitleAr: "موقعك شغّال — اكتشف حولك.",
      subtitleEn: "Location on — explore nearby.",
      primary: { labelAr: "قريب مني", labelEn: "Near me", to: "/browse" },
      secondary: {
        labelAr: "مع الأصدقاء 🔥",
        labelEn: "With friends 🔥",
        to: "/browse",
        searchQuery: { ar: "قعدة مع الأصدقاء", en: "hangout with friends" },
      },
    };
  }

  return {
    slotId: "evening",
    titleAr: "مساء الخير — وين نفسك تطلع؟ 🌆",
    titleEn: "Good evening — where to tonight? 🌆",
    subtitleAr: "مطاعم، ترفيه، أو شي على المزاج.",
    subtitleEn: "Dining, fun, or surprise yourself.",
    primary: { labelAr: "مطاعم", labelEn: "Restaurants", to: "/cat/restaurant" },
    secondary: {
      labelAr: "شي مختلف اليوم 🎲",
      labelEn: "Something different today 🎲",
      to: "/browse?adventure=1",
      purple: true,
    },
  };
}
