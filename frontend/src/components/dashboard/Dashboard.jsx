/**
 * components/dashboard/Dashboard.jsx
 * ------------------------------------
 * Ana dashboard container: Stepper + 4-panel grid.
 */

import React, { useState, useEffect } from "react";
import Stepper from "./Stepper";
import TerminalPanel from "./TerminalPanel";
import PreviewPanel from "./PreviewPanel";
import AttackSurface from "./AttackSurface";
import MetricsPanel from "./MetricsPanel";
import Toast from "./Toast";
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
  // Callbacks
  onOpenAuth,
  // i18n
  t,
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

  function handleSelectEndpoint(ep) {
    if (window.__activateRepeater) {
      window.__activateRepeater(ep);
    }
  }

  return (
    <>
      {/* Stepper */}
      <Stepper currentStep={currentStep} t={t} />

      {/* 4-Panel Grid */}
      <div className="flex-1 mx-6 mt-5 mb-6 grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-5 min-h-0 relative z-10">
        {/* Panel 1: Terminal (Sol Üst) */}
        <TerminalPanel logs={logs} t={t} />

        {/* Panel 2: Browser Preview (Sağ Üst) */}
        <PreviewPanel
          screenshotSrc={screenshotSrc}
          isScanning={isScanning}
          scanStatus={scanStatus}
          t={t}
        />

        {/* Panel 3: Attack Surface (Sol Alt) */}
        <AttackSurface
          endpoints={endpoints}
          rootUrl={targetUrl}
          t={t}
          onSelectEndpoint={handleSelectEndpoint}
        />

        {/* Panel 4: Metrics (Sağ Alt) */}
        <MetricsPanel scanStatus={scanStatus} sqliResults={sqliResults} t={t} />
      </div>

      {/* Auth Blocked Info */}
      {authBlocked && authBlocked.length > 0 && (
        <div className={`fixed bottom-28 right-6 max-w-sm glass-panel p-4 z-50 flex flex-col gap-3 border border-amber-500/30 toast ${scanStatus === "completed" && !authBlockedDismissed ? "show" : ""}`}>
          <div className="flex items-start justify-between">
            <h4 className="text-sm font-semibold text-amber-400">Bilgi: Yetkilendirme Gerekli</h4>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setAuthBlockedDismissed(true);
              }}
              className="text-slate-400 hover:text-slate-200 transition-colors"
            >
              <X size={16} />
            </button>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Taramada <span className="font-bold text-amber-400">{authBlocked.length}</span> adet yetkilendirme gerektiren nokta tespit edildi ama giriş bilgisi verilmediği için test edilemedi. Daha derinlemesine tarama için giriş bilgisi ekleyebilirsiniz.
          </p>
          <div className="flex justify-end mt-1">
            <button
              onClick={onOpenAuth}
              className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 text-xs font-medium rounded transition-colors"
            >
              Giriş Ekle
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      <Toast
        visible={toastVisible}
        title={t("scanCompletedTitle")}
        body={t("scanCompletedBody")}
        onClose={onToastClose}
      />
    </>
  );
}
