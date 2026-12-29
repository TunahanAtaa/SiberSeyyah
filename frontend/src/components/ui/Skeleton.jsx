/**
 * components/ui/Skeleton.jsx
 * --------------------------
 * Bekleme/yükleme yer tutucusu (shimmer). prefers-reduced-motion'da
 * parıltı durur, sade bir kutu kalır (index.css guard).
 */

import cx from "../../utils/cx";

export default function Skeleton({ className }) {
  return <div aria-hidden="true" className={cx("skeleton animate-shimmer rounded-md", className)} />;
}
