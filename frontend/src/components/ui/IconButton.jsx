/**
 * components/ui/IconButton.jsx
 * ----------------------------
 * Yalnız ikonlu buton. label zorunludur (ekran okuyucu + tooltip).
 */

import cx from "../../utils/cx";

export default function IconButton({ icon: Icon, label, size = "md", className, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(
        "inline-flex shrink-0 items-center justify-center rounded-md text-secondary",
        "transition duration-micro ease-standard active:scale-90",
        "hover:bg-inset hover:text-fg disabled:pointer-events-none disabled:opacity-50",
        size === "sm" ? "h-8 w-8" : "h-10 w-10",
        className
      )}
      {...props}
    >
      <Icon size={size === "sm" ? 16 : 20} aria-hidden="true" />
    </button>
  );
}
