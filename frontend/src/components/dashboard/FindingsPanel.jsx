/**
 * components/dashboard/FindingsPanel.jsx
 * --------------------------------------
 * Ana alan: severity sayaçları (aynı zamanda filtre), tür/arama filtresi ve
 * önem sırasına göre bulgu listesi. Bulgular tarama sürerken tek tek düşer.
 */

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Activity, Search, ShieldCheck } from "lucide-react";
import { SeverityBadge, UntestedBadge } from "../ui/Badge";
import AnimatedCount from "../ui/AnimatedCount";
import Button from "../ui/Button";
import EmptyState from "../ui/EmptyState";
import Panel from "../ui/Panel";
import Tabs, { TabPanel } from "../ui/Tabs";
import useRovingList from "../../hooks/useRovingList";
import { rowMotion } from "../../motion";
import cx from "../../utils/cx";
import { getMethodLabel, getTargetPath, LEVELS } from "../../utils/findings";

const TABS_ID = "findings";
const CATEGORY_LABELS = { sqli: "SQLi", xss: "XSS" };
const ALWAYS_SHOWN = ["critical", "high", "medium"];
const PHASE_KEYS = { crawl: "emptyCrawl", sqli: "emptySqli", xss: "emptyXss" };
const INCOMPLETE = ["stopped", "failed", "disconnected"];

function LevelBadge({ level, t }) {
  return level === "untested" ? <UntestedBadge t={t} /> : <SeverityBadge severity={level} t={t} />;
}

function LevelFilters({ counts, active, onChange, t, format }) {
  return (
    <div role="group" aria-label={t("filterLevels")} className="flex flex-wrap items-center gap-2">
      {LEVELS.filter((level) => counts[level] > 0 || ALWAYS_SHOWN.includes(level) || level === active).map((level) => {
        const pressed = level === active;
        return (
          <button
            key={level}
            type="button"
            aria-pressed={pressed}
            onClick={() => onChange(pressed ? null : level)}
            className={cx(
              "flex min-h-8 items-center gap-2 rounded-md border px-2 text-xs font-semibold transition-colors hover:bg-line",
              pressed ? "border-accent-text bg-line text-fg" : "border-line bg-inset text-secondary"
            )}
          >
            {level === "untested" ? (
              <>
                <span aria-hidden="true">?</span>
                {format("untestedCounter", { n: counts[level] })}
              </>
            ) : (
              <>
                <SeverityBadge severity={level} t={t} />
                <AnimatedCount value={counts[level]} className="font-mono text-sm text-fg" />
              </>
            )}
          </button>
        );
      })}
    </div>
  );
}

function FindingRow({ item, selected, onSelect, rowProps, t }) {
  const { target } = item.result;
  const path = getTargetPath(target.url);
  return (
    <motion.li {...rowMotion}>
      <button
        type="button"
        aria-pressed={selected}
        // detail === 0: Enter/Boşluk ile açıldı; odak detaya taşınır
        onClick={(e) => onSelect(item.id, e.detail === 0)}
        {...rowProps}
        className={cx(
          "flex w-full flex-wrap items-center gap-x-3 gap-y-1 py-2 lg:h-9 lg:flex-nowrap lg:py-0 border-b border-l-2 border-b-line px-3 text-left text-xs transition-colors -outline-offset-2",
          selected ? "border-l-accent bg-line" : "border-l-transparent hover:bg-surface"
        )}
      >
        <span className="w-32 shrink-0"><LevelBadge level={item.level} t={t} /></span>
        <span className="w-9 shrink-0 font-semibold text-secondary">{CATEGORY_LABELS[item.category]}</span>
        <span className="order-last min-w-0 basis-full truncate font-mono text-fg lg:order-none lg:flex-1 lg:basis-0" title={path}>{path}</span>
        <span className="min-w-0 flex-1 truncate font-mono text-secondary lg:w-28 lg:flex-none" title={target.param_name}>{target.param_name}</span>
      </button>
    </motion.li>
  );
}

function matchesQuery(item, query, t) {
  if (!query) return true;
  const { target, detection_method: method, evidence } = item.result;
  return [target.url, target.param_name, method && getMethodLabel(method, t), evidence]
    .some((text) => text && String(text).toLowerCase().includes(query));
}

export default function FindingsPanel({ items, totalTargets, scanStatus, progress, selectedId, onSelect, onClearSelection, id, className, t, format }) {
  const [level, setLevel] = useState(null);
  const [category, setCategory] = useState("all");
  const [search, setSearch] = useState("");

  const isCompleted = scanStatus === "completed";
  const untestedCount = items.filter((item) => item.level === "untested").length;
  const vulnCount = items.length - untestedCount;
  const testedCount = totalTargets - untestedCount;
  const safeCount = testedCount - vulnCount;

  // Sayaçlar tür ve arama filtresini yansıtır; seviye filtresi onların üstüne uygulanır
  const query = search.trim().toLowerCase();
  const candidates = items.filter(
    (item) => (category === "all" || item.category === category) && matchesQuery(item, query, t)
  );
  const counts = Object.fromEntries(LEVELS.map((l) => [l, candidates.filter((item) => item.level === l).length]));
  const visible = level ? candidates.filter((item) => item.level === level) : candidates;

  const { onKeyDown, getRowProps } = useRovingList(visible.map((item) => item.id), selectedId);

  function handleListKeyDown(e) {
    if (e.key === "Escape" && selectedId) onClearSelection({ keepFocus: true });
    else onKeyDown(e);
  }

  function clearFilters() {
    setLevel(null);
    setCategory("all");
    setSearch("");
  }

  function renderEmpty() {
    if (items.length > 0) {
      return (
        <div className="flex h-full flex-col items-center justify-center gap-3 p-4">
          <p className="text-sm text-muted">{t("noFilterMatch")}</p>
          <Button size="sm" onClick={clearFilters}>{t("clearFilters")}</Button>
        </div>
      );
    }
    if (scanStatus === "scanning") {
      return (
        <EmptyState icon={Search}>
          {t(PHASE_KEYS[progress.phase])}
          {progress.targets !== null && (
            <span className="mt-1 block font-mono text-secondary">{format("targetsIdentified", { n: progress.targets })}</span>
          )}
        </EmptyState>
      );
    }
    if (INCOMPLETE.includes(scanStatus)) return <EmptyState>{t("incompleteNoFindings")}</EmptyState>;
    if (!isCompleted) return <EmptyState>{t("waitingForScan")}</EmptyState>;
    if (totalTargets === 0) return <EmptyState>{t("noTargetsFound")}</EmptyState>;
    return <EmptyState icon={ShieldCheck}>{format("safeTargetsCount", { count: safeCount })}</EmptyState>;
  }

  return (
    <Panel
      id={id}
      tabIndex={-1}
      icon={Activity}
      title={t("findingsTitle")}
      className={cx("min-h-0", className)}
      actions={
        isCompleted && totalTargets > 0 && (
          <span className="text-right font-mono text-xs text-muted">
            {format("metricsSummary", { total: testedCount, vulns: vulnCount, safe: safeCount })}
            {untestedCount > 0 && ` · ${format("untestedSummary", { count: untestedCount })}`}
          </span>
        )
      }
    >
      {/* Mobilde filtreler de listeyle birlikte kayar: kısa ekranda liste sıkışmasın */}
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:overflow-hidden">
        <div className="flex shrink-0 flex-col gap-3 border-b border-line p-3">
          <LevelFilters counts={counts} active={level} onChange={setLevel} t={t} format={format} />
          <div className="flex items-center gap-3">
            <Tabs
              id={TABS_ID}
              label={t("filterCategory")}
              active={category}
              onChange={setCategory}
              tabs={[
                { id: "all", label: t("filterAll") },
                { id: "sqli", label: "SQLi" },
                { id: "xss", label: "XSS" },
              ]}
            />
            <div className="relative min-w-0 flex-1">
              <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-2 text-muted" />
              <input
                type="search"
                className="field h-8 pl-10"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("searchFindings")}
                aria-label={t("searchFindings")}
              />
            </div>
          </div>
        </div>

        <TabPanel id={TABS_ID} active={category} className="shrink-0 grow bg-inset lg:min-h-0 lg:flex-1 lg:overflow-y-auto">
          {visible.length === 0 ? (
            renderEmpty()
          ) : (
            <>
              <p id="findings-keys" className="sr-only">{t("findingsKeyHint")}</p>
              <ul aria-describedby="findings-keys" onKeyDown={handleListKeyDown}>
                <AnimatePresence initial={false}>
                  {visible.map((item) => (
                    <FindingRow key={item.id} item={item} selected={item.id === selectedId} onSelect={onSelect} rowProps={getRowProps(item.id)} t={t} />
                  ))}
                </AnimatePresence>
              </ul>
              {isCompleted && safeCount > 0 && (
                <p className="flex items-center gap-2 px-3 pt-3 text-xs text-secondary">
                  <ShieldCheck size={16} aria-hidden="true" className="shrink-0 text-success" />
                  {format("safeTargetsCount", { count: safeCount })}
                </p>
              )}
              {untestedCount > 0 && (
                <p className="p-3 text-xs text-secondary">{format("untestedTargetsCount", { count: untestedCount })}</p>
              )}
            </>
          )}
        </TabPanel>
      </div>
    </Panel>
  );
}
