/**
 * components/ui/Menu.jsx
 * ----------------------
 * İkon butonuyla açılan küçük seçenek listesi. Dışarı tıklama ve Esc kapatır.
 * items: [{ icon, label, onSelect }]
 */

import { useEffect, useRef, useState } from "react";
import IconButton from "./IconButton";

export default function Menu({ icon, label, items }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  function close() {
    setOpen(false);
    ref.current?.querySelector("button")?.focus();
  }

  return (
    <div ref={ref} className="relative shrink-0" onKeyDown={(e) => e.key === "Escape" && open && close()}>
      <IconButton icon={icon} label={label} aria-expanded={open} onClick={() => setOpen((prev) => !prev)} />
      {open && (
        <div className="absolute right-0 top-[calc(100%+4px)] z-50 flex w-56 animate-fade-in flex-col rounded-lg border border-line bg-surface p-1 shadow-xl">
          {items.map(({ icon: ItemIcon, label: itemLabel, onSelect }) => (
            <button
              key={itemLabel}
              type="button"
              onClick={() => {
                onSelect();
                close();
              }}
              className="flex min-h-10 items-center gap-3 rounded-md px-3 text-left text-sm text-secondary transition-colors hover:bg-inset hover:text-fg"
            >
              <ItemIcon size={16} aria-hidden="true" className="shrink-0" />
              {itemLabel}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
