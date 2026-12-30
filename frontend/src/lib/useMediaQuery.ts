import { useCallback, useSyncExternalStore } from "react";

export const DESKTOP = "(min-width: 1024px)"; // tailwind lg ile aynı
export const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";

export default function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (onChange: () => void) => {
      const media = window.matchMedia(query);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    [query],
  );
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches);
}
