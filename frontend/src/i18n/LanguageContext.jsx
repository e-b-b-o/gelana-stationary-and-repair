import { createContext, useContext, useState, useEffect } from "react";
import { locales } from "./index";

const LanguageContext = createContext();

export function LanguageProvider({ children }) {
  const [locale, setLocale] = useState(() => {
    return localStorage.getItem("gelana_locale") || "en";
  });

  useEffect(() => {
    localStorage.setItem("gelana_locale", locale);
    document.documentElement.lang = locale;
  }, [locale]);

  const t = (keyString) => {
    if (!keyString) return "";
    
    const keys = keyString.split(".");
    let value = locales[locale];
    
    for (const key of keys) {
      if (value === undefined) break;
      value = value[key];
    }
    
    if (value === undefined) {
      // Fallback to English
      let fallback = locales["en"];
      for (const key of keys) {
        if (fallback === undefined) break;
        fallback = fallback[key];
      }
      return fallback || keyString; // return original key if not found in en
    }
    
    return value;
  };

  return (
    <LanguageContext.Provider value={{ locale, setLocale, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
