/**
 * تجميع أماكن EXTRA (عمّان حسب التصنيف + باقي المملكة).
 * يطابق ترتيب الدمج في `places.js`.
 */
import { AMMAN_RESTAURANT_RAW } from "./ammanRestaurant.js";
import { AMMAN_CAFE_RAW } from "./ammanCafe.js";
import { AMMAN_SHOPPING_RAW } from "./ammanShopping.js";
import { AMMAN_ENTERTAINMENT_RAW } from "./ammanEntertainment.js";
import { AMMAN_TOURISM_RAW } from "./ammanTourism.js";
import { AMMAN_NATURE_RAW } from "./ammanNature.js";
import { EXTRA_JORDAN_RAW } from "./extraJordan.js";

export const EXTRA_RAW = [
  ...AMMAN_RESTAURANT_RAW,
  ...AMMAN_CAFE_RAW,
  ...AMMAN_SHOPPING_RAW,
  ...AMMAN_ENTERTAINMENT_RAW,
  ...AMMAN_TOURISM_RAW,
  ...AMMAN_NATURE_RAW,
  ...EXTRA_JORDAN_RAW,
];
