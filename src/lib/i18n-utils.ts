import type { Subject } from "@/data/lessons";

/**
 * Determines which language field is mandatory based on the selected subject.
 */
export function getRequiredLang(subject: Subject): "ar" | "fr" | "en" {
  if (subject === "french") return "fr";
  if (subject === "english") return "en";
  return "ar";
}

/**
 * Returns the best available translation string based on the user's preferred language.
 */
export function getLocalizedText(
  textObj: { ar: string; fr: string; en: string },
  userLang: string
): string {
  if (userLang === "fr" && textObj.fr.trim()) return textObj.fr;
  if (userLang === "en" && textObj.en.trim()) return textObj.en;
  // Default fallback chain
  return textObj.ar.trim() || textObj.fr.trim() || textObj.en.trim() || "";
}
