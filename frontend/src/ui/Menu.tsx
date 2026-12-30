import { MoreHorizontal, type LucideIcon } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import { IconButton } from "./Button.tsx";

export interface MenuItem {
  icon: LucideIcon;
  label: string;
  onSelect: () => void;
}

export default function Menu({ label, items }: { label: string; items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    rootRef.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const closeOutside = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);

  function closeAndRestore() {
    setOpen(false);
    rootRef.current?.querySelector<HTMLElement>("[aria-haspopup]")?.focus();
  }

  function onKeyDown(event: KeyboardEvent) {
    if (!open) return;
    const entries = [...(rootRef.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const index = entries.indexOf(document.activeElement as HTMLElement);
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
    if (event.key === "Escape") closeAndRestore();
    else if (event.key === "Tab") setOpen(false);
    else if (step) entries[(index + step + entries.length) % entries.length]?.focus();
    else return;
    if (event.key !== "Tab") event.preventDefault();
  }

  return (
    <div ref={rootRef} className="relative" onKeyDown={onKeyDown}>
      <IconButton
        icon={MoreHorizontal}
        label={label}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((prev) => !prev)}
      />
      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label={label}
          className="absolute right-0 top-[calc(100%+4px)] z-50 min-w-56 animate-enter rounded border border-line bg-surface p-1 shadow-[0_16px_40px_-12px_rgb(0_0_0/0.5)]"
        >
          {items.map(({ icon: Icon, label: text, onSelect }) => (
            <button
              key={text}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                closeAndRestore();
                onSelect();
              }}
              className="flex h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-sm font-medium text-secondary transition-colors -outline-offset-2 hover:bg-raised hover:text-fg"
            >
              <Icon size={18} strokeWidth={1.75} aria-hidden="true" />
              {text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
