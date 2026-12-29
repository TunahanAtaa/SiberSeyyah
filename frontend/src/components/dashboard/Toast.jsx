/**
 * components/dashboard/Toast.jsx
 * -------------------------------
 * Bildirim popup bileşeni (sabit sağ alt köşe).
 */

import React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, CheckCheck, X } from "lucide-react";

export function ToastContent({ title, body, onClose, isError = false }) {
  return (
    <>
      <div className={`w-10 h-10 rounded-full border flex items-center justify-center shrink-0 ${isError ? "bg-red-500/10 border-red-500/20" : "bg-[rgba(0,194,255,0.1)] border-[rgba(0,194,255,0.2)]"}`}>
        {isError ? (
          <AlertTriangle size={20} className="text-critical" />
        ) : (
          <CheckCheck size={20} className="text-[var(--accent)]" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <h4 className="text-sm font-semibold text-slate-50">{title}</h4>
        <p className="text-[13px] text-slate-400 mt-1 leading-relaxed">{body}</p>
      </div>
      <button
        type="button"
        className="text-slate-400 hover:text-slate-200 transition-colors p-1 -mr-1 -mt-1 rounded-lg hover:bg-slate-800/60 active:scale-95"
        onClick={onClose}
        aria-label="Kapat"
      >
        <X size={16} />
      </button>
    </>
  );
}

export default function Toast({ visible, title, body, onClose }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="scan-completed-toast"
          initial={{ opacity: 0, x: 80, y: 25, scale: 0.95 }}
          animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
          exit={{ opacity: 0, x: 80, y: 25, scale: 0.95 }}
          transition={{
            type: "spring",
            damping: 24,
            stiffness: 280,
            mass: 0.75,
          }}
          className="fixed bottom-6 right-6 glass-panel p-4 flex items-start gap-4 w-96 z-50 shadow-2xl border border-slate-700/60 rounded-xl pointer-events-auto"
        >
          <ToastContent title={title} body={body} onClose={onClose} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}
