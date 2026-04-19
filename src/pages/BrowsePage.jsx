import { useParams } from "react-router-dom";
import { PlaceDirectory } from "./PlaceDirectory.jsx";

/** قائمة الأماكن الكاملة (فلاتر + شبكة) — منفصلة عن الصفحة الرئيسية التعريفية */
export function BrowsePage() {
  const { page } = useParams();
  const pageNum = page ? Math.max(1, parseInt(page, 10) || 1) : 1;
  return <PlaceDirectory categorySlug="all" page={pageNum} embedded listBasePath="/browse" />;
}
