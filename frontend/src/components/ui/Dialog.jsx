/**
 * components/ui/Dialog.jsx
 * ------------------------
 * Native <dialog> üzerine kurulu pencere/çekmece. Odak tuzağı, Esc ile kapanma
 * ve odağın geri dönmesi tarayıcı tarafından sağlanır.
 * variant: center | drawer
 */

import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import cx from "../../utils/cx";
import IconButton from "./IconButton";

export default function Dialog({ open, onClose, title, closeLabel, variant = "center", children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className={cx("dialog", variant === "drawer" && "dialog-drawer")}
    >
      <div className="flex min-h-12 items-center justify-between gap-4 border-b border-line px-4 py-2">
        <h2 id={titleId} className="text-base font-semibold">{title}</h2>
        <IconButton icon={X} size="sm" label={closeLabel} onClick={() => ref.current.close()} />
      </div>
      <div className="p-4">{children}</div>
    </dialog>
  );
}
