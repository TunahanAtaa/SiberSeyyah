/**
 * hooks/useScrollOnNavigate.js
 * ----------------------------
 * Yeni sayfada en üste, #bağlantılarda ilgili başlığa kaydırır ve odağı oraya
 * taşır. Geri/ileri tuşunda konumu tarayıcı geri yükler.
 */

import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

export default function useScrollOnNavigate() {
  const { key, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const heading = hash && document.getElementById(decodeURIComponent(hash.slice(1)));
    if (heading) {
      heading.scrollIntoView();
      heading.focus({ preventScroll: true });
    } else if (navigationType === "PUSH") {
      window.scrollTo(0, 0);
    }
  }, [key, hash, navigationType]);
}
