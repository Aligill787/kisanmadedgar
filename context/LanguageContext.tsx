import { createContext, useCallback, useContext, useMemo, type ReactNode } from "react";
import { translations, type LanguageCode, type TranslationKey } from "../constants/translation";
import { useSettings } from "./SettingsContext";

type TranslationVars = Record<string, string | number | undefined>;

type LanguageContextValue = {
  language: LanguageCode;
  t: (key: TranslationKey, vars?: TranslationVars) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

function interpolate(template: string, vars?: TranslationVars): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, name: string) => {
    const v = vars[name];
    return v != null ? String(v) : "";
  });
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { language } = useSettings();
  const lang: LanguageCode = language === "ur" ? "ur" : "en";

  const t = useCallback(
    (key: TranslationKey, vars?: TranslationVars) => {
      const table = translations[lang];
      const fallback = translations.en;
      const raw = table[key] ?? fallback[key];
      const template = typeof raw === "string" ? raw : String(key);
      return interpolate(template, vars);
    },
    [lang]
  );

  const value = useMemo(() => ({ language: lang, t }), [lang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useTranslation() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error("useTranslation must be used within LanguageProvider");
  }
  return ctx;
}
