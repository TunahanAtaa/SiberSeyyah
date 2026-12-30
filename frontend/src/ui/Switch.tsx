import { useId, type ReactNode } from "react";
import cx from "../lib/cx.ts";

interface Props {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  hint: ReactNode;
}

/** Tüm satır tıklanabilir; açıklama ekran okuyucuya ayrıca bağlanır. */
export default function Switch({ checked, onChange, label, hint }: Props) {
  const id = useId();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-labelledby={`${id}-label`}
      aria-describedby={`${id}-hint`}
      onClick={() => onChange(!checked)}
      className="group flex w-full items-start justify-between gap-6 rounded text-left"
    >
      <span>
        <span id={`${id}-label`} className="block text-base font-semibold text-fg">{label}</span>
        <span id={`${id}-hint`} className="mt-0.5 block text-sm text-secondary">{hint}</span>
      </span>
      <span
        aria-hidden="true"
        className={cx(
          "mt-0.5 flex h-7 w-12 shrink-0 items-center rounded-full border p-[3px] transition-colors",
          checked ? "border-action bg-action" : "border-control bg-bg group-hover:border-secondary",
        )}
      >
        <span
          className={cx(
            "h-5 w-5 rounded-full transition-transform duration-slow ease-out",
            checked ? "translate-x-5 bg-on-action" : "bg-control",
          )}
        />
      </span>
    </button>
  );
}
