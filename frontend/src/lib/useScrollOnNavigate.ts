import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";

/**
 * Yeni sayfada en üste, #bağlantılarda ilgili başlığa kaydırır ve odağı oraya
 * taşır. Geri/ileri tuşunda konumu tarayıcı geri yükler.
 */
export default function useScrollOnNavigate() {
  const { pathname, key, hash } = useLocation();
  const navigationType = useNavigationType();

  useEffect(() => {
    const heading = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
    if (heading) {
      heading.scrollIntoView();
      heading.focus({ preventScroll: true });
    } else if (navigationType === "PUSH") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, key, hash, navigationType]);
}
