/** يحافظ على فلاتر دليل الأماكن عند التنقل بين «الكل» و`/cat/...` (إعادة تركيب المكوّن) */

const K = {
  gov: "dalni:directory:gov",
  price: "dalni:directory:price",
  search: "dalni:directory:search",
  sort: "dalni:directory:sort",
  favOnly: "dalni:directory:favOnly",
  features: "dalni:directory:features",
};

function safeGet(key) {
  try {
    if (typeof sessionStorage === "undefined") return "";
    return sessionStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

function safeSet(key, value) {
  try {
    if (typeof sessionStorage === "undefined") return;
    if (value) sessionStorage.setItem(key, value);
    else sessionStorage.removeItem(key);
  } catch {
    /* private mode etc. */
  }
}

export const directorySession = {
  loadGov: () => safeGet(K.gov),
  saveGov: (v) => safeSet(K.gov, v),
  loadPrice: () => safeGet(K.price),
  savePrice: (v) => safeSet(K.price, v),
  loadSearch: () => safeGet(K.search),
  saveSearch: (v) => safeSet(K.search, v),
  loadSort: () => safeGet(K.sort),
  saveSort: (v) => safeSet(K.sort, v),
  loadFavOnly: () => safeGet(K.favOnly) === "1",
  saveFavOnly: (v) => safeSet(K.favOnly, v ? "1" : ""),
  loadFeatures: () => {
    const raw = safeGet(K.features);
    if (!raw) return [];
    try {
      const a = JSON.parse(raw);
      return Array.isArray(a) ? a.filter((x) => typeof x === "string") : [];
    } catch {
      return [];
    }
  },
  saveFeatures: (ids) => {
    try {
      if (typeof sessionStorage === "undefined") return;
      if (ids?.length) sessionStorage.setItem(K.features, JSON.stringify(ids));
      else sessionStorage.removeItem(K.features);
    } catch {
      /* */
    }
  },
};
