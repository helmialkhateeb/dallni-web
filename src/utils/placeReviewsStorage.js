const STORAGE_KEY = "dalni:placeReviews:v1";
const MAX_PER_PLACE = 40;
const MAX_TEXT = 500;

function safeParse(raw) {
  try {
    const o = JSON.parse(raw);
    return o && typeof o === "object" ? o : {};
  } catch {
    return {};
  }
}

export function loadAllReviews() {
  if (typeof localStorage === "undefined") return {};
  try {
    return safeParse(localStorage.getItem(STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveAll(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    /* quota */
  }
}

/**
 * @returns {{ id: string, text: string, recommend: boolean, createdAt: string }[]}
 */
export function getReviewsForPlace(placeId) {
  const all = loadAllReviews();
  const key = String(placeId);
  const list = all[key];
  return Array.isArray(list) ? list : [];
}

export function addPlaceReview(placeId, { text, recommend }) {
  const t = String(text || "").trim().slice(0, MAX_TEXT);
  if (t.length < 2) return { ok: false, error: "short" };

  const all = loadAllReviews();
  const key = String(placeId);
  const list = Array.isArray(all[key]) ? [...all[key]] : [];
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  list.unshift({
    id,
    text: t,
    recommend: Boolean(recommend),
    createdAt: new Date().toISOString(),
  });
  all[key] = list.slice(0, MAX_PER_PLACE);
  saveAll(all);
  return { ok: true, review: all[key][0] };
}
