import { useLayoutEffect } from "react";
import { setPageMeta } from "./setPageMeta.js";

/**
 * @param {{ title: string; description: string; canonicalPath?: string; imageUrl?: string; noIndex?: boolean }} options
 */
export function usePageMeta({ title, description, canonicalPath, imageUrl, noIndex }) {
  useLayoutEffect(() => {
    setPageMeta({ title, description, canonicalPath, imageUrl, noIndex });
  }, [title, description, canonicalPath, imageUrl, noIndex]);
}
