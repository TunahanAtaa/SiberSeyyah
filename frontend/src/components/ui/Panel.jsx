/**
 * components/ui/Panel.jsx
 * -----------------------
 * Dashboard panel çerçevesi: başlık (ikon + ad + sağda eylemler) ve gövde.
 */

import { useId } from "react";
import cx from "../../utils/cx";

export default function Panel({ icon: Icon, title, actions, className, children, ...props }) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      {...props}
      className={cx("flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-panel", className)}
    >
      <div className="flex min-h-12 shrink-0 items-center justify-between gap-4 border-b border-line px-4 py-2">
        <h2 id={titleId} className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-secondary">
          {Icon && <Icon size={16} aria-hidden="true" className="shrink-0" />}
          {title}
        </h2>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {children}
    </section>
  );
}
