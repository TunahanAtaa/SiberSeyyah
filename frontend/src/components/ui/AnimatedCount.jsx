/**
 * components/ui/AnimatedCount.jsx
 * -------------------------------
 * Değişince sayıyı animasyonla sayar; artınca hafif "pop" yapar.
 * Metni doğrudan DOM'a yazar (effect'te setState yok). prefers-reduced-motion'da
 * animasyon çalışmaz, doğrudan değer görünür.
 */

import { useEffect, useRef, useState } from "react";
import { animate } from "framer-motion";
import usePrefersReducedMotion from "../../hooks/usePrefersReducedMotion";
import { DUR, EASE } from "../../motion";
import cx from "../../utils/cx";

export default function AnimatedCount({ value, className }) {
  const reduced = usePrefersReducedMotion();
  const ref = useRef(null);
  const prev = useRef(value);
  // İlk render'daki metin sabit kalır (hiç güncellenmez); gerisini effect DOM'a yazar.
  const [initialText] = useState(value);

  useEffect(() => {
    const node = ref.current;
    const from = prev.current;
    prev.current = value;
    if (!node) return;

    if (value > from) {
      // pop CSS animasyonunu yeniden tetikle
      node.classList.remove("animate-pop");
      void node.offsetWidth; // reflow
      node.classList.add("animate-pop");
    }

    if (reduced || from === value) {
      node.textContent = String(value);
      return;
    }

    const controls = animate(from, value, {
      duration: DUR.base,
      ease: EASE.out,
      onUpdate: (v) => {
        node.textContent = String(Math.round(v));
      },
    });
    return () => controls.stop();
  }, [value, reduced]);

  return (
    <span ref={ref} className={cx("inline-block", className)}>
      {initialText}
    </span>
  );
}
