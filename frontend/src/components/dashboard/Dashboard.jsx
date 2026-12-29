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
import { focusRow } from "../../hooks/useRovingList";
import { buildFindingItems } from "../../utils/findings";
import { FINDINGS_ID, CONTEXT_ID, TERMINAL_ID } from "./regions";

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
  authNotice,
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
  const [focusRequest, setFocusRequest] = useState(0);
  const [contextTab, setContextTab] = useState("surface");

  const items = useMemo(() => buildFindingItems(sqliResults, xssResults), [sqliResults, xssResults]);
  const selectedItem = items.find((item) => item.id === selectedId) || null;

  function handleSelect(id, viaKeyboard) {
    setSelectedId(id);
    setFocusRequest((prev) => (viaKeyboard ? prev + 1 : 0));
    setContextTab("detail");
  }

  function handleTabChange(tab) {
    setContextTab(tab);
    setFocusRequest(0); // Detay sekmesine dönmek odağı sekmeden almamalı
  }

  function handleClearSelection({ keepFocus = false } = {}) {
    setSelectedId(null);
    setContextTab("surface");
    // Odak geldiği satıra döner; satır filtreyle gizlendiyse bulgular bölgesine
    if (!keepFocus && !focusRow(selectedId)) document.getElementById(FINDINGS_ID)?.focus();
  }

  const isAborted = scanStatus === "failed" || scanStatus === "disconnected";
  const toastKey = isAborted ? (scanStatus === "failed" ? "scanFailed" : "scanDisconnected") : "scanCompleted";
  const showAuthBlocked = authNotice && !authBlockedDismissed;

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
            id={FINDINGS_ID}
            items={items}
            totalTargets={sqliResults.length + xssResults.length}
            scanStatus={scanStatus}
            progress={progress}
            selectedId={selectedId}
            onSelect={handleSelect}
            onClearSelection={handleClearSelection}
            t={t}
            format={format}
          />
        </ErrorBoundary>
        <ErrorBoundary variant="panel">
          <ContextPanel
            id={CONTEXT_ID}
            focusRequest={focusRequest}
            selectedItem={selectedItem}
            onClearSelection={handleClearSelection}
            tab={contextTab}
            onTabChange={handleTabChange}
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
        <TerminalPanel id={TERMINAL_ID} logs={logs} t={t} format={format} />
      </ErrorBoundary>

      {/* Bildirimler (sağ alt) */}
      <ToastStack>
        {showAuthBlocked && (
          <Toast
            key="auth-blocked-notice"
            tone="notice"
            title={authNotice.title}
            body={
              <>
                <p>{authNotice.body}</p>
                <ul className="mt-2 font-mono text-xs">
                  {authBlocked.slice(0, 3).map(({ method, url, status }) => (
                    <li key={`${method} ${url}`} className="truncate" title={url}>{status} {method} {url}</li>
                  ))}
                </ul>
              </>
            }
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
                {authNotice.action}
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
