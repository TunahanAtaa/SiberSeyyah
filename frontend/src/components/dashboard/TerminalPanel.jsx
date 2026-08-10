/**
 * components/dashboard/TerminalPanel.jsx
 * ----------------------------------------
 * Canlı terminal log paneli.
 */

import React, { useRef, useEffect } from "react";
import { Terminal } from "lucide-react";

function getLogColor(msg) {
  if (msg.includes("[SİSTEM]") || msg.includes("[SYSTEM]")) return "log-system";
  if (msg.includes("[KEŞİF]") || msg.includes("[RECON]")) return "log-recon";
  if (msg.includes("[TEST]")) return "log-test";
  if (msg.includes("[DOĞRULAMA]") || msg.includes("[VALID]")) return "log-validate";
  if (msg.includes("[BİLGİ]") || msg.includes("[INFO]")) return "log-info";
  if (msg.includes("[AĞ]") || msg.includes("[ANALİZ]") || msg.includes("[NETWORK]") || msg.includes("[ANALYSIS]")) return "log-network";
  if (msg.includes("[HATA]") || msg.includes("[ERROR]")) return "log-error";
  return "log-default";
}

export default function TerminalPanel({ logs, t }) {
  const scrollRef = useRef(null);

  // Auto-scroll to bottom on new logs
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass-panel flex flex-col overflow-hidden">
      <div className="glass-header px-5 py-3.5 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2.5">
          <Terminal size={16} className="text-slate-400" />
          <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
            <span key={t("liveTerminal")} className="fade-in inline-block">{t("liveTerminal")}</span>
          </h2>
        </div>
      </div>
      <div className="flex-1 p-5 font-mono text-[13px] leading-relaxed terminal-body overflow-y-auto" ref={scrollRef}>
        {logs.map((log, i) => (
          <div className="fade-in mb-1" key={i}>
            <span className="text-slate-500 mr-2">[{log.timestamp}]</span>
            <span className={getLogColor(log.msg)}>
              {log.msg}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
