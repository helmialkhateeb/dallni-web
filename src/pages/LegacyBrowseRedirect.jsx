import { Navigate, useParams } from "react-router-dom";

/** توافق مع الروابط القديمة /page/2 → /browse/page/2 */
export function LegacyBrowseRedirect() {
  const { page } = useParams();
  const p = page ? Math.max(1, parseInt(page, 10) || 1) : 1;
  if (p <= 1) return <Navigate to="/browse" replace />;
  return <Navigate to={`/browse/page/${p}`} replace />;
}
