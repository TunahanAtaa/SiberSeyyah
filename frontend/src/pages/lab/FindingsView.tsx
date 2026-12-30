/** Bulgu listesi ve filtreleri; masaüstünde sağda detay, mobilde tam ekran. */

import { ChevronDown, ChevronLeft, ChevronRight, Search, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useState, type KeyboardEvent, type ReactNode } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import type { MessageKey, Translate } from "../../i18n/index.ts";
import cx from "../../lib/cx.ts";
import useRovingList, { focusRow } from "../../lib/useRovingList.ts";
import { countResults, getCertainty, getDisplayPath, getParamLabel, LEVELS, METHOD_KEYS, toMethod, type FindingItem, type Level } from "../../scan/findings.ts";
import type { Category } from "../../scan/protocol.ts";
import type { Phase, ScanState } from "../../scan/state.ts";
import Button, { IconButton } from "../../ui/Button.tsx";
import Dialog from "../../ui/Dialog.tsx";
import { LEVEL_STYLE } from "../../ui/levelStyle.ts";
import CertaintyTag from "../../ui/CertaintyTag.tsx";
import { SeverityLabel, SoundingIcon } from "../../ui/Severity.tsx";
import FindingDetail from "./FindingDetail.tsx";
import Summary from "./Summary.tsx";

type Sort = "level" | "address" | "found";

const CATEGORY_LABELS: Record<Category, string> = { sqli: "SQLi", xss: "XSS" };
const ALWAYS_SHOWN: Level[] = ["critical", "high", "medium"];
const PHASE_TEXT: Record<Phase, MessageKey> = { crawl: "emptyCrawl", sqli: "emptySqli", xss: "emptyXss" };

export interface Selection {
  id: string | null;
  /** Klavyeyle açıldıysa odak detaya taşınır. */
  select: (id: string, viaKeyboard?: boolean) => void;
  clear: () => void;
  focusRequest: number;
}

function getMethodName(item: FindingItem, t: Translate): string {
  if (item.level === "untested") return t("untestedBadge");
  const method = toMethod(item.result.detection_method);
  return method ? t(METHOD_KEYS[method]) : (item.result.detection_method ?? "");
}

/** Listede önce sonuç okunur; yöntemi bilmeyen de ne olduğunu anlar. */
function getTitle(item: FindingItem, t: Translate): string {
  const method = toMethod(item.result.detection_method);
  return method && item.level !== "untested" ? t(`title_${method}`) : getMethodName(item, t);
}

function matches(item: FindingItem, query: string, t: Translate): boolean {
  if (!query) return true;
  const { target, evidence } = item.result;
  return [target.url, target.param_name, getParamLabel(target.param_name, t), getTitle(item, t), getMethodName(item, t), evidence].some((text) => text?.toLowerCase().includes(query));
}

function LevelFilters({ counts, active, onChange }: { counts: Record<Level, number>; active: Level | null; onChange: (level: Level | null) => void }) {
  const { t } = usePreferences();
  return (
    <div role="group" aria-label={t("filterLevels")} className="flex flex-wrap gap-1.5 sm:gap-2">
      {LEVELS.filter((level) => counts[level] > 0 || ALWAYS_SHOWN.includes(level) || level === active).map((level) => {
        const pressed = level === active;
        const { label, text } = LEVEL_STYLE[level];
        return (
          <button
            key={level}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(pressed ? null : level)}
            className={cx(
              "flex h-10 items-center gap-1.5 rounded border px-2 text-sm sm:px-2.5 font-semibold transition-colors",
              pressed ? "border-action bg-raised" : "border-line hover:border-control",
              counts[level] > 0 ? text : "text-muted",
            )}
          >
            <SoundingIcon level={level} />
            {t(label)}
            <span className="tabular text-fg">{counts[level]}</span>
          </button>
        );
      })}
    </div>
  );
}

function Row({ item, targetUrl, selected, fresh, onSelect, rowProps }: {
  item: FindingItem;
  targetUrl: string;
  selected: boolean;
  fresh: boolean;
  onSelect: Selection["select"];
  rowProps: object;
}) {
  const { t } = usePreferences();
  const { target } = item.result;
  const path = getDisplayPath(target, targetUrl);
  const param = getParamLabel(target.param_name, t);
  return (
    <li className={cx("grid", fresh && "animate-row-in")}>
      <div className="min-h-0 overflow-hidden">
        <button
          type="button"
          aria-pressed={selected}
          // detail === 0: Enter/Boşluk ile açıldı
          onClick={(event) => onSelect(item.id, event.detail === 0)}
          className={cx(
            "grid w-full grid-cols-[104px_minmax(0,1fr)] items-start gap-x-3 border-b border-line px-4 py-2.5 text-left transition-colors -outline-offset-2 max-sm:grid-cols-1 max-sm:gap-y-1",
            selected ? "bg-raised shadow-[inset_3px_0_0_rgb(var(--action))]" : "hover:bg-surface",
          )}
          {...rowProps}
        >
          <SeverityLabel level={item.level} className="text-sm" />
          <span className="min-w-0">
            <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-sm font-semibold">{getTitle(item, t)}</span>
              <span className="type-narrow text-sm text-muted">{CATEGORY_LABELS[item.category]}</span>
              {/* Çoğu bulgu kanıtlıdır; listede yalnızca istisna yazılır */}
              {getCertainty(item.result) === "strong" && <CertaintyTag result={item.result} />}
            </span>
            <span className="mt-0.5 block truncate font-mono text-xs text-secondary" title={target.url}>
              {path}
              {param && <span className="ml-3 text-muted">{param}</span>}
            </span>
          </span>
        </button>
      </div>
    </li>
  );
}

function EmptyMessage({ scan }: { scan: ScanState }) {
  const { t } = usePreferences();
  const { tested, total } = countResults(scan.results);
  const line = (text: string, hint?: string) => (
    <div className="max-w-md px-4 py-10">
      <p className="text-base text-secondary">{text}</p>
      {hint && <p className="mt-2 text-sm text-muted">{hint}</p>}
    </div>
  );
  if (scan.status === "scanning") {
    return line(t(PHASE_TEXT[scan.phase]), scan.targetCount === null ? undefined : t("emptyTargets", { n: scan.targetCount }));
  }
  if (scan.status !== "completed") return line(t("emptyIncomplete"));
  if (total === 0) return line(t("emptyNoTargets"), t("emptyNoTargetsHint"));
  return line(t("emptyClean", { n: tested }));
}

interface Props {
  scan: ScanState;
  items: FindingItem[];
  selection: Selection;
  search: string;
  onSearch: (search: string) => void;
  /** Listenin üstünde: sonucun nasıl okunacağını değiştiren uyarılar. */
  notes: ReactNode;
  /** Yetki isteyen istekler: özetin altında, bulgu yoksa listenin yerinde. */
  authNote: ReactNode;
  isDesktop: boolean;
}

export default function FindingsView({ scan, items, selection, search, onSearch, notes, authNote, isDesktop }: Props) {
  const { t } = usePreferences();
  const [level, setLevel] = useState<Level | null>(null);
  const [category, setCategory] = useState<Category | "all">("all");
  const [sort, setSort] = useState<Sort>("level");
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Sayaçlar tür ve arama filtresini yansıtır; seviye filtresi onların üstüne uygulanır
  const query = search.trim().toLowerCase();
  const candidates = useMemo(
    () => items.filter((item) => (category === "all" || item.category === category) && matches(item, query, t)),
    [items, category, query, t],
  );
  const counts = Object.fromEntries(
    LEVELS.map((entry) => [entry, candidates.filter((item) => item.level === entry).length]),
  ) as Record<Level, number>;

  const visible = useMemo(() => {
    const list = level ? candidates.filter((item) => item.level === level) : candidates;
    if (sort === "address") return list.toSorted((a, b) => a.result.target.url.localeCompare(b.result.target.url));
    if (sort === "found") {
      const at = (item: FindingItem) => scan.foundAt[item.id]?.t ?? Infinity;
      return list.toSorted((a, b) => at(a) - at(b));
    }
    return list; // items zaten önem sırasındadır
  }, [candidates, level, sort, scan.foundAt]);

  const { onKeyDown, getRowProps } = useRovingList(visible.map((item) => item.id), selection.id);

  const selected = items.find((item) => item.id === selection.id) ?? null;
  const index = visible.findIndex((item) => item.id === selection.id);

  function clearFilters() {
    setLevel(null);
    setCategory("all");
    onSearch("");
  }

  function clearSelection() {
    const id = selection.id;
    selection.clear();
    if (isDesktop && id && !focusRow(id)) document.getElementById("findings-list")?.focus();
  }

  function onListKeyDown(event: KeyboardEvent<HTMLElement>) {
    if (event.key === "Escape" && selection.id) selection.clear();
    else onKeyDown(event);
  }

  const detail = selected && (
    <FindingDetail key={selected.id} item={selected} targetUrl={scan.targetUrl} foundAt={scan.foundAt[selected.id]} focusRequest={isDesktop ? selection.focusRequest : 0} />
  );

  const summary = (
    <>
      <Summary scan={scan} items={items} />
      {items.length > 0 && authNote}
    </>
  );

  const pager = index >= 0 && visible.length > 1 && (
    <>
      <span className="tabular text-sm text-muted">{t("positionOf", { i: index + 1, n: visible.length })}</span>
      <IconButton icon={ChevronLeft} label={t("prevFinding")} disabled={index === 0} onClick={() => selection.select(visible[index - 1]!.id)} />
      <IconButton icon={ChevronRight} label={t("nextFinding")} disabled={index === visible.length - 1} onClick={() => selection.select(visible[index + 1]!.id)} />
    </>
  );

  return (
    <div className="flex h-full min-h-0">
      <div id="findings-list" tabIndex={-1} className="min-w-0 flex-1 overflow-y-auto outline-none lg:flex lg:flex-col lg:overflow-hidden">
        {notes}
        {/* Biten taramada süzülecek bir şey yoksa boş filtreler gösterilmez */}
        <div className={cx(items.length === 0 && scan.status !== "scanning" && "hidden", "flex shrink-0 flex-wrap gap-x-4 gap-y-2.5 border-b border-line px-4 py-3")}>
          <LevelFilters counts={counts} active={level} onChange={setLevel} />
          <button
            type="button"
            aria-label={t("filters")}
            aria-expanded={filtersOpen}
            aria-controls="finding-filters"
            onClick={() => setFiltersOpen(!filtersOpen)}
            className={cx(
              "ml-auto flex h-10 w-10 items-center justify-center rounded border transition-colors sm:hidden",
              // Kapalıyken de etkin bir filtre olduğu görülmeli
              filtersOpen || query || category !== "all" ? "border-action bg-raised" : "border-line text-secondary",
            )}
          >
            <SlidersHorizontal size={18} strokeWidth={1.75} aria-hidden="true" />
          </button>
          <div id="finding-filters" className={cx("flex min-w-0 flex-1 basis-full flex-wrap gap-2 sm:min-w-[500px] sm:basis-0", !filtersOpen && "max-sm:hidden")}>
            <div className="relative min-w-40 flex-1 max-sm:basis-full">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-3 text-muted" />
              <input
                type="search"
                className="field h-10 pl-9"
                value={search}
                onChange={(event) => onSearch(event.target.value)}
                placeholder={t("searchFindings")}
                aria-label={t("searchFindings")}
              />
            </div>
            <div role="group" aria-label={t("filterCategory")} className="flex rounded border border-control p-0.5">
              {(["all", "sqli", "xss"] as const).map((id) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={category === id}
                  onClick={() => setCategory(id)}
                  className={cx("h-[34px] rounded-sm px-3 text-sm font-semibold transition-colors", category === id ? "bg-raised text-fg shadow-[inset_0_0_0_1px_rgb(var(--control))]" : "text-secondary hover:text-fg")}
                >
                  {id === "all" ? t("filterAll") : CATEGORY_LABELS[id]}
                </button>
              ))}
            </div>
            <div className="relative max-sm:flex-1">
              <select
                aria-label={t("sortLabel")}
                value={sort}
                onChange={(event) => setSort(event.target.value as Sort)}
                className="field h-10 cursor-pointer sm:w-auto appearance-none pr-9 font-semibold"
              >
                <option value="level">{t("sortLevel")}</option>
                <option value="address">{t("sortAddress")}</option>
                <option value="found">{t("sortFound")}</option>
              </select>
              <ChevronDown size={16} aria-hidden="true" className="pointer-events-none absolute right-3 top-3 text-muted" />
            </div>
          </div>
        </div>

        <div className="lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          {visible.length > 0 ? (
            <>
              <p id="list-hint" className="sr-only">{t("listHint")}</p>
              <ul aria-label={t("viewFindings")} aria-describedby="list-hint" onKeyDown={onListKeyDown}>
                {visible.map((item) => (
                  <Row
                    key={item.id}
                    item={item}
                    targetUrl={scan.targetUrl}
                    selected={item.id === selection.id}
                    fresh={scan.status === "scanning"}
                    onSelect={selection.select}
                    rowProps={getRowProps(item.id)}
                  />
                ))}
              </ul>
            </>
          ) : items.length > 0 ? (
            <div className="px-4 py-10">
              <p className="mb-4 text-base text-secondary">{t("noFilterMatch")}</p>
              <Button size="sm" onClick={clearFilters}>{t("clearFilters")}</Button>
            </div>
          ) : (
            <>
              <EmptyMessage scan={scan} />
              {/* Bulgu yokken en önemli bilgi budur: yüzeyin bir kısmı görülmemiş olabilir */}
              <div className="max-w-xl">{authNote}</div>
            </>
          )}
          {!isDesktop && summary}
        </div>
      </div>

      {isDesktop ? (
        <aside aria-label={t(selected ? "detail" : "summaryTitle")} className="flex w-[400px] shrink-0 flex-col border-l border-line bg-surface xl:w-[480px]">
          {selected && (
            <div className="flex h-12 shrink-0 items-center gap-1 border-b border-line pl-5 pr-1">
              <span className="mr-auto text-sm font-semibold">{t("detail")}</span>
              {pager}
              <IconButton icon={X} label={t("close")} onClick={clearSelection} />
            </div>
          )}
          <div className="min-h-0 flex-1 overflow-y-auto">{detail ?? summary}</div>
        </aside>
      ) : (
        <Dialog variant="full" open={Boolean(selected)} onClose={() => selected && selection.clear()} title={t("detail")} closeLabel={t("back")}>
          {detail}
        </Dialog>
      )}
    </div>
  );
}
