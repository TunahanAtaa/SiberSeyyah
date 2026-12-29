/**
 * components/ui/UrlInput.jsx
 * --------------------------
 * URL giriş alanı + dropdown hızlı hedef seçici.
 */

import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe } from "lucide-react";
import cx from "../../utils/cx";

const QUICK_TARGETS = [
  "http://localhost:3000/",
  "http://localhost:5173/",
];

export default function UrlInput({ value, onChange, disabled, invalid, errorId, placeholder, label, quickTargetsLabel }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Dışarıya tıklanınca kapat
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  function handleSelect(url) {
    onChange(url);
    setOpen(false);
  }

  return (
    <div
      ref={containerRef}
      className="group relative min-w-0 flex-1"
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && e.relatedTarget && setOpen(false)}
    >
      <Globe
        size={16}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-3 text-muted group-focus-within:text-accent-text"
      />
      <input
        type="url"
        aria-label={label}
        aria-invalid={invalid || undefined}
        aria-describedby={invalid ? errorId : undefined}
        className="field h-10 pl-10 pr-10 font-mono"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
        disabled={disabled}
      />
      <button
        type="button"
        aria-label={quickTargetsLabel}
        aria-expanded={open}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className="absolute right-1 top-1 flex h-8 w-8 items-center justify-center rounded-md text-muted transition-colors hover:text-fg disabled:pointer-events-none"
      >
        <ChevronDown size={16} aria-hidden="true" className={cx("transition-transform", open && "rotate-180")} />
      </button>

      {open && !disabled && (
        <div className="absolute left-0 right-0 top-[calc(100%+4px)] z-50 flex animate-fade-in flex-col rounded-lg border border-line bg-surface p-1 shadow-xl">
          <p className="px-3 py-1 text-xs font-semibold text-muted">{quickTargetsLabel}</p>
          {QUICK_TARGETS.map((url) => (
            <button
              key={url}
              type="button"
              className="flex items-center gap-2 rounded-md px-3 py-2 text-left font-mono text-sm text-secondary transition-colors hover:bg-inset hover:text-fg"
              onClick={() => handleSelect(url)}
            >
              <Globe size={16} aria-hidden="true" className="shrink-0 text-muted" />
              <span className="truncate">{url}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
