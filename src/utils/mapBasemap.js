/**
 * طبقة شوارع عالية التباين (بيانات OpenStreetMap عبر CARTO Voyager).
 * أوضح من بلاط osm.org الافتراضي على الشاشات الصغيرة.
 */
export const MAP_TILE_URL = "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}.png";

export const MAP_TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>';

/** أقصى تكبير معقول للأردن على هذا البلاط */
export const MAP_MAX_ZOOM = 19;
