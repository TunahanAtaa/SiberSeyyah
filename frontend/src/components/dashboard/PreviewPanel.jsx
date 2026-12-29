/**
 * components/dashboard/PreviewPanel.jsx
 * ---------------------------------------
 * Tarayıcı önizleme + Repeater paneli.
 */

import React, { useState } from "react";
import { Layout, Repeat2, ImageIcon, Play } from "lucide-react";

export default function PreviewPanel({ screenshotSrc, isScanning, scanStatus, t }) {
  const [showRepeater, setShowRepeater] = useState(false);
  const [repeaterEndpoint, setRepeaterEndpoint] = useState(null);
  const [repeaterText, setRepeaterText] = useState("");

  // Preview durumu
  const isAborted = scanStatus === "failed" || scanStatus === "disconnected";
  let statusText = t("previewPassive");

  if (isScanning) {
    statusText = t("btnActive");
  } else if (scanStatus === "completed") {
    statusText = t("btnCompleted");
  } else if (scanStatus === "stopped") {
    statusText = t("scanStopped").toUpperCase();
  } else if (isAborted) {
    statusText = t(scanStatus);
  }

  // Panel başlığı
  const panelTitle = showRepeater ? "REPLAY ATTACK (REPEATER)" : t("browserPreview");
  const PanelIcon = showRepeater ? Repeat2 : Layout;

  // Repeater'ı aktifle
  function activateRepeater(ep) {
    setShowRepeater(true);
    setRepeaterEndpoint(ep);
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
  React.useEffect(() => {
    window.__activateRepeater = activateRepeater;
    return () => { delete window.__activateRepeater; };
  });

  return (
    <div className="glass-panel flex flex-col overflow-hidden relative">
      <div className="glass-header px-5 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <PanelIcon size={16} className="text-slate-400" />
          <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
            <span key={panelTitle} className="fade-in inline-block">{panelTitle}</span>
          </h2>
        </div>
        
        {/* Status Badge in Header */}
        {!showRepeater && (
          <div className={`flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide ${isScanning ? "bg-amber-500/10 text-amber-500" : scanStatus === "completed" ? "bg-emerald-500/10 text-emerald-500" : isAborted ? "bg-red-500/10 text-red-500" : "bg-slate-500/10 text-slate-400"}`}>
            <div className={`w-1.5 h-1.5 rounded-full ${isScanning ? "bg-amber-500 animate-pulse" : scanStatus === "completed" ? "bg-emerald-500" : isAborted ? "bg-red-500" : "bg-slate-400"}`} />
            <span key={statusText} className="fade-in">{statusText}</span>
          </div>
        )}
      </div>

      {/* Full-bleed Image Container */}
      <div className="flex-1 relative bg-bginset overflow-hidden shadow-inner flex flex-col preview-container">

        {!showRepeater ? (
          <div className="relative w-full h-full p-0 light-theme:p-4 transition-all">
            {/* Screenshot */}
            {screenshotSrc ? (
              <img src={screenshotSrc} alt="Live Preview" className="w-full h-full object-cover object-left-top rounded-lg shadow-sm border border-transparent light-theme:border-slate-700" />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-slate-500 gap-3 preview-empty-grid rounded-lg">
                <ImageIcon size={48} className="opacity-15" />
                <span key={t("signalWaiting")} className="text-[10px] font-mono tracking-widest uppercase fade-in inline-block">{t("signalWaiting")}</span>
              </div>
            )}

            {/* Scanner Beam */}
            {isScanning && <div className="absolute left-0 right-0 h-10 scanner-beam pointer-events-none z-20 w-full animate-scan-line" />}
          </div>
        ) : (
          /* Repeater Editor */
          <div className="repeater-editor">
            <div className="repeater-section-label">
              <span key={t("repeaterLabel")} className="fade-in inline-block">{t("repeaterLabel")}</span>
            </div>
            <textarea
              className="repeater-textarea"
              value={repeaterText}
              onChange={(e) => setRepeaterText(e.target.value)}
              spellCheck={false}
              placeholder="GET / HTTP/1.1&#10;Host: hedef.com&#10;User-Agent: SiberSeyyah/1.0&#10;Accept: */*"
            />
            <div className="repeater-send-bar">
              <button
                className="repeater-clear-btn hover-lift active-press"
                onClick={() => setRepeaterText("")}
              >
                <span key={t("repeaterClear")} className="fade-in inline-block">{t("repeaterClear")}</span>
              </button>
              <button className="repeater-send-btn flex items-center gap-1 hover-lift active-press">
                <Play size={12} fill="currentColor" /> 
                <span key={t("repeaterSend")} className="fade-in inline-block">{t("repeaterSend")}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
