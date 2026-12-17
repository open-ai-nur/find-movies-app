import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { en } from "../locales/en";
import { ru } from "../locales/ru";

export type Language = "en" | "ru";
const messages = { en, ru };
const LanguageContext = createContext<{
  language: Language;
  locale: "en-US" | "ru-RU";
  setLanguage: (language: Language) => void;
  t: typeof en;
} | null>(null);

export function useLanguage() {
  const value = useContext(LanguageContext);
  if (!value) throw new Error("Missing LanguageProvider");
  return value;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    try { return localStorage.getItem("language") === "ru" ? "ru" : "en"; }
    catch { return "en"; }
  });

  useEffect(() => {
    document.documentElement.lang = language;
    document.title = messages[language].brand;
    try { localStorage.setItem("language", language); }
    catch { return; }
  }, [language]);

  return (
    <LanguageContext.Provider value={{ language, locale: language === "ru" ? "ru-RU" : "en-US", setLanguage, t: messages[language] }}>
      {children}
    </LanguageContext.Provider>
  );
}
