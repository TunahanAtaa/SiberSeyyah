/**
 * components/dashboard/MetricsPanel.jsx
 * --------------------------------------
 * Bulgular paneli: SQLi ve XSS testlerinden gelen doğrulanmış zafiyetleri
 * tarama sürerken tek tek, kontrol grubu sonuçlarını tarama sonunda gösterir.
 */

import { Activity, ShieldAlert, ShieldCheck } from "lucide-react";
import { SeverityBadge, UntestedBadge } from "../ui/Badge";
import EmptyState from "../ui/EmptyState";
import Panel from "../ui/Panel";
import { findingKey } from "../../utils/findings";
import isUntested from "../../utils/isUntested";

const METHOD_KEYS = {
  error_based: "methodErrorBased",
  boolean_based: "methodBooleanBased",
  union_based: "methodUnionBased",
  auth_bypass: "methodAuthBypass",
  dom_execution: "methodDomExecution",
  dom_execution_reflected: "methodDomReflected",
  dom_execution_stored: "methodDomStored",
};

const INCOMPLETE_BODY_KEYS = {
  stopped: "scanStoppedBody",
  failed: "scanFailedBody",
  disconnected: "scanDisconnectedBody",
};

function getMethodLabel(method, t) {
  if (!method) return t("unknown");
  return METHOD_KEYS[method] ? t(METHOD_KEYS[method]) : method;
}

/** Sorgu ve hash dahildir: /r ile /r?q=test ayrı bulgudur, ayırt edilebilmeli. */
function getTargetPath(url) {
  try {
    const { pathname, search, hash } = new URL(url);
    return pathname + search + hash;
  } catch {
    return url;
  }
}

const CARD_CLASS = "rounded-md border border-line bg-surface p-4";

function FindingCard({ kind, finding, t, format }) {
  const { target } = finding;
  return (
    <li className={`${CARD_CLASS} flex animate-fade-in items-start gap-3`}>
      <ShieldAlert size={20} aria-hidden="true" className="shrink-0 text-critical" />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={finding.severity} t={t} />
          <h3 className="text-sm font-semibold text-fg">{kind}</h3>
        </div>
        <p className="mt-2 break-all font-mono text-xs text-fg">
          {getTargetPath(target.url)}{" "}
          <span className="text-secondary">({t("paramLabel")}: {target.param_name})</span>
        </p>
        <p className="mt-1 text-xs text-secondary">
          {format("detectionMethod", { method: getMethodLabel(finding.detection_method, t) })}
        </p>
        <p className="mt-1 break-all font-mono text-xs text-muted">{finding.evidence}</p>
      </div>
    </li>
  );
}

export default function MetricsPanel({ scanStatus, sqliResults = [], xssResults = [], t, format }) {
  const isCompleted = scanStatus === "completed";
  const isScanning = scanStatus === "scanning";
  // Durdurma/hata/kopma: o ana kadar gelen bulgular eksik uyarısıyla gösterilir
  const isIncomplete = scanStatus in INCOMPLETE_BODY_KEYS;

  const findings = [
    ...sqliResults.map((finding) => ({ finding, category: "sqli", kind: t("sqliKind") })),
    ...xssResults.map((finding) => ({ finding, category: "xss", kind: t("xssKind") })),
  ].filter(({ finding }) => finding.vulnerable);

  const totalTargets = sqliResults.length + xssResults.length;
  const untestedCount = [...sqliResults, ...xssResults].filter(isUntested).length;
  const totalTested = totalTargets - untestedCount;
  const safeCount = totalTested - findings.length;

  let emptyText = null;
  if (isIncomplete && findings.length === 0) emptyText = t("incompleteNoFindings");
  else if (isCompleted && totalTargets === 0) emptyText = t("noTargetsFound");
  else if (isScanning && findings.length === 0) emptyText = t("scanRunningNoFindings");
  else if (!isCompleted && !isIncomplete && !isScanning) emptyText = t("waitingForScan");

  return (
    <Panel
      icon={Activity}
      title={t("findingsTitle")}
      actions={
        isCompleted && totalTargets > 0 && (
          <span className="font-mono text-xs text-muted">
            {format("metricsSummary", { total: totalTested, vulns: findings.length, safe: safeCount })}
            {untestedCount > 0 && ` · ${format("untestedSummary", { count: untestedCount })}`}
          </span>
        )
      }
    >
      <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto bg-inset p-4">
        {isIncomplete && (
          <p role="alert" className={`text-sm ${scanStatus === "stopped" ? "text-secondary" : "text-critical"}`}>
            {t(INCOMPLETE_BODY_KEYS[scanStatus])}
          </p>
        )}

        {emptyText && <EmptyState>{emptyText}</EmptyState>}

        {findings.length > 0 && (
          <ul className="flex flex-col gap-3">
            {findings.map(({ finding, category, kind }) => (
              <FindingCard key={findingKey(category, finding)} kind={kind} finding={finding} t={t} format={format} />
            ))}
          </ul>
        )}

        {isCompleted && safeCount > 0 && (
          <div className={`${CARD_CLASS} flex items-center gap-3`}>
            <ShieldCheck size={20} aria-hidden="true" className="shrink-0 text-success" />
            <p className="text-xs text-secondary">{format("safeTargetsCount", { count: safeCount })}</p>
          </div>
        )}

        {(isCompleted || isIncomplete) && untestedCount > 0 && (
          <div className={`${CARD_CLASS} flex flex-wrap items-center gap-3`}>
            <UntestedBadge t={t} />
            <p className="text-xs text-secondary">{format("untestedTargetsCount", { count: untestedCount })}</p>
          </div>
        )}
      </div>
    </Panel>
  );
}
