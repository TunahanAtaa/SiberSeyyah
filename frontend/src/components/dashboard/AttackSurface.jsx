/**
 * components/dashboard/AttackSurface.jsx
 * ----------------------------------------
 * Saldırı yüzeyi sekmesi: keşfedilen endpoint'ler, liste veya harita olarak.
 * Listede bir satıra basmak adresini kopyalar.
 */

import { useState } from "react";
import { Check, Copy, X } from "lucide-react";
import AttackGraph from "./AttackGraph";
import { MethodBadge } from "../ui/Badge";
import Tabs, { TabPanel } from "../ui/Tabs";
import useCopy from "../../hooks/useCopy";
import useRovingList from "../../hooks/useRovingList";

const TABS_ID = "attack-surface";

const COPY_ICONS = { idle: Copy, copied: Check, failed: X };

function EndpointList({ endpoints, t }) {
  const { status, text, copy } = useCopy();
  const { onKeyDown, getRowProps } = useRovingList(endpoints.map((_, i) => `endpoint-${i}`));

  return (
    <>
      <p role="status" className="sr-only">
        {status !== "idle" && t(status === "copied" ? "copied" : "copyFailed")}
      </p>
      <ul onKeyDown={onKeyDown} className="h-full overflow-y-auto p-3 font-mono text-xs">
        {endpoints.map((ep, i) => {
          const Icon = COPY_ICONS[text === ep.url ? status : "idle"];
          return (
            <li key={i}>
              <button
                type="button"
                title={`${t("copyAddress")}: ${ep.url}`}
                onClick={() => copy(ep.url)}
                className="group flex w-full items-center gap-3 rounded-sm px-1 py-1 text-left transition-colors -outline-offset-2 hover:bg-line"
                {...getRowProps(`endpoint-${i}`)}
              >
                <MethodBadge method={ep.method} />
                <span className="min-w-0 flex-1 truncate text-secondary group-hover:text-fg">{ep.url}</span>
                <Icon size={16} aria-hidden="true" className="shrink-0 text-muted" />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

export default function AttackSurface({ endpoints, rootUrl, t, format }) {
  const [view, setView] = useState("list");

  function showList() {
    setView("list");
    document.getElementById(`${TABS_ID}-tab-list`)?.focus();
  }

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
          <EndpointList endpoints={endpoints} t={t} />
        ) : (
          <AttackGraph endpoints={endpoints} rootUrl={rootUrl} visible onShowList={showList} t={t} />
        )}
      </TabPanel>
    </div>
  );
}
