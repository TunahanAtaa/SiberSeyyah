/**
 * hooks/usePrefersReducedMotion.js
 * --------------------------------
 * JS tarafında hareket kararı gereken yerler için (örn. sayaç say-animasyonu).
 * CSS ve framer-motion hareketi zaten global olarak ayrıca kapatılır.
 */

import useMediaQuery from "./useMediaQuery";

export default function usePrefersReducedMotion() {
  return useMediaQuery("(prefers-reduced-motion: reduce)");
}
