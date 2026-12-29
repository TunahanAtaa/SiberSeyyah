/**
 * components/dashboard/MetricsPanel.jsx
 * --------------------------------------
 * Bulgular paneli: SQLi ve XSS testlerinden gelen doğrulanmış zafiyetleri
 * ve kontrol grubu sonuçlarını gösterir.
 */

import React from "react";
import { ShieldAlert, ShieldCheck, ShieldQuestion, Activity } from "lucide-react";
import isUntested from "../../utils/isUntested";

const METHOD_KEYS = {
  error_based: "methodErrorBased",
  boolean_based: "methodBooleanBased",
  auth_bypass: "methodAuthBypass",
  dom_execution: "methodDomExecution",
};

function getMethodLabel(method, t) {
  if (!method) return t("unknown");
  return METHOD_KEYS[method] ? t(METHOD_KEYS[method]) : method;
}

function getTargetLabel(target) {
  try {
    const path = new URL(target.url).pathname;
    return `${path} (parametre: ${target.param_name})`;
  } catch {
    return `${target.url} (parametre: ${target.param_name})`;
  }
}

const INCOMPLETE_BODY_KEYS = {
  stopped: "scanStoppedBody",
  failed: "scanFailedBody",
  disconnected: "scanDisconnectedBody",
};

export default function MetricsPanel({ scanStatus, sqliResults = [], xssResults = [], t, format }) {
  const isCompleted = scanStatus === "completed";
  // Durdurma/hata/kopma: o ana kadar gelen bulgular eksik uyarısıyla gösterilir
  const isIncomplete = scanStatus in INCOMPLETE_BODY_KEYS;

  const sqliVulnerable = sqliResults.filter(r => r.vulnerable).map(r => ({ ...r, _kind: t("sqliKind") }));
  const xssVulnerable = xssResults.filter(r => r.vulnerable).map(r => ({ ...r, _kind: t("xssKind") }));
  const allVulnerable = [...sqliVulnerable, ...xssVulnerable];

  const totalTargets = sqliResults.length + xssResults.length;
  const untestedCount = [...sqliResults, ...xssResults].filter(isUntested).length;
  const totalTested = totalTargets - untestedCount;
  const safeCount = totalTested - allVulnerable.length;

  return (
    <div className="glass-panel flex flex-col overflow-hidden">
      <div className="glass-header px-5 py-3.5 flex items-center gap-2.5 shrink-0">
        <Activity size={16} className="text-slate-400" />
        <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
          <span key={t("findingsTitle")} className="fade-in inline-block">{t("findingsTitle")}</span>
        </h2>
        {isCompleted && totalTargets > 0 && (
          <span className="ml-auto text-[11px] text-slate-500 font-mono">
            {format("metricsSummary", { total: totalTested, vulns: allVulnerable.length, safe: safeCount })}
            {untestedCount > 0 && ` · ${format("untestedSummary", { count: untestedCount })}`}
          </span>
        )}
      </div>

      <div className="flex-1 p-5 flex flex-col gap-3 overflow-y-auto bg-bginset light-theme:bg-transparent">
        {isIncomplete && (
          <p role="alert" className={`text-sm ${scanStatus === "stopped" ? "text-slate-400" : "text-critical"}`}>
            {t(INCOMPLETE_BODY_KEYS[scanStatus])}
          </p>
        )}

        {isIncomplete && allVulnerable.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-center">
            <p className="text-slate-500 text-sm">{t("incompleteNoFindings")}</p>
          </div>
        )}

        {!isCompleted && !isIncomplete && (
          <div className="flex items-center justify-center h-full">
            <p className="text-slate-500 text-sm">{t("waitingForScan")}</p>
          </div>
        )}

        {isCompleted && totalTargets === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-slate-500 text-sm">{t("noTargetsFound")}</p>
          </div>
        )}

        {(isCompleted || isIncomplete) && allVulnerable.map((finding, idx) => {
          const target = finding.target;
          const methodLabel = getMethodLabel(finding.detection_method, t);
          const paramLabel = getTargetLabel(target);

          return (
            <div key={idx} className="bg-panel-inset light-theme:bg-bginset rounded-[16px] p-4 shadow-sm light-theme:border light-theme:border-slate-700">
              <div className="flex items-start gap-3">
                <ShieldAlert size={18} className="text-critical shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-critical mb-1">
                    {finding._kind} — {paramLabel}
                  </h3>
                  <p className="text-[11px] text-slate-400 mb-1">
                    {format("detectionMethod", { method: methodLabel })}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono break-all">
                    {finding.evidence}
                  </p>
                </div>
              </div>
            </div>
          );
        })}

        {isCompleted && safeCount > 0 && (
          <div className="bg-panel-inset light-theme:bg-bginset rounded-[16px] p-4 shadow-sm light-theme:border light-theme:border-slate-700 opacity-70">
            <div className="flex items-center gap-3">
              <ShieldCheck size={18} className="text-emerald-500 shrink-0" />
              <p className="text-[12px] text-slate-400">
                {format("safeTargetsCount", { count: safeCount })}
              </p>
            </div>
          </div>
        )}

        {(isCompleted || isIncomplete) && untestedCount > 0 && (
          <div className="bg-panel-inset light-theme:bg-bginset rounded-[16px] p-4 shadow-sm light-theme:border light-theme:border-slate-700 opacity-70">
            <div className="flex items-center gap-3">
              <ShieldQuestion size={18} className="text-amber-500 shrink-0" />
              <p className="text-[12px] text-slate-400">
                {format("untestedTargetsCount", { count: untestedCount })}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}