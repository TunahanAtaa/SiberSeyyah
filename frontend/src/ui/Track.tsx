/**
 * İskandil çizgisi: taramanın kendisi. Yatay eksen motorun attığı adımlar
 * (günlük satırı), düşey eksen bulgunun önemidir. Gerçek bir yüzde olmadığı için
 * çizgi sürerken sağda pay bırakılır, bitince tam oturur.
 */

import { useLayoutEffect, useRef, useState } from "react";
import { usePreferences } from "../app/preferences.context.tsx";
import type { MessageKey } from "../i18n/index.ts";
import cx from "../lib/cx.ts";
import { formatDuration } from "../lib/time.ts";
import { getTargetPath, type FindingItem, type Level } from "../scan/findings.ts";
import type { Moment, Phase, ScanState } from "../scan/state.ts";
import { LEVEL_STYLE } from "./levelStyle.ts";

const PHASE_LABELS: Record<Phase, MessageKey> = { crawl: "phaseCrawl", sqli: "phaseSqli", xss: "phaseXss" };
const BASE_LANES: Level[] = ["medium", "high", "critical"];
const MIN_LIVE_LENGTH = 48;
const MARKER_GAP = 22; // px; aynı anda gelen bulgular üst üste binmez

interface Props {
  phases: ScanState["phases"];
  pages: Moment[];
  findings: (Moment & { item: FindingItem })[];
  /** Şu ana kadar atılan adım sayısı. */
  length: number;
  live: boolean;
  /** Tekrar oynatmada toplam uzunluk baştan bellidir. */
  total?: number;
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  compact?: boolean;
}

/** Yakın düşen işaretleri sağa iter, sağ kenardan taşarsa geri sıkıştırır. */
function spread(positions: number[], width: number): number[] {
  const placed: number[] = [];
  for (const x of positions) placed.push(Math.max(x, (placed.at(-1) ?? -Infinity) + MARKER_GAP));
  let limit = width - MARKER_GAP / 2;
  for (let i = placed.length - 1; i >= 0 && placed[i]! > limit; i--, limit -= MARKER_GAP) placed[i] = limit;
  return placed;
}

export default function Track({ phases, pages, findings, length, live, total, selectedId, onSelect, compact }: Props) {
  const { t } = usePreferences();
  const plotRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);

  useLayoutEffect(() => {
    const plot = plotRef.current;
    if (!plot) return;
    const observer = new ResizeObserver(([entry]) => entry && setWidth(entry.contentRect.width));
    observer.observe(plot);
    return () => observer.disconnect();
  }, []);

  const domain = total ?? (live ? Math.max(MIN_LIVE_LENGTH, length * 1.14) : Math.max(1, length));
  const toX = (at: number) => (Math.min(at, domain) / domain) * width;

  const present = new Set(findings.map(({ item }) => item.level));
  const lanes = [...(["unclassified", "info", "low"] as Level[]).filter((level) => present.has(level)), ...BASE_LANES];
  const laneGap = compact ? 18 : 26;
  const surfaceY = 30;
  const laneY = (level: Level) => surfaceY + (lanes.indexOf(level) + 1) * laneGap;
  const height = surfaceY + lanes.length * laneGap + 14;

  const ordered = findings.toSorted((a, b) => a.at - b.at);
  const xs = spread(ordered.map(({ at }) => toX(at)), width);
  const head = toX(length);

  return (
    <div className="flex" role="group" aria-label={t("trackLabel")}>
      {!compact && (
        <div aria-hidden="true" className="type-narrow relative w-16 shrink-0 text-xs font-medium" style={{ height }}>
          {lanes.map((level) => (
            <span
              key={level}
              className={cx("absolute left-0 -translate-y-1/2", LEVEL_STYLE[level].text)}
              style={{ top: laneY(level) }}
            >
              {t(LEVEL_STYLE[level].label)}
            </span>
          ))}
        </div>
      )}

      <div ref={plotRef} className="relative min-w-0 flex-1" style={{ height }}>
        {lanes.map((level) => (
          <span
            key={level}
            aria-hidden="true"
            className="absolute inset-x-0 h-px bg-line/60"
            style={{ top: laneY(level) }}
          />
        ))}

        {phases.map(({ phase, at, t: time }, index) => {
          const x = toX(at);
          const next = phases[index + 1];
          const room = (next ? toX(next.at) : width) - x;
          return (
            <div
              key={phase}
              className="absolute top-0 border-l border-control transition-transform duration-slow ease-out"
              style={{ transform: `translateX(${x}px)`, height, width: Math.max(0, room) }}
            >
              <p className="type-narrow flex gap-2 overflow-hidden whitespace-nowrap pl-2 text-xs font-semibold text-fg">
                <span className="truncate">{t(PHASE_LABELS[phase])}</span>
                {room > 130 && <span className="tabular font-medium text-muted">{formatDuration(time)}</span>}
              </p>
            </div>
          );
        })}

        <span aria-hidden="true" className="absolute inset-x-0 border-t border-dashed border-control/70" style={{ top: surfaceY }} />
        <span
          aria-hidden="true"
          className="absolute left-0 h-0.5 w-full origin-left bg-action transition-transform duration-slow ease-out"
          style={{ top: surfaceY - 1, transform: `scaleX(${width ? head / width : 0})` }}
        />

        {pages.map(({ at }, index) => (
          <span
            key={index}
            aria-hidden="true"
            className="absolute left-0 h-2 w-2 rounded-full border-2 border-action bg-bg transition-transform duration-slow ease-out"
            style={{ top: surfaceY - 4, transform: `translateX(${toX(at) - 4}px)` }}
          />
        ))}

        {live && (
          <span
            aria-hidden="true"
            className="absolute left-0 h-3 w-3 transition-transform duration-slow ease-out"
            style={{ top: surfaceY - 6, transform: `translateX(${head - 6}px)` }}
          >
            <span className="absolute inset-0 animate-ping rounded-full bg-action" />
            <span className="absolute inset-0 rounded-full bg-action" />
          </span>
        )}

        {ordered.map(({ item }, index) => {
          const { text, bg, label } = LEVEL_STYLE[item.level];
          const depth = laneY(item.level) - surfaceY;
          const selected = item.id === selectedId;
          const name = `${t(label)}, ${item.category === "sqli" ? "SQLi" : "XSS"}, ${getTargetPath(item.result.target.url)}`;
          return (
            <button
              key={item.id}
              type="button"
              // Aynı bulgular listede klavyeyle gezilir; burada ikinci bir durak olmasınlar
              tabIndex={-1}
              aria-label={name}
              title={name}
              aria-pressed={selected}
              disabled={!onSelect}
              onClick={() => onSelect?.(item.id)}
              className={cx("group absolute left-0 w-[22px] transition-transform duration-slow ease-out", text)}
              style={{ top: surfaceY, height: depth + 11, transform: `translateX(${xs[index]! - 11}px)` }}
            >
              <span className="absolute inset-x-0 top-0 mx-auto block w-px origin-top animate-sound bg-current" style={{ height: depth }} />
              <span
                className={cx(
                  "absolute left-1/2 block rounded-full transition-[width,height] ease-out",
                  "-translate-x-1/2 -translate-y-1/2 animate-[enter_300ms_120ms_both]",
                  bg,
                  selected ? "h-4 w-4 outline outline-2 outline-offset-2 outline-fg" : "h-2.5 w-2.5 group-enabled:group-hover:h-3.5 group-enabled:group-hover:w-3.5",
                )}
                style={{ top: depth }}
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
