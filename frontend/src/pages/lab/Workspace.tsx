/** Tarama başladıktan sonraki çalışma alanı. Her taramada yeniden kurulur. */

import { Image as ImageIcon, Flag, ListTree, ScrollText } from "lucide-react";
import { useCallback, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import ErrorBoundary from "../../app/ErrorBoundary.tsx";
import { usePreferences } from "../../app/preferences.context.tsx";
import useMediaQuery, { DESKTOP } from "../../lib/useMediaQuery.ts";
import { buildFindingItems } from "../../scan/findings.ts";
import type { ScanState } from "../../scan/state.ts";
import Tabs, { TabPanel, type TabItem } from "../../ui/Tabs.tsx";
import Track from "../../ui/Track.tsx";
import FindingsView, { type Selection } from "./FindingsView.tsx";
import LogPanel from "./LogPanel.tsx";
import ScanNotes, { AuthNote } from "./ScanNotes.tsx";
import SurfaceView from "./SurfaceView.tsx";

type View = "findings" | "surface" | "preview" | "log";

function PreviewView({ scan }: { scan: ScanState }) {
  const { t } = usePreferences();
  const { screenshot, status } = scan;
  if (!screenshot) {
    return <p className="max-w-md px-4 py-10 text-base text-secondary">{t(status === "scanning" ? "previewEmpty" : "previewNone")}</p>;
  }
  return (
    <figure className="flex h-full flex-col gap-3 p-4">
      <figcaption className="text-sm text-secondary">{t("previewCaption")}</figcaption>
      <img src={screenshot} alt={t("previewAlt")} className="min-h-0 max-w-full self-start rounded border border-line object-contain object-left-top" />
    </figure>
  );
}

export default function Workspace({ scan, onEditLogin }: { scan: ScanState; onEditLogin: () => void }) {
  const { t } = usePreferences();
  const isDesktop = useMediaQuery(DESKTOP);
  const navigate = useNavigate();
  const location = useLocation();
  const [currentView, setView] = useState<View>("findings");
  const [search, setSearch] = useState("");
  const [desktopId, setDesktopId] = useState<string | null>(null);
  const [focusRequest, setFocusRequest] = useState(0);

  // Masaüstünde günlük altta durur; ekran büyürse sekmesi kaybolur
  const view = isDesktop && currentView === "log" ? "findings" : currentView;

  // Mobilde seçim tarayıcı geçmişindedir: geri tuşu detayı kapatır
  const mobileId = (location.state as { findingId?: string } | null)?.findingId ?? null;

  const select = useCallback<Selection["select"]>(
    (id, viaKeyboard = false) => {
      setView("findings");
      if (isDesktop) {
        setDesktopId(id);
        setFocusRequest((prev) => (viaKeyboard ? prev + 1 : 0));
      } else {
        navigate("/scan", { state: { findingId: id }, replace: mobileId !== null });
      }
    },
    [isDesktop, navigate, mobileId],
  );

  const selection: Selection = {
    id: isDesktop ? desktopId : mobileId,
    select,
    clear: () => (isDesktop ? setDesktopId(null) : navigate(-1)),
    focusRequest,
  };

  const ended = scan.status !== "scanning";

  const items = useMemo(() => buildFindingItems(scan.results), [scan.results]);
  const confirmed = items.filter((item) => item.level !== "untested");
  const placed = useMemo(
    () => confirmed.flatMap((item) => (scan.foundAt[item.id] ? [{ ...scan.foundAt[item.id]!, item }] : [])),
    // confirmed yalnızca items değişince değişir
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, scan.foundAt],
  );

  function showFindings(path: string) {
    setSearch(path);
    setView("findings");
  }

  const tabs: TabItem<View>[] = [
    { id: "findings", label: t("viewFindings"), icon: Flag, count: confirmed.length },
    { id: "surface", label: t("viewSurface"), icon: ListTree },
    { id: "preview", label: t("viewPreview"), icon: ImageIcon },
  ];
  if (!isDesktop) tabs.push({ id: "log", label: t("viewLog"), icon: ScrollText });

  return (
    <main id="content" tabIndex={-1} className="flex min-h-0 flex-1 flex-col outline-none">
      <div className="shrink-0 border-b border-line bg-surface px-4 pt-3 sm:px-5" title={t("trackHint")}>
        <Track
          phases={scan.phases}
          pages={scan.pages}
          findings={placed}
          length={scan.logs.length}
          live={scan.status === "scanning"}
          cut={ended && scan.status !== "completed"}
          duration={ended ? scan.duration : undefined}
          selectedId={selection.id}
          onSelect={select}
          compact={!isDesktop}
        />
      </div>

      {isDesktop && (
        <div className="h-12 shrink-0 border-b border-line px-2">
          <Tabs name="lab" label={t("views")} items={tabs} active={view} onChange={setView} />
        </div>
      )}

      <TabPanel name="lab" active={view} className="min-h-0 flex-1">
        {/* Gizlenir ama sökülmez: görünüm değişince filtreler korunur */}
        <div hidden={view !== "findings"} className="h-full">
          <ErrorBoundary>
            <FindingsView
              scan={scan}
              items={items}
              selection={selection}
              search={search}
              onSearch={setSearch}
              notes={<ScanNotes scan={scan} />}
              authNote={<AuthNote scan={scan} onEditLogin={onEditLogin} />}
              isDesktop={isDesktop}
            />
          </ErrorBoundary>
        </div>
        <ErrorBoundary key={view}>
          {view === "surface" && <SurfaceView scan={scan} items={items} onShow={showFindings} />}
          {view === "preview" && <PreviewView scan={scan} />}
          {view === "log" && <LogPanel logs={scan.logs} />}
        </ErrorBoundary>
      </TabPanel>

      {isDesktop ? (
        <ErrorBoundary>
          <LogPanel logs={scan.logs} docked finished={scan.status === "completed"} />
        </ErrorBoundary>
      ) : (
        <Tabs name="lab" label={t("views")} items={tabs} active={view} onChange={setView} variant="bar" />
      )}
    </main>
  );
}
