/** تلميحات خفيفة لآخر تصفّح (بدون حساب خادم) — للاقتراحات الاستباقية. */

const K_LAST_CAT = "dalni:lastBrowseCategory";

export function rememberBrowseCategory(slug) {
  if (!slug) return;
  try {
    sessionStorage.setItem(K_LAST_CAT, slug);
  } catch {
    /* */
  }
}

export function loadLastBrowseCategory() {
  try {
    return sessionStorage.getItem(K_LAST_CAT) || "";
  } catch {
    return "";
  }
}
