import { createContext, useContext, useMemo, useState, useEffect } from "react";

const SettingsContext = createContext(null);

const LANG_KEY = "dalni_lang";
const THEME_KEY = "dalni_theme";

export function SettingsProvider({ children }) {
  const [lang, setLangState] = useState(() => localStorage.getItem(LANG_KEY) || "ar");
  const [theme, setThemeState] = useState(() => localStorage.getItem(THEME_KEY) || "dark");

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
  }, [lang]);

  const setLang = (l) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
  };

  const setTheme = (t) => {
    setThemeState(t);
    localStorage.setItem(THEME_KEY, t);
  };

  const value = useMemo(() => ({ lang, setLang, theme, setTheme }), [lang, theme]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings outside provider");
  return ctx;
}
