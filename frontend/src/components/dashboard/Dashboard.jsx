/**
 * components/dashboard/Dashboard.jsx
 * ------------------------------------
 * Operatör konsolu: durum şeridi, bulgular (ana alan), sağda bağlam paneli,
 * altta terminal çekmecesi. Her taramada yeniden kurulur (App'teki key).
 */

import { useMemo, useState } from "react";
import ContextPanel from "./ContextPanel";
import FindingsPanel from "./FindingsPanel";
import StatusStrip from "./StatusStrip";
import TerminalPanel from "./TerminalPanel";
import ErrorBoundary from "../ErrorBoundary";
import Button from "../ui/Button";
import Toast, { ToastStack } from "../ui/Toast";
import { buildFindingItems } from "../../utils/findings";

export default function Dashboard({
  // Scan state
  isScanning,
  scanStatus,
  currentStep,
  elapsedTime,
  progress,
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
  const [selectedId, setSelectedId] = useState(null);
  const [contextTab, setContextTab] = useState("surface");

  const items = useMemo(() => buildFindingItems(sqliResults, xssResults), [sqliResults, xssResults]);
  const selectedItem = items.find((item) => item.id === selectedId) || null;

  function handleSelect(id) {
    setSelectedId(id);
    setContextTab("detail");
  }

  function handleClearSelection() {
    setSelectedId(null);
    setContextTab("surface");
  }

  const isAborted = scanStatus === "failed" || scanStatus === "disconnected";
  const toastKey = isAborted ? (scanStatus === "failed" ? "scanFailed" : "scanDisconnected") : "scanCompleted";
  const showAuthBlocked = authBlocked?.length > 0 && scanStatus === "completed" && !authBlockedDismissed;

  return (
    <>
      <StatusStrip
        scanStatus={scanStatus}
        currentStep={currentStep}
        progress={progress}
        endpointCount={endpoints.length}
        elapsedTime={elapsedTime}
        t={t}
        format={format}
      />

      <main className="relative z-10 mx-6 mt-3 grid min-h-0 flex-1 grid-cols-1 grid-rows-2 gap-3 lg:grid-cols-[minmax(0,1fr)_420px] lg:grid-rows-1">
        <ErrorBoundary variant="panel">
          <FindingsPanel
            items={items}
            totalTargets={sqliResults.length + xssResults.length}
            scanStatus={scanStatus}
            progress={progress}
            selectedId={selectedId}
            onSelect={handleSelect}
            t={t}
            format={format}
          />
        </ErrorBoundary>
        <ErrorBoundary variant="panel">
          <ContextPanel
            selectedItem={selectedItem}
            onClearSelection={handleClearSelection}
            tab={contextTab}
            onTabChange={setContextTab}
            endpoints={endpoints}
            rootUrl={targetUrl}
            screenshotSrc={screenshotSrc}
            isScanning={isScanning}
            t={t}
            format={format}
          />
        </ErrorBoundary>
      </main>

      <ErrorBoundary variant="panel">
        <TerminalPanel logs={logs} t={t} format={format} />
      </ErrorBoundary>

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
