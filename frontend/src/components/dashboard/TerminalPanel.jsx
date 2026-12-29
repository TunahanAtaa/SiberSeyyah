/**
 * components/dashboard/TerminalPanel.jsx
 * ----------------------------------------
 * Canlı terminal log paneli.
 */

import { useEffect, useRef } from "react";
import { Terminal } from "lucide-react";
import Panel from "../ui/Panel";
import cx from "../../utils/cx";

function isConfirmedLine(text) {
  return text.includes("DOĞRULANDI") || text.includes("DOGRULANDI");
}

function getTextClass(text, log) {
  if (isConfirmedLine(text)) return "font-semibold text-critical";

  // Rutin satırlar hatadan önce ayrılır: "deneniyor (hata tabanlı test)..."
  // satırında "hata" kelimesi geçer ama hata değildir.
  if (text.includes("deneniyor") || text.includes("[SQLi]") || text.includes("[XSS]")) {
    return "text-muted";
  }

  if (
    log.isError ||
    text.includes("[HATA]") ||
    text.includes("[ERROR]") ||
    text.toLowerCase().includes("hata")
  ) {
    return "text-critical";
  }

  return "text-secondary";
}

export default function TerminalPanel({ logs, t, format }) {
  const scrollRef = useRef(null);

  // Yeni log gelince en alta kaydır
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <Panel icon={Terminal} title={t("liveTerminal")}>
      <div
        ref={scrollRef}
        tabIndex={0}
        role="region"
        aria-label={t("liveTerminal")}
        className="flex-1 overflow-y-auto bg-inset p-4 font-mono text-xs -outline-offset-2"
      >
        {logs.map((log, i) => {
          let text = log.raw || "";
          if (log.key) {
            text = format(log.key, log);
            if (log.isError) text = "[HATA] " + text;
          } else if (log.msg) { // geriye dönük uyumluluk veya hala msg gönderen yerler varsa
            text = log.msg;
          }

          return (
            <div
              key={i}
              className={cx(
                "mb-1 flex items-start gap-2",
                isConfirmedLine(text) && "border-l-2 border-critical bg-critical/10 py-1 pl-2"
              )}
            >
              <span className="shrink-0 text-muted">[{log.timestamp}]</span>
              <span className={cx("break-all", getTextClass(text, log))}>{text}</span>
            </div>
          );
        })}
      </div>
    </Panel>
  );
}
