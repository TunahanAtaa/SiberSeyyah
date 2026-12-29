/**
 * components/ui/Switch.jsx
 * ------------------------
 * Aç/kapa anahtarı. children verilirse görünür etiket olur; verilmezse
 * label ekran okuyucu adı olarak kullanılır.
 */

import cx from "../../utils/cx";

export default function Switch({ checked, onChange, label, disabled, className, children }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={children ? undefined : label}
      title={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cx(
        "inline-flex min-h-8 items-center gap-2 rounded-md text-xs font-medium text-secondary",
        "transition-colors hover:text-fg disabled:pointer-events-none disabled:opacity-50",
        className
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className={cx(
          "relative h-5 w-9 shrink-0 rounded-full border transition-colors",
          checked ? "border-accent bg-accent" : "border-control bg-inset"
        )}
      >
        <span
          className={cx(
            "absolute left-[3px] top-[3px] h-3 w-3 rounded-full transition-transform",
            checked ? "translate-x-4 bg-on-accent" : "bg-secondary"
          )}
        />
      </span>
    </button>
  );
}
