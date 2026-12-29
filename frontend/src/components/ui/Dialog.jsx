/**
 * components/ui/Dialog.jsx
 * ------------------------
 * Native <dialog> üzerine kurulu pencere/çekmece. Odak tuzağı, Esc ile kapanma
 * ve odağın geri dönmesi tarayıcı tarafından sağlanır.
 * variant: center | drawer | fullscreen (mobil; solda geri düğmesi)
 */

import { useEffect, useId, useRef } from "react";
import { ArrowLeft, X } from "lucide-react";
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

  const fullscreen = variant === "fullscreen";

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className={cx("dialog", variant === "drawer" && "dialog-drawer", fullscreen && "dialog-fullscreen")}
    >
      <div className="sticky top-0 z-10 flex min-h-12 items-center justify-between gap-4 border-b border-line bg-surface px-4 py-2">
        {fullscreen && <IconButton icon={ArrowLeft} label={closeLabel} onClick={() => ref.current.close()} className="-ml-2" />}
        <h2 id={titleId} className="flex-1 text-base font-semibold">{title}</h2>
        {!fullscreen && <IconButton icon={X} size="sm" label={closeLabel} onClick={() => ref.current.close()} />}
      </div>
      <div className={cx(!fullscreen && "p-4")}>{children}</div>
    </dialog>
  );
}
