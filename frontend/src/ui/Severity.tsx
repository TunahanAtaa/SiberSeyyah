import { usePreferences } from "../app/preferences.context.tsx";
import cx from "../lib/cx.ts";
import type { Level } from "../scan/findings.ts";
import { LEVEL_STYLE } from "./levelStyle.ts";

export function SoundingIcon({ level }: { level: Level }) {
  const { depth } = LEVEL_STYLE[level];
  const y = 3 + depth * 3;
  return (
    <svg width="12" height="18" viewBox="0 0 12 18" aria-hidden="true" className="shrink-0">
      <path d="M1 2H11" stroke="currentColor" strokeWidth="1.5" opacity="0.6" />
      {depth === 0 ? (
        <circle cx="6" cy="9" r="2.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 1.5" />
      ) : (
        <>
          <path d={`M6 2V${y}`} stroke="currentColor" strokeWidth="1.5" />
          <circle cx="6" cy={y} r="2.6" fill="currentColor" />
        </>
      )}
    </svg>
  );
}

export function SeverityLabel({ level, className }: { level: Level; className?: string }) {
  const { t } = usePreferences();
  const { label, text } = LEVEL_STYLE[level];
  return (
    <span className={cx("inline-flex items-center gap-1.5 whitespace-nowrap font-semibold", text, className)}>
      <SoundingIcon level={level} />
      {t(label)}
    </span>
  );
}
