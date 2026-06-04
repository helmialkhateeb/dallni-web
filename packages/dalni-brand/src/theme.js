import { tokens } from "./tokens.js";

const { color: c } = tokens;

/** خط الواجهة حسب اللغة — Cairo + Tajawal للعربي، Inter للإنجليزي */
export function fontSans(ar) {
  return ar ? "'Cairo', 'Tajawal', system-ui, sans-serif" : "'Inter', system-ui, sans-serif";
}

export const T = {
  dark: {
    bg: c.darkBg,
    surface: c.cardDark,
    card: c.cardDark,
    border: "rgba(255,255,255,0.07)",
    border2: "rgba(255,255,255,0.11)",
    text: c.textOnDark,
    muted: c.mutedDark,
    mid: c.midDark,
    navBg: "rgba(11,14,23,0.96)",
    filterBg: "rgba(11,14,23,0.95)",
  },
  light: {
    bg: c.lightBg,
    surface: "#ffffff",
    card: "#ffffff",
    border: "rgba(0,0,0,0.07)",
    border2: "rgba(0,0,0,0.12)",
    text: c.textOnLight,
    muted: c.mutedLight,
    mid: c.midLight,
    navBg: "rgba(240,242,248,0.96)",
    filterBg: "rgba(240,242,248,0.95)",
  },
};

export { tokens, BRAND } from "./tokens.js";
