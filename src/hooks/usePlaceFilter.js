import { useMemo } from "react";
import { PLACES } from "../data/places.js";
import { placeMatchesSearch, normalizeSearchQuery } from "../utils/matchSearch.js";

export function usePlaceFilter({
  categoryValue = "",
  priceFilter = "",
  govFilter = "",
  search = "",
  featureIds = [],
}) {
  return useMemo(() => {
    /** لا تُعرض أماكن قبل اختيار محافظة — يقلل الضجيج ويركّز النتائج */
    if (!govFilter) return [];

    let list = PLACES;
    if (categoryValue) list = list.filter((p) => p.category === categoryValue);
    if (priceFilter) list = list.filter((p) => p.priceRange === priceFilter);
    list = list.filter((p) => p.governorate === govFilter);
    if (featureIds?.length) {
      list = list.filter((p) => {
        const pf = new Set(p.features || []);
        return featureIds.every((id) => pf.has(id));
      });
    }
    const q = normalizeSearchQuery(search);
    if (q) {
      list = list.filter((p) => placeMatchesSearch(p, q));
    }
    return list;
  }, [categoryValue, priceFilter, govFilter, search, featureIds]);
}
