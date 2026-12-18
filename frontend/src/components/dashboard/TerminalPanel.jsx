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

function getLogLineClassName(msg, log = {}) {
  if (!msg) return "log-default";

  // 1. Zafiyet doğrulandı satırları ("DOĞRULANDI" geçen satırlar)
  if (msg.includes("DOĞRULANDI") || msg.includes("DOGRULANDI")) {
    return "text-red-400 light-theme:text-red-600 font-semibold";
  }

  // 2. Rutin ilerleme satırları ("deneniyor...", "[SQLi]", "[XSS]")
  // Not: "deneniyor (hata tabanlı test)..." gibi test satırlarında "hata" kelimesi geçtiği için
  // bu satırların hatalarla karışmaması adına rutin kontrolü hata kontrolünden önce yapılır.
  if (
    msg.includes("deneniyor") ||
    msg.includes("[SQLi]") ||
    msg.includes("[XSS]")
  ) {
    return "text-slate-500 light-theme:text-slate-400";
  }

  // 3. Hata satırları ("[HATA]" veya "hata" geçen satırlar)
  if (
    log?.isError ||
    msg.includes("[HATA]") ||
    msg.includes("[ERROR]") ||
    msg.toLowerCase().includes("hata")
  ) {
    return "text-red-400/80 light-theme:text-red-600/80";
  }

  // 4. Diğer tüm satırlar (örn. [TARAYICI], [WS], [SUNUCU] genel bilgilendirme)
  return getLogColor(msg);
}

function getLogRowClassName(msg) {
  if (!msg) return "";
  if (msg.includes("DOĞRULANDI") || msg.includes("DOGRULANDI")) {
    return "border-l-2 border-red-500 light-theme:border-red-600 bg-red-500/10 light-theme:bg-red-50 pl-2 py-0.5 rounded-r my-0.5";
  }
  return "";
}

export default function TerminalPanel({ logs, t, format }) {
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
        {logs.map((log, i) => {
          let text = log.raw || "";
          if (log.key) {
            text = format(log.key, log);
            if (log.isError) text = "[HATA] " + text;
          } else if (log.msg) { // geriye dönük uyumluluk veya hala msg gönderen yerler varsa
            text = log.msg;
          }

          const isConfirmed = text.includes("DOĞRULANDI") || text.includes("DOGRULANDI");

          return (
            <div className={`fade-in mb-1 flex items-start ${getLogRowClassName(text)}`} key={i}>
              <span className={`mr-2 shrink-0 ${isConfirmed ? "text-red-400/70 light-theme:text-red-600/70 font-semibold" : "text-slate-500"}`}>
                [{log.timestamp}]
              </span>
              <span className={`break-all ${getLogLineClassName(text, log)}`}>
                {text}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
