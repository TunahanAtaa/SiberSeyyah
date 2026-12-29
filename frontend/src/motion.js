/**
 * motion.js
 * ---------
 * Hareketin tek kaynağı. Her yerde bu süre/easing/spring token'ları kullanılır,
 * böylece konsol tutarlı ve abartısız hareket eder.
 *
 * Süreler saniye (framer-motion). CSS karşılıkları index.css + tailwind.config.js
 * içinde (--dur-micro / duration-micro, --dur-base / duration-base).
 *
 * prefers-reduced-motion: main.jsx MotionGlobalConfig.skipAnimations ile tüm
 * framer hareketini, index.css ise tüm CSS hareketini kapatır. Buradaki
 * değerlerin ayrıca bir koşulu yoktur.
 */

// Mikro: hover/press/odak. Base: panel/sekme geçişleri.
export const DUR = { micro: 0.13, base: 0.22 };

export const EASE = {
  standard: [0.4, 0, 0.2, 1], // genel geçiş
  out: [0.16, 1, 0.3, 1], // giren öğe (yumuşak yavaşlama)
};

// Canlı öğeler (bulgu düşmesi, sayaç) için hafif, oturaklı spring.
export const SPRING = { type: "spring", stiffness: 420, damping: 34, mass: 0.7 };

/** Listeye düşen bulgu: ince fade + hafif scale; yeniden dizilme layout ile. */
export const rowMotion = {
  layout: true,
  initial: { opacity: 0, scale: 0.96 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.96, transition: { duration: DUR.micro, ease: EASE.standard } },
  transition: { duration: DUR.base, ease: EASE.out },
};

/** Sekme/panel içeriği değişince hızlı cross-fade. */
export const crossFade = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: DUR.micro, ease: EASE.standard },
};
