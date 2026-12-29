/**
 * components/ui/Badge.jsx
 * -----------------------
 * SeverityBadge: seviye adı her zaman yazılır; çubuk sayısı ikinci ipucudur.
 * UntestedBadge: severity DEĞİL, "sonuç bilinmiyor" durumudur (kesik çerçeve).
 * MethodBadge:   HTTP metodu.
 * StatusBadge:   tarama durumu.
 */

import cx from "../../utils/cx";

const BASE = "inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-sm border px-2 text-xs font-semibold leading-5";

const LARGE = "!px-3 !py-1 !text-base";

const SEVERITIES = {
  critical: { labelKey: "sevCritical", bars: 4, className: "border-critical-fill bg-critical-fill text-white" },
  high: { labelKey: "sevHigh", bars: 3, className: "border-high text-high" },
  medium: { labelKey: "sevMedium", bars: 2, className: "border-medium text-medium" },
  low: { labelKey: "sevLow", bars: 1, className: "border-low text-low" },
  info: { labelKey: "sevInfo", bars: 0, className: "border-info text-info" },
  unclassified: { labelKey: "sevUnclassified", bars: 0, className: "border-control text-secondary" },
};

function Bars({ count }) {
  return (
    <span aria-hidden="true" className="flex items-end gap-px">
      {[1, 2, 3, 4].map((n) => (
        <span
          key={n}
          className={cx("w-[3px] bg-current", n > count && "opacity-30")}
          style={{ height: 2 + n * 2 }}
        />
      ))}
    </span>
  );
}

/** severity null/undefined = bulgu yok → rozet de yok. */
export function SeverityBadge({ severity, size, t }) {
  if (!severity) return null;
  const level = SEVERITIES[severity] || SEVERITIES.unclassified;
  return (
    <span className={cx(BASE, level.className, size === "lg" && LARGE)}>
      {level.bars > 0 && <Bars count={level.bars} />}
      {t(level.labelKey)}
    </span>
  );
}

export function UntestedBadge({ size, t }) {
  return (
    <span className={cx(BASE, "border-dashed border-control text-secondary", size === "lg" && LARGE)}>
      <span aria-hidden="true">?</span>
      {t("untestedBadge")}
    </span>
  );
}

export function MethodBadge({ method }) {
  const readsOnly = method === "GET";
  return (
    <span
      className={cx(
        BASE,
        "min-w-16 justify-center font-mono",
        readsOnly ? "border-line text-secondary" : "border-control bg-surface text-fg"
      )}
    >
      {method}
    </span>
  );
}

const STATUS_TONES = {
  neutral: "border-line text-secondary",
  active: "border-accent-text text-accent-text",
  success: "border-success text-success",
  danger: "border-critical text-critical",
};

export function StatusBadge({ tone = "neutral", children }) {
  return (
    <span className={cx(BASE, STATUS_TONES[tone])}>
      <span
        aria-hidden="true"
        className={cx("h-2 w-2 rounded-full bg-current", tone === "active" && "animate-pulse-soft")}
      />
      {children}
    </span>
  );
}
