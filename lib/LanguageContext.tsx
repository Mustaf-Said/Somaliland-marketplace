"use client";

import { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import so from "@/locales/so";
import en from "@/locales/en";
import type { Translations } from "@/locales/so";

export type Lang = "so" | "en";

const translations: Record<Lang, Translations> = { so, en };

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: Translations;
};

const LanguageContext = createContext<LanguageContextValue>({
  lang: "so",
  setLang: () => {},
  t: so,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("so");

  // Restore saved language preference on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("lang") as Lang | null;
      if (saved === "en" || saved === "so") {
        setLangState(saved);
      }
    } catch {
      // localStorage not available (SSR safety)
    }
  }, []);

  const setLang = (next: Lang) => {
    setLangState(next);
    try {
      localStorage.setItem("lang", next);
    } catch {
      // ignore
    }
  };

  return (
    <LanguageContext.Provider value={{ lang, setLang, t: translations[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}
