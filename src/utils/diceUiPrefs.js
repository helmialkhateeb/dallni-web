const K_STYLE = "dalni:dice:style";
const K_CUSTOM = "dalni:dice:custom:dataUrl";

/** @typedef {'neon'|'glass'|'minimal'|'emoji'|'dark'|'funny'|'custom'} DiceUiStyle */

const VALID = new Set(["neon", "glass", "minimal", "emoji", "dark", "funny", "custom"]);

/** @returns {DiceUiStyle} */
export function loadDiceStyle() {
  try {
    const v = localStorage.getItem(K_STYLE);
    if (v && VALID.has(v)) return /** @type {DiceUiStyle} */ (v);
  } catch {
    /* */
  }
  return "neon";
}

/** @param {DiceUiStyle} style */
export function saveDiceStyle(style) {
  try {
    localStorage.setItem(K_STYLE, style);
  } catch {
    /* */
  }
}

export function loadDiceCustomDataUrl() {
  try {
    return localStorage.getItem(K_CUSTOM) || null;
  } catch {
    return null;
  }
}

/** @param {string|null} dataUrl */
export function saveDiceCustomDataUrl(dataUrl) {
  try {
    if (!dataUrl) localStorage.removeItem(K_CUSTOM);
    else localStorage.setItem(K_CUSTOM, dataUrl);
  } catch {
    /* */
  }
}

export function resetDiceUi() {
  saveDiceStyle("neon");
  saveDiceCustomDataUrl(null);
}
