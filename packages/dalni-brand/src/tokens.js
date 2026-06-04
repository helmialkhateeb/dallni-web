/**
 * Design tokens — مصدر واحد للهوية بين website و application.
 * المنصّة (web | app) تتحكم بالكثافة والتخطيط عبر Layout + CSS، ليس بتغيير هذه القيم.
 */

export const tokens = {
  color: {
    primary: "#00c896",
    primaryDeep: "#00a87e",
    darkBg: "#0b0e17",
    cardDark: "#171e30",
    lightBg: "#f0f2f8",
    textOnDark: "#eef2ff",
    textOnLight: "#0e1117",
    mutedDark: "#7a88a8",
    mutedLight: "#6b7280",
    midDark: "#4a5a78",
    midLight: "#9ca3af",
  },
  radius: {
    card: 18,
    cardLg: 20,
    button: 14,
    pill: 100,
  },
  shadow: {
    cardLight: "0 2px 12px rgba(0,0,0,0.06)",
    cardDark: "0 4px 20px rgba(0,0,0,0.2)",
    nav: "0 -4px 24px rgba(0,0,0,0.06)",
    navDark: "0 -8px 32px rgba(0,0,0,0.35)",
  },
  space: {
    section: 24,
    gutter: 16,
    touchMin: 44,
  },
  breakpoint: {
    tablet: 768,
    laptop: 1024,
    desktop: 1280,
  },
};

export const BRAND = {
  nameAr: "دلّني",
  nameEn: "Dalni",
  primary: tokens.color.primary,
  primaryDeep: tokens.color.primaryDeep,
};
