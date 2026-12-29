/**
 * hooks/useMediaQuery.js
 * ----------------------
 * CSS medya sorgusunun JS karşılığı; eşleşme değişince yeniden render eder.
 */

import { useCallback, useSyncExternalStore } from "react";

/** Tailwind "lg": altında alt sekmeli mobil yerleşim kullanılır. */
export const DESKTOP = "(min-width: 1024px)";

export default function useMediaQuery(query) {
  const subscribe = useCallback(
    (onChange) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query]
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
