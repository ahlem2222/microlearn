import { useEffect, useState } from "react";
import i18n, { applyLangToDocument } from "@/i18n";

/**
 * Gates rendering until the client has mounted AND i18n has resolved its
 * language from localStorage. This avoids SSR hydration mismatches where the
 * server renders the fallback language but the client renders the user's
 * stored preference.
 */
export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const finish = () => {
      applyLangToDocument(i18n.language);
      setMounted(true);
    };
    if (i18n.isInitialized) {
      finish();
    } else {
      i18n.on("initialized", finish);
    }
    const onChange = (lng: string) => applyLangToDocument(lng);
    i18n.on("languageChanged", onChange);
    return () => {
      i18n.off("languageChanged", onChange);
      i18n.off("initialized", finish);
    };
  }, []);

  if (!mounted) return null;
  return <>{children}</>;
}
