/**
 * components/dashboard/TerminalPanel.jsx
 * ----------------------------------------
 * Altta açılıp kapanan canlı terminal. İki görünümü vardır: "Önemli" (varsayılan)
 * ve "Tümü". Açık/kapalı ve görünüm tercihi tarayıcıda saklanır.
 * fill: mobil sekmede hep açıktır ve bulunduğu alanı doldurur.
 */

import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ChevronDown } from "lucide-react";
import Button from "../ui/Button";
import Tabs, { TabPanel } from "../ui/Tabs";
import cx from "../../utils/cx";
import { DUR, EASE } from "../../motion";
import { classifyLog } from "../../utils/logLines";

const OPEN_KEY = "siberseyyah-terminal-open";
const LEVEL_KEY = "siberseyyah-terminal-level";
const TABS_ID = "terminal";
const BOTTOM_TOLERANCE_PX = 24;

const TONE_CLASSES = {
  confirmed: "font-semibold text-critical",
  error: "text-critical",
  muted: "text-muted",
  normal: "text-secondary",
};

function getText(log, t, format) {
  if (!log.key) return log.raw || "";
  const text = format(log.key, log);
  return log.isError ? `${t("logErrorPrefix")} ${text}` : text;
}

export default function TerminalPanel({ id, logs, fill = false, t, format }) {
  const [openPreference, setOpenPreference] = useState(() => localStorage.getItem(OPEN_KEY) !== "false");
  const open = fill || openPreference;
  const [level, setLevel] = useState(() => (localStorage.getItem(LEVEL_KEY) === "all" ? "all" : "important"));
  // Kullanıcı yukarı kaydırınca false olur; yeni satırlar görünümü artık oynatmaz.
  const [following, setFollowing] = useState(true);
  const scrollRef = useRef(null);
  const lastScrollTop = useRef(0);

  const lines = useMemo(
    () => logs.map((log) => ({ log, ...classifyLog(log) })).filter((line) => level === "all" || line.important),
    [logs, level]
  );

  useLayoutEffect(() => {
    if (following && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines, open, following]);

  function handleScroll(e) {
    const { scrollTop, scrollHeight, clientHeight } = e.currentTarget;
    const atBottom = scrollHeight - scrollTop - clientHeight < BOTTOM_TOLERANCE_PX;
    // Yalnız yukarı hareket takibi bırakır: hızlı log akışında gecikmeli gelen
    // kaydırma olayı "kullanıcı yukarı çıktı" sanılmamalı.
    if (atBottom) setFollowing(true);
    else if (scrollTop < lastScrollTop.current) setFollowing(false);
    lastScrollTop.current = scrollTop;
  }

  function toggleOpen() {
    localStorage.setItem(OPEN_KEY, String(!open));
    setOpenPreference(!open);
    setFollowing(true);
  }

  function changeLevel(next) {
    localStorage.setItem(LEVEL_KEY, next);
    setLevel(next);
    setFollowing(true);
  }

  const body = (
    <TabPanel
      id={TABS_ID}
      active={level}
      ref={scrollRef}
      tabIndex={0}
      onScroll={handleScroll}
      className={cx(
        "overflow-y-auto border-t border-line bg-inset p-4 font-mono text-xs -outline-offset-2",
        fill ? "min-h-0 flex-1" : "h-40 max-h-[20vh]"
      )}
    >
      {logs.length === 0 && <p className="text-muted">{t("terminalEmpty")}</p>}
      {lines.map(({ log, tone }, i) => (
        <div
          key={i}
          className={cx(
            "mb-1 flex items-start gap-2 animate-fade-in",
            tone === "confirmed" && "border-l-2 border-critical bg-critical/10 py-1 pl-2"
          )}
        >
          <span className={cx("shrink-0", tone === "confirmed" ? "text-secondary" : "text-muted")}>[{log.timestamp}]</span>
          <span className={cx("break-all", TONE_CLASSES[tone])}>{getText(log, t, format)}</span>
        </div>
      ))}
    </TabPanel>
  );

  return (
    <section
      id={id}
      tabIndex={-1}
      aria-label={t("terminal")}
      className={cx(
        "relative flex flex-col overflow-hidden rounded-lg border border-line bg-surface shadow-panel",
        fill ? "h-full" : "mx-6 mb-4 mt-3 shrink-0"
      )}
    >
      {/* Görünüm sekmeleri solda durur: sağ alttaki bildirim kartları onları örtmesin */}
      <div className="flex h-10 shrink-0 items-center gap-3">
        {fill ? (
          <h2 className="px-4 text-xs font-semibold tracking-wide text-secondary">{t("terminal")}</h2>
        ) : (
          <button
            type="button"
            aria-expanded={open}
            onClick={toggleOpen}
            className="flex h-full items-center gap-2 rounded-md px-4 text-xs font-semibold tracking-wide text-secondary transition-colors -outline-offset-2 hover:text-fg"
          >
            <ChevronDown size={16} aria-hidden="true" className={cx("transition-transform", !open && "-rotate-90")} />
            {t("terminal")}
          </button>
        )}
        {open && (
          <Tabs
            id={TABS_ID}
            label={t("terminalLevel")}
            active={level}
            onChange={changeLevel}
            tabs={[
              { id: "important", label: t("levelImportant") },
              { id: "all", label: t("filterAll") },
            ]}
          />
        )}
      </div>

      {/* Mobil (fill) her zaman açık; masaüstünde yükseklik yumuşak açılıp kapanır */}
      {fill ? (
        body
      ) : (
        <AnimatePresence initial={false}>
          {open && (
            <motion.div
              key="terminal-body"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: DUR.base, ease: EASE.standard }}
              className="flex min-h-0 flex-col overflow-hidden"
            >
              {body}
            </motion.div>
          )}
        </AnimatePresence>
      )}

      <AnimatePresence>
        {open && !following && (
          <motion.div
            initial={{ opacity: 0, y: 6, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 6, x: "-50%" }}
            transition={{ duration: DUR.micro, ease: EASE.out }}
            className="absolute bottom-3 left-1/2"
          >
            <Button
              size="sm"
              icon={ArrowDown}
              onClick={() => {
                setFollowing(true);
                scrollRef.current.focus();
              }}
              className="shadow-xl"
            >
              {t("scrollToBottom")}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
