/**
 * components/dashboard/Dashboard.jsx
 * ------------------------------------
 * Ana dashboard container: Stepper + 4-panel grid.
 */

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Stepper from "./Stepper";
import TerminalPanel from "./TerminalPanel";
import PreviewPanel from "./PreviewPanel";
import AttackSurface from "./AttackSurface";
import MetricsPanel from "./MetricsPanel";
import Toast, { ToastContent } from "./Toast";
import ErrorBoundary from "../ErrorBoundary";
import { X } from "lucide-react";

export default function Dashboard({
  // Scan state
  isScanning,
  scanStatus,
  currentStep,
  targetUrl,
  // Data
  logs,
  endpoints,
  screenshotSrc,
  authBlocked,
  sqliResults,
  xssResults,
  // Callbacks
  onOpenAuth,
  // i18n
  t,
  format,
  // Toast
  toastVisible,
  onToastClose,
}) {
  const [authBlockedDismissed, setAuthBlockedDismissed] = useState(false);

  useEffect(() => {
    if (isScanning || scanStatus !== "completed") {
      setAuthBlockedDismissed(false);
    }
  }, [isScanning, scanStatus]);

  const isAborted = scanStatus === "failed" || scanStatus === "disconnected";

  return (
    <>
      {/* Stepper */}
      <Stepper currentStep={currentStep} scanStatus={scanStatus} t={t} />

      {/* 4-Panel Grid */}
      <div className="flex-1 mx-6 mt-5 mb-6 grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-5 min-h-0 relative z-10">
        {/* Panel 1: Terminal (Sol Üst) */}
        <ErrorBoundary variant="panel">
          <TerminalPanel logs={logs} t={t} format={format} />
        </ErrorBoundary>

        {/* Panel 2: Browser Preview (Sağ Üst) */}
        <ErrorBoundary variant="panel">
          <PreviewPanel
            screenshotSrc={screenshotSrc}
            isScanning={isScanning}
            scanStatus={scanStatus}
            t={t}
          />
        </ErrorBoundary>

        {/* Panel 3: Attack Surface (Sol Alt) */}
        {/* Repeater henüz tamamlanmadığı için onSelectEndpoint verilmiyor; satırlar tıklanamaz. */}
        <ErrorBoundary variant="panel">
          <AttackSurface endpoints={endpoints} rootUrl={targetUrl} t={t} />
        </ErrorBoundary>

        {/* Panel 4: Metrics (Sağ Alt) */}
        <ErrorBoundary variant="panel">
          <MetricsPanel scanStatus={scanStatus} sqliResults={sqliResults} xssResults={xssResults} t={t} format={format} />
        </ErrorBoundary>
      </div>

      {/* Toast & Notifications Stack (Sağ Alt) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 pointer-events-none">
        <AnimatePresence mode="popLayout">
          {/* Üstteki Bildirim: Yetkilendirme / Giriş Bilgileri */}
          {authBlocked && authBlocked.length > 0 && scanStatus === "completed" && !authBlockedDismissed && (
            <motion.div
              layout
              key="auth-blocked-notice"
              initial={{ opacity: 0, x: 80, y: 25, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, y: 25, scale: 0.95 }}
              transition={{
                type: "spring",
                damping: 24,
                stiffness: 280,
                mass: 0.75,
                layout: { type: "spring", damping: 24, stiffness: 280, mass: 0.75 },
              }}
              className="pointer-events-auto w-96 max-w-sm glass-panel p-4 flex flex-col gap-3 border border-amber-500/30 shadow-2xl rounded-xl"
            >
              <div className="flex items-start justify-between gap-2">
                <h4 className="text-sm font-semibold text-amber-400">{t("authBlockedTitle")}</h4>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setAuthBlockedDismissed(true);
                  }}
                  className="text-slate-400 hover:text-slate-200 transition-colors p-1 -mr-1 -mt-1 rounded-lg hover:bg-slate-800/60 active:scale-95"
                  aria-label="Kapat"
                >
                  <X size={16} />
                </button>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">
                {format("authBlockedBody", { n: authBlocked.length })}
              </p>
              <div className="flex justify-end mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setAuthBlockedDismissed(true);
                    onOpenAuth();
                  }}
                  className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-medium rounded-lg transition-colors active:scale-95"
                >
                  {t("addLogin")}
                </button>
              </div>
            </motion.div>
          )}

          {/* Alttaki Bildirim: Tarama Tamamlandı */}
          {toastVisible && (
            <motion.div
              layout
              key="scan-completed-toast"
              initial={{ opacity: 0, x: 80, y: 25, scale: 0.95 }}
              animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 80, y: 25, scale: 0.95 }}
              transition={{
                type: "spring",
                damping: 24,
                stiffness: 280,
                mass: 0.75,
                layout: { type: "spring", damping: 24, stiffness: 280, mass: 0.75 },
              }}
              className="pointer-events-auto glass-panel p-4 flex items-start gap-4 w-96 shadow-2xl border border-slate-700/60 rounded-xl"
            >
              <ToastContent
                title={t(!isAborted ? "scanCompletedTitle" : scanStatus === "failed" ? "scanFailedTitle" : "scanDisconnectedTitle")}
                body={t(!isAborted ? "scanCompletedBody" : scanStatus === "failed" ? "scanFailedBody" : "scanDisconnectedBody")}
                isError={isAborted}
                onClose={onToastClose}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}