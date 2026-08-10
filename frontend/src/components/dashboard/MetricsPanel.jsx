import React from "react";
import { ShieldAlert, ShieldCheck, Activity } from "lucide-react";

export default function MetricsPanel({ scanStatus, sqliResults = [], t }) {
  const isCompleted = scanStatus === "completed";
  const vulnerableFindings = sqliResults.filter(r => r.vulnerable);
  const safeCount = sqliResults.length - vulnerableFindings.length;

  return (
    <div className="glass-panel flex flex-col overflow-hidden">
      <div className="glass-header px-5 py-3.5 flex items-center gap-2.5 shrink-0">
        <Activity size={16} className="text-slate-400" />
        <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
          Bulgular
        </h2>
        {isCompleted && sqliResults.length > 0 && (
          <span className="ml-auto text-[11px] text-slate-500 font-mono">
            {sqliResults.length} hedef test edildi · {vulnerableFindings.length} zafiyet · {safeCount} güvenli
          </span>
        )}
      </div>

      <div className="flex-1 p-5 flex flex-col gap-3 overflow-y-auto bg-bginset light-theme:bg-transparent">
        {!isCompleted && (
          <div className="flex items-center justify-center h-full">
            <p className="text-slate-500 text-sm">Tarama bekleniyor...</p>
          </div>
        )}

        {isCompleted && sqliResults.length === 0 && (
          <div className="flex items-center justify-center h-full">
            <p className="text-slate-500 text-sm">Test edilecek hedef bulunamadı.</p>
          </div>
        )}

        {isCompleted && vulnerableFindings.map((finding, idx) => {
          const target = finding.target;
          const methodLabel = finding.detection_method === "error_based" 
            ? "Hata Tabanlı (Error-based)" 
            : "Mantıksal (Boolean-based)";
          
          let paramLabel;
          try {
            const path = new URL(target.url).pathname;
            paramLabel = `${path} (parametre: ${target.param_name})`;
          } catch {
            paramLabel = `${target.url} (parametre: ${target.param_name})`;
          }

          return (
            <div key={idx} className="bg-panel-inset light-theme:bg-bginset rounded-[16px] p-4 shadow-sm light-theme:border light-theme:border-slate-700">
              <div className="flex items-start gap-3">
                <ShieldAlert size={18} className="text-critical shrink-0 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-semibold text-critical mb-1">
                    SQL Injection — {paramLabel}
                  </h3>
                  <p className="text-[11px] text-slate-400 mb-1">
                    Tespit yöntemi: {methodLabel}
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
                {safeCount} hedefte zafiyet tespit edilmedi (kontrol grubu dahil).
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
