import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import ar from "./locales/ar";
import fr from "./locales/fr";
import en from "./locales/en";

if (!i18n.isInitialized) {
  i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
      resources: {
        ar: { translation: ar },
        fr: { translation: fr },
        en: { translation: en },
      },
      fallbackLng: "ar",
      supportedLngs: ["ar", "fr", "en"],
      detection: {
        order: ["localStorage", "navigator"],
        caches: ["localStorage"],
        lookupLocalStorage: "microlearn_lang",
      },
      interpolation: { escapeValue: false },
    });
}

export default i18n;

export const LANG_DIR: Record<string, "rtl" | "ltr"> = {
  ar: "rtl",
  fr: "ltr",
  en: "ltr",
};

export function applyLangToDocument(lang: string) {
  if (typeof document === "undefined") return;
  const dir = LANG_DIR[lang] ?? "ltr";
  document.documentElement.lang = lang;
  document.documentElement.dir = dir;
}
