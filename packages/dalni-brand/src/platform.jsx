import { createContext, useContext } from "react";

/** `web` = موقع سطح مكتب/متصفح غني · `app` = تجربة جوال / PWA سريعة */
const PlatformContext = createContext("app");

export function PlatformProvider({ value = "app", children }) {
  return <PlatformContext.Provider value={value === "web" ? "web" : "app"}>{children}</PlatformContext.Provider>;
}

export function usePlatform() {
  return useContext(PlatformContext);
}
