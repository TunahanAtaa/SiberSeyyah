import { ArrowLeft, X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import cx from "../lib/cx.ts";
import { IconButton } from "./Button.tsx";

interface Props {
  open: boolean;
  onClose: () => void;
  title: string;
  closeLabel: string;
  /** full: mobilde tam ekran, solda geri düğmesi */
  variant?: "center" | "full";
  children: ReactNode;
}

export default function Dialog({ open, onClose, title, closeLabel, variant = "center", children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const full = variant === "full";

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);

  const close = () => ref.current?.close();

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => event.target === ref.current && close()}
      className={cx("dialog", full && "dialog-full")}
    >
      <div className="sticky top-0 z-10 flex min-h-14 items-center gap-2 border-b border-line bg-surface px-2">
        {full && <IconButton icon={ArrowLeft} label={closeLabel} onClick={close} />}
        <h2 id={titleId} className={cx("flex-1 text-base font-semibold", !full && "pl-3")}>
          {title}
        </h2>
        {!full && <IconButton icon={X} label={closeLabel} onClick={close} />}
      </div>
      {children}
    </dialog>
  );
}
