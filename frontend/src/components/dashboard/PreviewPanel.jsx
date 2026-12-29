/**
 * components/dashboard/PreviewPanel.jsx
 * ---------------------------------------
 * Tarayıcı önizleme + Repeater paneli.
 */

import { useEffect, useState } from "react";
import { ImageIcon, Layout, Play, Repeat2 } from "lucide-react";
import { StatusBadge } from "../ui/Badge";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import Panel from "../ui/Panel";

function getStatus(isScanning, scanStatus, t) {
  if (isScanning) return { tone: "active", text: t("btnActive") };
  if (scanStatus === "completed") return { tone: "success", text: t("btnCompleted") };
  if (scanStatus === "stopped") return { tone: "neutral", text: t("scanStopped").toUpperCase() };
  if (scanStatus === "failed" || scanStatus === "disconnected") return { tone: "danger", text: t(scanStatus) };
  return { tone: "neutral", text: t("previewPassive") };
}

export default function PreviewPanel({ screenshotSrc, isScanning, scanStatus, t }) {
  const [showRepeater, setShowRepeater] = useState(false);
  const [repeaterText, setRepeaterText] = useState("");

  const status = getStatus(isScanning, scanStatus, t);

  // Repeater'ı aktifle
  function activateRepeater(ep) {
    setShowRepeater(true);
    try {
      const host = new URL(ep.url).host;
      setRepeaterText(
        `${ep.method} ${ep.url} HTTP/1.1\nHost: ${host}\nUser-Agent: SiberSeyyah-Repeater/1.0\nAccept: */*\nConnection: close\n`
      );
    } catch {
      setRepeaterText(`${ep.method} ${ep.url} HTTP/1.1\nHost: hedef.com\nUser-Agent: SiberSeyyah-Repeater/1.0\nAccept: */*\n`);
    }
  }

  // Repeater ref'ini expose et
  useEffect(() => {
    window.__activateRepeater = activateRepeater;
    return () => { delete window.__activateRepeater; };
  });

  return (
    <Panel
      icon={showRepeater ? Repeat2 : Layout}
      title={showRepeater ? "REPLAY ATTACK (REPEATER)" : t("browserPreview")}
      actions={!showRepeater && <StatusBadge tone={status.tone}>{status.text}</StatusBadge>}
    >
      <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden bg-inset">
        {!showRepeater ? (
          <>
            {screenshotSrc ? (
              <img src={screenshotSrc} alt={t("browserPreview")} className="h-full w-full object-cover object-left-top" />
            ) : (
              <div className="grid-backdrop absolute inset-0">
                <EmptyState icon={ImageIcon}>{t("signalWaiting")}</EmptyState>
              </div>
            )}
            {isScanning && (
              <div className="scanner-beam pointer-events-none absolute left-0 right-0 z-20 h-10 w-full animate-scan-line" />
            )}
          </>
        ) : (
          /* Repeater Editor */
          <>
            <label htmlFor="repeater-text" className="border-b border-line px-4 py-2 text-xs font-semibold text-muted">
              {t("repeaterLabel")}
            </label>
            <textarea
              id="repeater-text"
              className="flex-1 resize-none bg-transparent p-4 font-mono text-xs text-fg -outline-offset-2"
              value={repeaterText}
              onChange={(e) => setRepeaterText(e.target.value)}
              spellCheck={false}
              placeholder="GET / HTTP/1.1&#10;Host: hedef.com&#10;User-Agent: SiberSeyyah/1.0&#10;Accept: */*"
            />
            <div className="flex items-center justify-end gap-2 border-t border-line bg-surface px-4 py-2">
              <Button variant="ghost" size="sm" onClick={() => setRepeaterText("")}>{t("repeaterClear")}</Button>
              <Button variant="primary" size="sm" icon={Play}>{t("repeaterSend")}</Button>
            </div>
          </>
        )}
      </div>
    </Panel>
  );
}
