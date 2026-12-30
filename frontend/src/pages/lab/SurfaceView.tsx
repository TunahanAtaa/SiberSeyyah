/** Saldırı yüzeyi: aynı adresler ağaç (harita) ya da aranabilir liste olarak. */

import { FileText, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import cx from "../../lib/cx.ts";
import type { FindingItem } from "../../scan/findings.ts";
import type { ScanState } from "../../scan/state.ts";
import { buildSurfaceRows, buildSurfaceTree, type SurfaceNode, type SurfaceRow } from "../../scan/surface.ts";
import CopyButton from "../../ui/CopyButton.tsx";
import Mark from "../../ui/Mark.tsx";
import MethodTag from "../../ui/MethodTag.tsx";
import { LEVEL_STYLE } from "../../ui/levelStyle.ts";
import { SoundingIcon } from "../../ui/Severity.tsx";
import Tabs, { TabPanel } from "../../ui/Tabs.tsx";

type OnShow = (path: string) => void;

/** items önem sırasında geldiği için ilki en ağır bulgudur. */
function FindingsButton({ items, path, onShow }: { items: FindingItem[]; path: string; onShow: OnShow }) {
  const { t } = usePreferences();
  const worst = items[0];
  if (!worst) return null;
  return (
    <button
      type="button"
      onClick={() => onShow(path)}
      aria-label={`${t("findingsCount", { n: items.length })}, ${t(LEVEL_STYLE[worst.level].label)}. ${t("showFindings", { path })}`}
      className={cx("inline-flex h-8 items-center gap-1.5 rounded px-2 text-sm font-bold transition-colors hover:bg-raised", LEVEL_STYLE[worst.level].text)}
    >
      <SoundingIcon level={worst.level} />
      <span className="tabular">{items.length}</span>
    </button>
  );
}

function getPathOf(items: FindingItem[]): string {
  const url = items[0]?.result.target.url ?? "";
  return URL.canParse(url) ? new URL(url).pathname : url;
}

function TreeNode({ node, isRoot, onShow }: { node: SurfaceNode; isRoot?: boolean; onShow: OnShow }) {
  const { t } = usePreferences();
  const worst = node.items[0];
  return (
    <li
      className={cx(
        "relative flex items-start max-md:flex-col",
        // Bağlantı çizgileri: dikey hat kardeşler arasında, yatay hat düğüme.
        // Dar ekranda dallar sağa değil aşağı açılır; ilk kardeşin hattı üstteki düğüme uzanır
        !isRoot &&
          "pl-4 before:absolute before:left-0 before:top-0 before:w-px before:bg-control before:content-[''] max-md:first:before:-top-3 md:first:before:top-[18px] last:before:h-[18px] [&:not(:last-child)]:before:bottom-0 max-md:only:before:h-[30px] md:only:before:hidden after:absolute after:left-0 after:top-[18px] after:h-px after:w-4 after:bg-control md:pl-8 md:after:w-8",
      )}
    >
      <div className={cx("relative flex h-9 shrink-0 items-center gap-2 whitespace-nowrap", isRoot && "font-bold")}>
        {isRoot ? (
          <Mark size={20} className="text-action" />
        ) : (
          <span
            aria-hidden="true"
            className={cx("h-2.5 w-2.5 rounded-full border-2", worst ? cx("border-current bg-current", LEVEL_STYLE[worst.level].text) : "border-control bg-bg")}
          />
        )}
        <span className="font-mono text-xs">{isRoot ? node.label : `/${node.label}`}</span>
        {node.isPage && <FileText size={14} role="img" aria-label={t("surfacePage")} className="text-muted" />}
        {node.methods.map((method) => <MethodTag key={method} method={method} />)}
        <FindingsButton items={node.items} path={getPathOf(node.items)} onShow={onShow} />
      </div>
      {node.children.length > 0 && (
        <div className={cx("flex", isRoot ? "max-md:ml-2.5" : "max-md:ml-1")}>
          <span aria-hidden="true" className="ml-2 mt-[18px] h-px w-6 bg-control max-md:hidden" />
          <ul>{node.children.map((child) => <TreeNode key={child.id} node={child} onShow={onShow} />)}</ul>
        </div>
      )}
    </li>
  );
}

function SurfaceMap({ rows, onShow }: { rows: SurfaceRow[]; onShow: OnShow }) {
  const tree = useMemo(() => buildSurfaceTree(rows), [rows]);
  return (
    <div tabIndex={0} className="h-full overflow-auto p-5 -outline-offset-2">
      <ul className="w-max space-y-8 pr-6">
        {tree.map((node) => <TreeNode key={node.id} node={node} isRoot onShow={onShow} />)}
      </ul>
    </div>
  );
}

function SurfaceList({ rows, onShow }: { rows: SurfaceRow[]; onShow: OnShow }) {
  const { t } = usePreferences();
  const [search, setSearch] = useState("");
  const query = search.trim().toLowerCase();
  const visible = rows.filter(({ method, url }) => `${method ?? t("surfacePage")} ${url}`.toLowerCase().includes(query));

  return (
    <div className="h-full overflow-y-auto">
      <div className="relative max-w-xl px-4 pt-4">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-7 top-7 text-muted" />
        <input
          type="search"
          className="field h-10 pl-9"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={t("surfaceSearch")}
          aria-label={t("surfaceSearch")}
        />
      </div>
      {visible.length === 0 ? (
        <p className="px-4 py-10 text-base text-secondary">{t("surfaceNoMatch")}</p>
      ) : (
        <table className="mt-3 w-full table-fixed text-left">
          <thead>
            <tr className="border-b border-line text-sm text-muted">
              <th scope="col" className="w-20 py-2 pl-4 font-semibold">{t("colMethod")}</th>
              <th scope="col" className="py-2 font-semibold">{t("colAddress")}</th>
              <th scope="col" className="w-20 py-2 font-semibold">{t("colFindings")}</th>
              <th scope="col" className="w-36 max-md:hidden"><span className="sr-only">{t("copyAddress")}</span></th>
            </tr>
          </thead>
          <tbody>
            {visible.map(({ id, method, url, items }) => (
              <tr key={id} className="h-12 border-b border-line transition-colors hover:bg-surface">
                <td className="pl-4">{method ? <MethodTag method={method} /> : <span className="text-sm text-muted">{t("surfacePage")}</span>}</td>
                <td className="py-2 pr-4 font-mono text-xs [overflow-wrap:anywhere]">{url}</td>
                <td><FindingsButton items={items} path={getPathOf(items)} onShow={onShow} /></td>
                <td className="max-md:hidden"><CopyButton text={url} label={t("copy")} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default function SurfaceView({ scan, items, onShow }: { scan: ScanState; items: FindingItem[]; onShow: OnShow }) {
  const { t } = usePreferences();
  const [view, setView] = useState<"map" | "list">("map");
  const { pages, endpoints } = scan;
  const rows = useMemo(() => buildSurfaceRows(pages.map(({ url }) => url), endpoints, items), [pages, endpoints, items]);

  if (rows.length === 0) {
    return <p className="max-w-md px-4 py-10 text-base text-secondary">{t(scan.status === "scanning" ? "surfaceEmpty" : "surfaceNone")}</p>;
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <p className="text-sm text-secondary">
          {t("pagesCount", { n: rows.filter((row) => row.method === null).length })}, {t("endpointsCount", { n: endpoints.length })}
        </p>
        <Tabs
          name="surface"
          label={t("surfaceView")}
          variant="segment"
          active={view}
          onChange={setView}
          items={[
            { id: "map", label: t("surfaceMap") },
            { id: "list", label: t("surfaceList") },
          ]}
        />
      </div>
      <TabPanel name="surface" active={view} className="min-h-0 flex-1">
        {view === "map" ? <SurfaceMap rows={rows} onShow={onShow} /> : <SurfaceList rows={rows} onShow={onShow} />}
      </TabPanel>
    </div>
  );
}
