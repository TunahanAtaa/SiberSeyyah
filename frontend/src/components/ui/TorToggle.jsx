/**
 * components/ui/TorToggle.jsx
 * ---------------------------
 * Tor modu açma/kapama switch bileşeni.
 */

import React from "react";
import { Shield } from "lucide-react";

export default function TorToggle({ enabled, onToggle, disabled, label }) {
  return (
    <button
      className={`group relative px-3 py-1.5 rounded-lg text-xs font-medium focus:outline-none transition-all flex items-center gap-2 ${enabled ? "bg-[var(--accent)] text-[#0B1220]" : "bg-icon-btn text-slate-400"}`}
      onClick={onToggle}
      disabled={disabled}
      title="Tor Modunu Aç/Kapat"
    >
      <Shield className={`transition-colors ${enabled ? "text-[#0B1220]" : ""}`} size={16} />
      <span className="flex-1 text-left hidden lg:inline">{label}</span>
      <div className={`w-8 h-4 rounded-full relative transition-colors duration-300 ${enabled ? "bg-[var(--accent-pressed)]" : "bg-slate-700"}`}>
        <div className={`absolute top-0.5 w-3 h-3 rounded-full transition-transform duration-300 ease-in-out bg-white ${enabled ? "translate-x-[18px]" : "translate-x-0.5"}`} />
      </div>
    </button>
  );
}
