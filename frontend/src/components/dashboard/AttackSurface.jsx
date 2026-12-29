/**
 * components/dashboard/AttackSurface.jsx
 * ----------------------------------------
 * Saldırı yüzeyi sekmesi: keşfedilen endpoint'ler, liste veya harita olarak.
 */

import { useState } from "react";
import AttackGraph from "./AttackGraph";
import { MethodBadge } from "../ui/Badge";
import Tabs, { TabPanel } from "../ui/Tabs";

const TABS_ID = "attack-surface";

export default function AttackSurface({ endpoints, rootUrl, t, format }) {
  const [view, setView] = useState("list");

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between gap-4 border-b border-line px-4 py-2">
        <span className="font-mono text-xs text-muted">{format("stripEndpoints", { n: endpoints.length })}</span>
        <Tabs
          id={TABS_ID}
          label={t("attackSurfaceTitle")}
          active={view}
          onChange={setView}
          tabs={[
            { id: "list", label: t("tabList") },
            { id: "graph", label: t("tabGraph") },
          ]}
        />
      </div>
      <TabPanel id={TABS_ID} active={view} className="min-h-0 flex-1">
        {view === "list" ? (
          <ul className="h-full overflow-y-auto p-3 font-mono text-xs">
            {endpoints.map((ep, i) => (
              <li key={i} className="flex items-center gap-3 px-1 py-1">
                <MethodBadge method={ep.method} />
                <span className="min-w-0 flex-1 truncate text-secondary" title={ep.url}>{ep.url}</span>
              </li>
            ))}
          </ul>
        ) : (
          <AttackGraph endpoints={endpoints} rootUrl={rootUrl} visible t={t} />
        )}
      </TabPanel>
    </div>
  );
}
