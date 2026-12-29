/**
 * components/dashboard/TerminalPanel.jsx
 * ----------------------------------------
 * Altta açılıp kapanan canlı terminal. Varsayılan açıktır; kullanıcının tercihi
 * tarayıcıda saklanır.
 */

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import cx from "../../utils/cx";

const STORAGE_KEY = "siberseyyah-terminal-open";
const BODY_ID = "terminal-body";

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
  const [open, setOpen] = useState(() => localStorage.getItem(STORAGE_KEY) !== "false");

  function toggle() {
    localStorage.setItem(STORAGE_KEY, String(!open));
    setOpen(!open);
  }

  // Yeni log gelince (ve terminal açılınca) en alta kaydır
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs, open]);

  return (
    <section aria-label={t("terminal")} className="mx-6 mb-4 mt-3 shrink-0 overflow-hidden rounded-lg border border-line bg-surface">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={BODY_ID}
        onClick={toggle}
        className="flex h-10 w-full items-center gap-2 px-4 text-xs font-semibold tracking-wide text-secondary transition-colors -outline-offset-2 hover:text-fg"
      >
        <ChevronDown size={16} aria-hidden="true" className={cx("transition-transform", !open && "-rotate-90")} />
        {t("terminal")}
      </button>
      <div
        id={BODY_ID}
        ref={scrollRef}
        hidden={!open}
        tabIndex={0}
        role="region"
        aria-label={t("liveTerminal")}
        className="h-40 overflow-y-auto border-t border-line bg-inset p-4 font-mono text-xs -outline-offset-2"
      >
        {logs.length === 0 && <p className="text-muted">{t("terminalEmpty")}</p>}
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
    </section>
  );
}
