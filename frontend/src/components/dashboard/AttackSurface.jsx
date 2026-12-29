/**
 * components/dashboard/AttackSurface.jsx
 * ----------------------------------------
 * Saldırı yüzeyi paneli: Liste + Harita tab'ı, endpoint listesi, expand/collapse.
 */

import { useState } from "react";
import { ChevronRight, Maximize2, Minimize2, Network } from "lucide-react";
import AttackGraph from "./AttackGraph";
import { MethodBadge } from "../ui/Badge";
import IconButton from "../ui/IconButton";
import Panel from "../ui/Panel";
import Tabs, { TabPanel } from "../ui/Tabs";

const TABS_ID = "attack-surface";
const ROW_CLASS = "flex w-full items-center gap-3 rounded-sm px-2 py-1 text-left";

function EndpointRow({ endpoint, onSelect }) {
  const content = (
    <>
      <MethodBadge method={endpoint.method} />
      <span className="flex-1 truncate text-secondary" title={endpoint.url}>{endpoint.url}</span>
    </>
  );

  if (!onSelect) return <div className={ROW_CLASS}>{content}</div>;
  return (
    <button type="button" className={`${ROW_CLASS} hover:bg-line`} onClick={() => onSelect(endpoint)}>
      {content}
      <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-muted" />
    </button>
  );
}

export default function AttackSurface({ endpoints, rootUrl, t, onSelectEndpoint }) {
  const [activeTab, setActiveTab] = useState("list");
  const [isExpanded, setIsExpanded] = useState(false);

  const countLabel = (t("endpointCount") || "{n} öge").replace("{n}", endpoints.length);

  return (
    <Panel
      icon={Network}
      title={t("attackSurfaceTitle")}
      className={isExpanded && "panel-expanded"}
      actions={
        <>
          <span className="font-mono text-xs text-muted">{countLabel}</span>
          <Tabs
            id={TABS_ID}
            label={t("attackSurfaceTitle")}
            active={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: "list", label: t("tabList") },
              { id: "graph", label: t("tabGraph") },
            ]}
          />
          <IconButton
            icon={isExpanded ? Minimize2 : Maximize2}
            size="sm"
            label={isExpanded ? t("collapsePanel") : t("expandPanel")}
            onClick={() => setIsExpanded((prev) => !prev)}
          />
        </>
      }
    >
      <TabPanel id={TABS_ID} active={activeTab} className="min-h-0 flex-1 bg-inset">
        {activeTab === "list" ? (
          <div className="h-full overflow-y-auto p-4 font-mono text-xs">
            {endpoints.map((ep, i) => (
              <EndpointRow key={i} endpoint={ep} onSelect={onSelectEndpoint} />
            ))}
          </div>
        ) : (
          <AttackGraph endpoints={endpoints} rootUrl={rootUrl} visible t={t} />
        )}
      </TabPanel>
    </Panel>
  );
}
