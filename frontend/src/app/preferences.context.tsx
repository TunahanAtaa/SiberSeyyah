/** Tema ve dil tercihi; tarayıcıda saklanır. */

import { createContext, use, useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { translate, type Lang, type Translate } from "../i18n/index.ts";

const THEME_KEY = "siberseyyah-theme";
const LANG_KEY = "siberseyyah-lang";

export type Theme = "dark" | "light";

interface Preferences {
  theme: Theme;
  toggleTheme: () => void;
  lang: Lang;
  toggleLang: () => void;
  t: Translate;
}

const PreferencesContext = createContext<Preferences | null>(null);

function readTheme(): Theme {
  const saved = localStorage.getItem(THEME_KEY);
  if (saved === "light" || saved === "dark") return saved;
  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState(readTheme);
  const [lang, setLang] = useState<Lang>(() => (localStorage.getItem(LANG_KEY) === "en" ? "en" : "tr"));

  useEffect(() => {
    document.documentElement.classList.toggle("light-theme", theme === "light");
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const toggleTheme = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    localStorage.setItem(THEME_KEY, next);
    // Sınıf hemen uygulanır ki geçiş görüntüsü yeni temayı yakalasın
    const apply = () => {
      document.documentElement.classList.toggle("light-theme", next === "light");
      flushSync(() => setTheme(next));
    };
    if (document.startViewTransition) document.startViewTransition(apply);
    else apply();
  }, [theme]);

  const toggleLang = useCallback(() => {
    const next: Lang = lang === "tr" ? "en" : "tr";
    localStorage.setItem(LANG_KEY, next);
    setLang(next);
  }, [lang]);

  const t = useCallback<Translate>((key, data) => translate(lang, key, data), [lang]);

  const value = useMemo(() => ({ theme, toggleTheme, lang, toggleLang, t }), [theme, toggleTheme, lang, toggleLang, t]);
  return <PreferencesContext value={value}>{children}</PreferencesContext>;
}

export function usePreferences(): Preferences {
  const value = use(PreferencesContext);
  if (!value) throw new Error("usePreferences, PreferencesProvider içinde kullanılmalı");
  return value;
}
