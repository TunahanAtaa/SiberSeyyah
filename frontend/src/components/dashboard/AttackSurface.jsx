/**
 * components/dashboard/AttackSurface.jsx
 * ----------------------------------------
 * Saldırı yüzeyi paneli: Liste + Harita tab'ı, endpoint listesi, expand/collapse.
 */

import React, { useState } from "react";
import { Network, Maximize2, Minimize2 } from "lucide-react";
import AttackGraph from "./AttackGraph";

function getBadgeClass(method) {
  switch (method) {
    case "POST": return "badge-post";
    case "GET": return "badge-get";
    case "PUT": return "badge-put";
    case "WS": return "badge-ws";
    default: return "badge-default";
  }
}

export default function AttackSurface({ endpoints, rootUrl, t, onSelectEndpoint }) {
  const [activeTab, setActiveTab] = useState("list");
  const [isExpanded, setIsExpanded] = useState(false);

  const countLabel = (t("endpointCount") || "{n} öge").replace("{n}", endpoints.length);

  return (
    <div className={`glass-panel flex flex-col overflow-hidden ${isExpanded ? "panel-expanded" : ""}`} id="attack-surface-panel">
      <div className="glass-header px-5 py-3.5 flex items-center justify-between shrink-0">
        {/* Sol: ikon + başlık */}
        <div className="flex items-center gap-2.5">
          <Network size={16} className="text-slate-400" />
          <h2 className="text-xs font-semibold text-slate-300 uppercase tracking-wide">
            <span key={t("attackSurfaceTitle")} className="fade-in inline-block">{t("attackSurfaceTitle")}</span>
          </h2>
        </div>
        {/* Sağ: badge + tabs + expand */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-slate-400 font-mono font-medium px-2 py-0.5 bg-panel-inset rounded-lg border-none">{countLabel}</span>

          {/* Tab Toggle */}
          <div className="flex items-center gap-1 ml-1 p-0.5 bg-panel-inset rounded-[10px] border-none">
            <button
              className={`as-tab-btn hover-lift active-press ${activeTab === "list" ? "active" : ""}`}
              onClick={() => setActiveTab("list")}
            >
              <span key={t("tabList")} className="fade-in inline-block">{t("tabList")}</span>
            </button>
            <button
              className={`as-tab-btn hover-lift active-press ${activeTab === "graph" ? "active" : ""}`}
              onClick={() => setActiveTab("graph")}
            >
              <span key={t("tabGraph")} className="fade-in inline-block">{t("tabGraph")}</span>
            </button>
          </div>

          {/* Expand */}
          <button
            className="p-1 rounded-md text-slate-500 hover:text-slate-200 hover:bg-slate-700/50 ml-1 hover-lift active-press"
            onClick={() => setIsExpanded((prev) => !prev)}
            title={isExpanded ? t("collapsePanel") : t("expandPanel")}
          >
            {isExpanded ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 p-0 overflow-hidden relative bg-bginset">
        {/* List View */}
        {activeTab === "list" && (
          <div className="h-full overflow-y-auto p-4 font-mono text-[13px]">
            {endpoints.map((ep, i) => (
              <div
                className={`flex items-center gap-3 py-1.5 px-2 hover:bg-[var(--icon-btn-hover)] rounded group transition-colors ${onSelectEndpoint ? "cursor-pointer" : ""}`}
                key={i}
                onClick={() => onSelectEndpoint && onSelectEndpoint(ep)}
              >
                <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold border w-12 text-center ${getBadgeClass(ep.method)}`}>
                  {ep.method}
                </span>
                <span className="text-slate-300 group-hover:text-slate-50 truncate flex-1" title={ep.url}>
                  {ep.url}
                </span>
                {onSelectEndpoint && (
                  <span className="text-slate-600 group-hover:text-[var(--accent)] opacity-0 group-hover:opacity-100 transition-opacity">►</span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Graph View */}
        {activeTab === "graph" && (
          <div className="h-full">
            <AttackGraph
              endpoints={endpoints}
              rootUrl={rootUrl}
              visible={activeTab === "graph"}
            />
          </div>
        )}
      </div>
    </div>
  );
}
