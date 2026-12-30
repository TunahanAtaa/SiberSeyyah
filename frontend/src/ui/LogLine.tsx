import { usePreferences } from "../app/preferences.context.tsx";
import { getLogText } from "../i18n/logText.ts";
import cx from "../lib/cx.ts";
import { classifyLog, splitTag, type LogEntry, type LogTone } from "../scan/logs.ts";

const TONES: Record<LogTone, string> = {
  confirmed: "font-bold text-critical",
  error: "text-critical",
  muted: "text-muted",
  normal: "text-secondary",
};

export default function LogLine({ log, truncate }: { log: LogEntry; truncate?: boolean }) {
  const { lang } = usePreferences();
  const { tag, body } = splitTag(getLogText(lang, log));
  return (
    <p className={cx("flex gap-3 font-mono text-xs", TONES[classifyLog(log).tone])}>
      <span className="tabular shrink-0 text-muted">{log.clock}</span>
      <span className={cx("min-w-0", truncate ? "truncate" : "[overflow-wrap:anywhere]")}>
        {tag && <span className="mr-2 font-bold">{tag}</span>}
        {body}
      </span>
    </p>
  );
}
