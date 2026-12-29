/**
 * components/ui/EmptyState.jsx
 * ----------------------------
 * Panelde gösterilecek veri yokken: ikon + kısa açıklama.
 */

import cx from "../../utils/cx";

export default function EmptyState({ icon: Icon, className, children }) {
  return (
    <div className={cx("flex h-full flex-1 flex-col items-center justify-center gap-3 p-4 text-center", className)}>
      {Icon && <Icon size={32} strokeWidth={1.5} aria-hidden="true" className="text-control" />}
      <p className="max-w-md text-sm text-muted">{children}</p>
    </div>
  );
}
