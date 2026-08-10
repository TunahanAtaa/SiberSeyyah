/**
 * hooks/useTheme.js
 * -----------------
 * Dark/Light tema yönetimi hook'u.
 * document.documentElement üzerinde 'light-theme' class toggle eder.
 */

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "siberseyyah-theme";

export default function useTheme() {
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem(STORAGE_KEY) || "dark";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("light-theme");
    } else {
      root.classList.remove("light-theme");
    }
    localStorage.setItem(STORAGE_KEY, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  }, []);

  return { theme, toggleTheme };
}
