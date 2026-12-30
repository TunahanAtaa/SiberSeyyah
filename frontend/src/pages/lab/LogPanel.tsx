/**
 * Motorun günlüğü. docked: masaüstünde altta açılıp kapanır, kapalıyken son
 * satırı gösterir. Aksi halde (mobil sekme) bulunduğu alanı doldurur.
 */

import { ArrowDown, ChevronDown } from "lucide-react";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import { getLogText } from "../../i18n/logText.ts";
import cx from "../../lib/cx.ts";
import { classifyLog, type LogEntry } from "../../scan/logs.ts";
import Button, { IconButton } from "../../ui/Button.tsx";
import CopyButton from "../../ui/CopyButton.tsx";
import LogLine from "../../ui/LogLine.tsx";
import Tabs, { TabPanel } from "../../ui/Tabs.tsx";

const OPEN_KEY = "siberseyyah-terminal-open";
const LEVEL_KEY = "siberseyyah-terminal-level";
const BOTTOM_TOLERANCE_PX = 24;

type LogLevel = "important" | "all";

interface Props {
  logs: LogEntry[];
  docked?: boolean;
  /** Sorunsuz biten taramada günlük kendiliğinden kapanır; yer kanıta kalır. */
  finished?: boolean;
}

export default function LogPanel({ logs, docked, finished }: Props) {
  const { t, lang } = usePreferences();
  // null: kullanıcı bu taramada henüz dokunmadı
  const [choice, setChoice] = useState<boolean | null>(null);
  const open = choice ?? (!finished && localStorage.getItem(OPEN_KEY) !== "false");
  const [level, setLevel] = useState<LogLevel>(() => (localStorage.getItem(LEVEL_KEY) === "all" ? "all" : "important"));
  // Kullanıcı yukarı kaydırınca false olur; yeni satırlar görünümü artık oynatmaz
  const [following, setFollowing] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const lastTop = useRef(0);

  const lines = useMemo(() => (level === "all" ? logs : logs.filter((log) => classifyLog(log).important)), [logs, level]);
  const last = lines.at(-1);

  useLayoutEffect(() => {
    if (following && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [lines, following, open]);

  function onScroll() {
    const box = scrollRef.current;
    if (!box) return;
    if (box.scrollHeight - box.scrollTop - box.clientHeight < BOTTOM_TOLERANCE_PX) setFollowing(true);
    else if (box.scrollTop < lastTop.current) setFollowing(false);
    lastTop.current = box.scrollTop;
  }

  function toggle() {
    // Biten taramada günlüğe bakmak sonraki taramaların tercihini değiştirmez
    if (!finished) localStorage.setItem(OPEN_KEY, String(!open));
    setChoice(!open);
  }

  function changeLevel(next: LogLevel) {
    localStorage.setItem(LEVEL_KEY, next);
    setLevel(next);
    setFollowing(true);
  }

  const expanded = !docked || open;

  return (
    <section aria-label={t("viewLog")} className={cx("bg-bg", docked ? "shrink-0 border-t border-line" : "flex h-full flex-col")}>
      <div className="flex min-h-12 shrink-0 items-center gap-3 border-b border-line bg-surface px-4">
        {docked && (
          <>
            <IconButton
              icon={ChevronDown}
              label={t(open ? "logCollapse" : "logExpand")}
              aria-expanded={open}
              onClick={toggle}
              className={cx("-ml-3 [&>svg]:transition-transform [&>svg]:duration-slow", !open && "[&>svg]:rotate-180")}
            />
            <h2 className="text-sm font-semibold">{t("viewLog")}</h2>
          </>
        )}
        {expanded ? (
          <>
            <Tabs
              name="log"
              label={t("logLevel")}
              variant="segment"
              active={level}
              onChange={changeLevel}
              items={[
                { id: "important", label: t("logImportant") },
                { id: "all", label: t("logAll") },
              ]}
            />
            <span className="tabular text-sm text-muted">{t("logLines", { n: lines.length })}</span>
            {lines.length > 0 && (
              <span className="ml-auto max-sm:hidden">
                <CopyButton text={lines.map((log) => `${log.clock} ${getLogText(lang, log)}`).join("\n")} label={t("logCopy")} />
              </span>
            )}
          </>
        ) : (
          last && <div className="min-w-0 flex-1"><LogLine log={last} truncate /></div>
        )}
      </div>

      <div className={cx(docked ? "collapsible" : "min-h-0 flex-1")} data-open={docked ? open : undefined}>
        <TabPanel name="log" active={level} className={cx("relative", !docked && "h-full")}>
          <div
            ref={scrollRef}
            tabIndex={0}
            aria-label={t("viewLog")}
            role="log"
            aria-live="off"
            onScroll={onScroll}
            className={cx("space-y-1 overflow-y-auto px-4 py-3 -outline-offset-2", docked ? "h-[18vh] min-h-32" : "h-full")}
          >
            {lines.length === 0 && <p className="text-sm text-muted">{t("logEmpty")}</p>}
            {lines.map((log, index) => <LogLine key={index} log={log} />)}
          </div>
          {!following && (
            <Button variant="primary" size="sm" icon={ArrowDown} onClick={() => setFollowing(true)} className="absolute bottom-3 right-5 animate-enter">
              {t("logFollow")}
            </Button>
          )}
        </TabPanel>
      </div>
    </section>
  );
}
