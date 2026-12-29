/**
 * hooks/useLanguage.js
 * --------------------
 * Dil (TR/EN) yönetimi hook'u.
 * getT ve formatT yardımcılarını bağlamla birlikte sunar.
 */

import { useState, useCallback, useEffect, useMemo } from "react";
import { getT as rawGetT, formatT as rawFormatT } from "../i18n/translations";

const STORAGE_KEY = "siberseyyah-lang";

export default function useLanguage() {
  const [lang, setLang] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || "tr";
  });

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => {
      const next = prev === "tr" ? "en" : "tr";
      localStorage.setItem(STORAGE_KEY, next);
      return next;
    });
  }, []);

  const t = useCallback(
    (key) => rawGetT(lang, key),
    [lang]
  );

  const format = useCallback(
    (key, data) => rawFormatT(lang, key, data),
    [lang]
  );

  return useMemo(
    () => ({ lang, toggleLanguage, t, format }),
    [lang, toggleLanguage, t, format]
  );
}
