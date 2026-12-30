/** /scan: tarama yoksa kurulum, varsa çalışma alanı. */

import { RotateCw } from "lucide-react";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { usePreferences } from "../../app/preferences.context.tsx";
import { countResults } from "../../scan/findings.ts";
import downloadReport from "../../scan/report.ts";
import { useScan } from "../../scan/scan.context.tsx";
import { IS_DEMO, REPO_URL } from "../../scan/socket.ts";
import { getHost } from "../../scan/targetUrl.ts";
import Button, { ButtonLink } from "../../ui/Button.tsx";
import CopyButton from "../../ui/CopyButton.tsx";
import Dialog from "../../ui/Dialog.tsx";
import LabHeader from "./LabHeader.tsx";
import ScanAnnouncer from "./ScanAnnouncer.tsx";
import SetupView from "./SetupView.tsx";
import Workspace from "./Workspace.tsx";

const SERVER_COMMAND = "uvicorn main:app";
const TOAST_MS = 5000;

function DemoOnly({ onBack }: { onBack: () => void }) {
  const { t } = usePreferences();
  return (
    <main id="content" tabIndex={-1} className="flex-1 outline-none overflow-y-auto px-4 py-16 sm:px-8">
      <div role="alert" className="mx-auto max-w-xl animate-enter">
        <h1 className="type-wide text-2xl font-bold">{t("demoTitle")}</h1>
        <p className="mt-3 text-base text-secondary">{t("demoBody")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <ButtonLink to={REPO_URL} variant="primary">{t("demoRepo")}</ButtonLink>
          <ButtonLink to="/docs">{t("demoInstall")}</ButtonLink>
          <Button variant="ghost" onClick={onBack}>{t("back")}</Button>
        </div>
      </div>
    </main>
  );
}

function Unreachable({ onRetry, onNewScan }: { onRetry: () => void; onNewScan: () => void }) {
  const { t } = usePreferences();
  return (
    <main id="content" tabIndex={-1} className="flex-1 outline-none overflow-y-auto px-4 py-16 sm:px-8">
      <div role="alert" className="mx-auto max-w-xl animate-enter">
        <h1 className="type-wide text-2xl font-bold">{t("unreachableTitle")}</h1>
        <p className="mt-3 text-base text-secondary">{t("unreachableBody")}</p>
        <pre className="mt-6 rounded border border-line bg-surface p-4 text-xs">{SERVER_COMMAND}</pre>
        <CopyButton text={SERVER_COMMAND} label={t("copy")} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button variant="primary" icon={RotateCw} onClick={onRetry}>{t("panelErrorAction")}</Button>
          <Button onClick={onNewScan}>{t("back")}</Button>
        </div>
      </div>
    </main>
  );
}

export default function LabPage() {
  const { t, lang } = usePreferences();
  const { scan, setConfig, start, reset } = useScan();
  const navigate = useNavigate();
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [savedReportOf, setSavedReportOf] = useState<number | null>(null);
  const [toast, setToast] = useState("");

  const { vulnerable, total } = countResults(scan.results);
  const host = getHost(scan.targetUrl);
  const unreachable = scan.status === "disconnected" && !scan.connected;

  // Uzun taramada sekme başlığı durumu taşır
  useEffect(() => {
    const previous = document.title;
    if (scan.status === "scanning") document.title = `(${vulnerable}) ${t("statusScanning")}: ${host}`;
    else if (scan.status === "completed") document.title = `(${vulnerable}) ${t("statusCompleted")}: ${host}`;
    return () => {
      document.title = previous;
    };
  }, [scan.status, vulnerable, host, t]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), TOAST_MS);
    return () => clearTimeout(timer);
  }, [toast]);

  /** Kaydedilmemiş bulgular varsa önce sorar. */
  function guardResults(action: () => void) {
    const run = () => {
      // Geçmişte kalmış bulgu seçimi yeni taramada kendiliğinden açılmasın
      navigate("/scan", { replace: true, state: null });
      action();
    };
    if (vulnerable > 0 && savedReportOf !== scan.startedAt) setPending(() => run);
    else run();
  }

  async function saveReport() {
    setToast(t("reportSaved", { file: await downloadReport(scan, lang) }));
    setSavedReportOf(scan.startedAt);
  }

  const onNewScan = () => guardResults(reset);
  const onRescan = () => guardResults(start);

  function onEditLogin() {
    guardResults(() => {
      setConfig((prev) => ({ ...prev, auth: { ...prev.auth, enabled: true } }));
      reset();
    });
  }

  return (
    <div className="fixed inset-0 flex flex-col bg-bg">
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-3 focus:top-3 focus:z-50 focus:rounded focus:bg-action focus:px-4 focus:py-2 focus:font-semibold focus:text-on-action"
      >
        {t("skipToContent")}
      </a>
      <ScanAnnouncer scan={scan} />
      <LabHeader unreachable={unreachable} hasReport={scan.status === "completed" || total > 0} onNewScan={onNewScan} onRescan={onRescan} onReport={saveReport} />

      {scan.status === "idle" ? (
        <SetupView />
      ) : unreachable ? (
        IS_DEMO ? <DemoOnly onBack={reset} /> : <Unreachable onRetry={start} onNewScan={reset} />
      ) : (
        <Workspace key={scan.startedAt} scan={scan} onEditLogin={onEditLogin} />
      )}

      <Dialog open={pending !== null} onClose={() => setPending(null)} title={t("discardTitle")} closeLabel={t("close")}>
        <div className="p-5">
          <p className="text-base text-secondary">{t("discardBody", { n: vulnerable })}</p>
          <div className="mt-6 flex flex-wrap justify-end gap-2">
            <Button variant="ghost" onClick={() => setPending(null)}>{t("cancel")}</Button>
            <Button
              variant="danger"
              onClick={() => {
                setPending(null);
                pending?.();
              }}
            >
              {t("discardConfirm")}
            </Button>
          </div>
        </div>
      </Dialog>

      <div role="status" className="pointer-events-none absolute inset-x-0 bottom-20 z-50 flex justify-center px-4 lg:bottom-6">
        {toast && (
          <p className="animate-enter rounded bg-fg px-4 py-2.5 text-sm font-semibold text-bg [overflow-wrap:anywhere]">{toast}</p>
        )}
      </div>
    </div>
  );
}
