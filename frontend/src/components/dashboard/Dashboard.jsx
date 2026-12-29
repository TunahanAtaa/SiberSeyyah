/**
 * components/dashboard/Dashboard.jsx
 * ------------------------------------
 * Ana dashboard container: Stepper + 4-panel grid.
 */

import { useState, useEffect } from "react";
import Stepper from "./Stepper";
import TerminalPanel from "./TerminalPanel";
import PreviewPanel from "./PreviewPanel";
import AttackSurface from "./AttackSurface";
import MetricsPanel from "./MetricsPanel";
import ErrorBoundary from "../ErrorBoundary";
import Button from "../ui/Button";
import Toast, { ToastStack } from "../ui/Toast";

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
  const toastKey = isAborted ? (scanStatus === "failed" ? "scanFailed" : "scanDisconnected") : "scanCompleted";
  const showAuthBlocked = authBlocked?.length > 0 && scanStatus === "completed" && !authBlockedDismissed;

  return (
    <>
      {/* Stepper */}
      <Stepper currentStep={currentStep} scanStatus={scanStatus} t={t} />

      {/* 4-Panel Grid */}
      <div className="flex-1 mx-6 mt-4 mb-6 grid grid-cols-1 lg:grid-cols-2 lg:grid-rows-2 gap-4 min-h-0 relative z-10">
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

      {/* Bildirimler (sağ alt) */}
      <ToastStack>
        {showAuthBlocked && (
          <Toast
            key="auth-blocked-notice"
            tone="notice"
            title={t("authBlockedTitle")}
            body={format("authBlockedBody", { n: authBlocked.length })}
            closeLabel={t("close")}
            onClose={() => setAuthBlockedDismissed(true)}
            action={
              <Button
                size="sm"
                onClick={() => {
                  setAuthBlockedDismissed(true);
                  onOpenAuth();
                }}
              >
                {t("addLogin")}
              </Button>
            }
          />
        )}
        {toastVisible && (
          <Toast
            key="scan-completed-toast"
            tone={isAborted ? "danger" : "success"}
            title={t(`${toastKey}Title`)}
            body={t(`${toastKey}Body`)}
            closeLabel={t("close")}
            onClose={onToastClose}
          />
        )}
      </ToastStack>
    </>
  );
}
