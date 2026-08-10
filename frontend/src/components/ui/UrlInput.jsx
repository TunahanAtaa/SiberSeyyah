/**
 * components/ui/UrlInput.jsx
 * --------------------------
 * URL giriş alanı + dropdown hızlı hedef seçici.
 */

import React, { useState, useRef, useEffect } from "react";
import { Lock, ChevronDown, Globe } from "lucide-react";

const QUICK_TARGETS = [
  "https://example.com",
  "http://quotes.toscrape.com/",
  "http://testphp.vulnweb.com/",
  "http://demo.testfire.net/",
];

export default function UrlInput({ value, onChange, disabled, placeholder, quickTargetsLabel }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Dışarıya tıklanınca kapat
  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("click", handleClickOutside);
    return () => document.removeEventListener("click", handleClickOutside);
  }, []);

  function handleSelect(url) {
    onChange(url);
    setOpen(false);
  }

  return (
    <div className="relative flex-1 group" ref={containerRef}>
      <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none z-10">
        <Lock size={16} className="text-slate-500 group-focus-within:text-[var(--accent)] transition-colors" />
      </div>
      <input
        type="url"
        className="block w-full pl-10 pr-10 py-2.5 bg-bginset border border-slate-700 rounded-lg text-sm text-slate-50 placeholder-slate-500 focus:outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all font-mono shadow-inner relative z-20"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setOpen(true)}
        placeholder={placeholder}
        autoComplete="off"
        disabled={disabled}
      />
      <div
        className="absolute inset-y-0 right-0 pr-3.5 flex items-center cursor-pointer text-slate-500 hover:text-slate-300 transition-colors z-30"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
      >
        <ChevronDown size={16} className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </div>

      {/* Dropdown */}
      <div className={`absolute left-0 right-0 top-[calc(100%+6px)] glass-panel overflow-hidden z-50 smooth-dropdown ${open ? "open" : ""}`}>
        <div className="p-1.5 flex flex-col gap-0.5">
          <div className="px-2.5 py-1.5 text-[10px] font-semibold text-slate-400 uppercase tracking-wider">{quickTargetsLabel}</div>
          {QUICK_TARGETS.map((url) => (
            <button
              key={url}
              type="button"
              className="w-full text-left px-2.5 py-2 text-[13px] font-mono text-slate-300 hover:text-slate-50 hover:bg-slate-700/80 rounded-md transition-colors flex items-center gap-2.5 group/opt"
              onClick={() => handleSelect(url)}
            >
              <Globe size={14} className="text-slate-500 group-hover/opt:text-[var(--accent)] transition-colors" />
              <span>{url}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
