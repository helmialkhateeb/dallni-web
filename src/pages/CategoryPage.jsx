import { Navigate, useParams } from "react-router-dom";
import { categoryBySlug } from "../data/categories.js";
import { PlaceDirectory } from "./PlaceDirectory.jsx";

export function CategoryPage() {
  const { slug, page } = useParams();
  if (!slug || slug === "all") return <Navigate to="/" replace />;
  const meta = categoryBySlug(slug);
  if (!meta || !meta.value) return <Navigate to="/" replace />;
  const pageNum = page ? Math.max(1, parseInt(page, 10) || 1) : 1;
  return <PlaceDirectory categorySlug={slug} page={pageNum} />;
}
