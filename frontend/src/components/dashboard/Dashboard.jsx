/**
 * components/dashboard/Dashboard.jsx
 * ------------------------------------
 * Operatör konsolu: durum şeridi, bulgular (ana alan), sağda bağlam paneli,
 * altta terminal çekmecesi. Dar ekranda paneller alt sekmelere dönüşür ve bulgu
 * detayı tam ekran açılır. Her taramada yeniden kurulur (ScanScreen'deki key).
 */

import { useMemo, useState } from "react";
import { Activity, Image as ImageIcon, Network, Terminal } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import AttackSurface from "./AttackSurface";
import ContextPanel from "./ContextPanel";
import FindingDetail from "./FindingDetail";
import FindingsPanel from "./FindingsPanel";
import PreviewTab from "./PreviewTab";
import StatusStrip from "./StatusStrip";
import TerminalPanel from "./TerminalPanel";
import ErrorBoundary from "../ErrorBoundary";
import Button from "../ui/Button";
import Dialog from "../ui/Dialog";
import Tabs, { TabPanel } from "../ui/Tabs";
import Toast, { ToastStack } from "../ui/Toast";
import { focusRow } from "../../hooks/useRovingList";
import { buildFindingItems } from "../../utils/findings";
import { FINDINGS_ID, CONTEXT_ID, TERMINAL_ID } from "./regions";

const MOBILE_TABS_ID = "mobile";
const MOBILE_FRAME = "h-full overflow-hidden rounded-lg border border-line bg-inset shadow-panel animate-fade-in";

export default function Dashboard({
  isDesktop,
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
  authNoticeDismissed,
  onDismissAuthNotice,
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
  const navigate = useNavigate();
  const { state: historyState } = useLocation();
  const [desktopSelectedId, setSelectedId] = useState(null);
  const [focusRequest, setFocusRequest] = useState(0);
  const [contextTab, setContextTab] = useState("surface");
  const [mobileTab, setMobileTab] = useState("findings");

  // Mobilde seçim tarayıcı geçmişinde durur: geri tuşu detayı kapatır.
  const selectedId = isDesktop ? desktopSelectedId : historyState?.findingId;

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
  const showAuthBlocked = authNotice && !authNoticeDismissed;

  function openMobileDetail(id) {
    navigate("/scan", { state: { findingId: id } });
  }

  const findingsPanel = (
    <FindingsPanel
      id={FINDINGS_ID}
      className={!isDesktop && "h-full"}
      items={items}
      totalTargets={sqliResults.length + xssResults.length}
      scanStatus={scanStatus}
      progress={progress}
      selectedId={selectedId}
      onSelect={isDesktop ? handleSelect : openMobileDetail}
      onClearSelection={handleClearSelection}
      t={t}
      format={format}
    />
  );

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

      {isDesktop ? (
        <>
          <main className="relative z-10 mx-6 mt-3 grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_420px] gap-3">
            <ErrorBoundary variant="panel">
              {findingsPanel}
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
        </>
      ) : (
        <>
          <main className="relative z-10 min-h-0 flex-1 p-3">
            <TabPanel id={MOBILE_TABS_ID} active={mobileTab} tabIndex={-1} className="h-full">
              <ErrorBoundary key={mobileTab} variant="panel">
                {mobileTab === "surface" && (
                  <div className={MOBILE_FRAME}>
                    <AttackSurface endpoints={endpoints} rootUrl={targetUrl} t={t} format={format} />
                  </div>
                )}
                {mobileTab === "terminal" && <TerminalPanel id={TERMINAL_ID} logs={logs} fill t={t} format={format} />}
                {mobileTab === "preview" && (
                  <div className={MOBILE_FRAME}>
                    <PreviewTab screenshotSrc={screenshotSrc} isScanning={isScanning} t={t} />
                  </div>
                )}
              </ErrorBoundary>
              {/* Gizlenir ama sökülmez: sekme değişince filtreler korunur */}
              <ErrorBoundary variant="panel">
                <div hidden={mobileTab !== "findings"} className="h-full">{findingsPanel}</div>
              </ErrorBoundary>
            </TabPanel>
          </main>
          <Tabs
            id={MOBILE_TABS_ID}
            variant="bar"
            label={t("mobileTabs")}
            active={mobileTab}
            onChange={setMobileTab}
            tabs={[
              { id: "findings", label: t("findingsTitle"), icon: Activity, count: items.filter((item) => item.level !== "untested").length },
              { id: "surface", label: t("tabSurface"), icon: Network },
              { id: "terminal", label: t("tabTerminal"), icon: Terminal },
              { id: "preview", label: t("tabPreview"), icon: ImageIcon },
            ]}
          />
          <Dialog
            variant="fullscreen"
            open={Boolean(selectedItem)}
            // Geri tuşuyla kapandıysa seçim zaten yoktur; ikinci kez geri gidilmez
            onClose={() => selectedItem && navigate(-1)}
            title={t("tabDetail")}
            closeLabel={t("back")}
          >
            {selectedItem && <FindingDetail key={selectedItem.id} item={selectedItem} focusRequest={0} t={t} />}
          </Dialog>
        </>
      )}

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
            onClose={onDismissAuthNotice}
            action={
              <Button
                size="sm"
                onClick={() => {
                  onDismissAuthNotice();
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
