/**
 * components/dashboard/Toast.jsx
 * -------------------------------
 * Bildirim popup bileşeni (sabit sağ alt köşe).
 */

import React from "react";
import { CheckCheck, X } from "lucide-react";

export default function Toast({ visible, title, body, onClose }) {
  return (
    <div className={`fixed bottom-6 right-6 glass-panel p-4 flex items-start gap-4 w-96 z-50 toast ${visible ? "show" : ""}`}>
      <div className="w-10 h-10 rounded-full bg-[rgba(0,194,255,0.1)] border border-[rgba(0,194,255,0.2)] flex items-center justify-center shrink-0">
        <CheckCheck size={20} className="text-[var(--accent)]" />
      </div>
      <div className="flex-1">
        <h4 className="text-sm font-semibold text-slate-50">{title}</h4>
        <p className="text-[13px] text-slate-400 mt-1 leading-relaxed">{body}</p>
      </div>
      <button className="text-slate-500 hover:text-slate-300 transition-colors" onClick={onClose}>
        <X size={16} />
      </button>
    </div>
  );
}
