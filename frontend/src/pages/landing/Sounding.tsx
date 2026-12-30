/**
 * İlk ekranın görseli: gerçek bir taramanın bulguları, su çizgisinden sarkan
 * iskandiller olarak. Panelin üstündeki çizginin büyük hali; veri uydurulmaz.
 */

import { useState } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import cx from "../../lib/cx.ts";
import { formatSpan } from "../../lib/time.ts";
import { getDisplayPath, getParamLabel, toMethod, type Level } from "../../scan/findings.ts";
import CertaintyTag from "../../ui/CertaintyTag.tsx";
import { LEVEL_STYLE } from "../../ui/levelStyle.ts";
import { SeverityLabel } from "../../ui/Severity.tsx";
import { COPY, fill } from "./copy.ts";
import { DURATION, FINAL, FOUND, getProofParts } from "./recording.ts";

const LANES: Level[] = ["medium", "high", "critical"];
/** Çizginin tamamına oranla derinlik. */
const DEPTH: Partial<Record<Level, number>> = { medium: 34, high: 62, critical: 90 };

// Teknik bilgisi olmayanın da hemen anladığı bulgu açık gelir
const FIRST = FOUND.find(({ result }) => result.detection_method === "auth_bypass") ?? FOUND[0]!;

function Finding({ item }: { item: (typeof FOUND)[number] }) {
  const { t, lang } = usePreferences();
  const copy = COPY[lang];
  const { target } = item.result;
  const method = toMethod(item.result.detection_method)!;
  const parts = getProofParts(item);

  return (
    <div className="animate-enter">
      <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <SeverityLabel level={item.level} className="text-base" />
        <CertaintyTag result={item.result} />
      </p>
      <p className="type-wide mt-2 text-xl font-bold lg:text-2xl">{t(`title_${method}`)}</p>
      <dl className="mt-5 space-y-3">
        <div>
          <dt className="text-sm text-muted">{copy.tried}</dt>
          <dd className="mt-0.5 font-mono text-sm [overflow-wrap:anywhere]">{parts.tried || copy.triedFallback}</dd>
        </div>
        <div>
          <dt className="text-sm text-muted">{copy.got}</dt>
          <dd className="mt-0.5 text-base">{fill(copy.results[method], parts)}</dd>
        </div>
      </dl>
      <p className="mt-4 font-mono text-xs text-muted [overflow-wrap:anywhere]">
        {getDisplayPath(target, FINAL.targetUrl)}
        <span className="ml-3">{getParamLabel(target.param_name, t)}</span>
      </p>
    </div>
  );
}

export default function Sounding() {
  const { t, lang } = usePreferences();
  const copy = COPY[lang];
  const [activeId, setActiveId] = useState(FIRST.id);
  const active = FOUND.find(({ id }) => id === activeId) ?? FIRST;

  return (
    <section aria-labelledby="sounding-title" className="deep border-t-2 border-control bg-deep text-fg">
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 gap-x-16 px-4 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div className="relative h-[240px] lg:order-2 lg:h-[400px]">
          <div aria-hidden="true" className="absolute inset-0">
            {LANES.map((level) => (
              <div key={level} className="absolute inset-x-0 border-t border-fg/10" style={{ top: `${DEPTH[level]}%` }}>
                <span className={cx("type-narrow absolute right-0 top-1 text-xs font-medium max-lg:hidden", LEVEL_STYLE[level].text)}>
                  {t(LEVEL_STYLE[level].label)}
                </span>
              </div>
            ))}
          </div>

          <ol className="relative flex h-full lg:pr-14">
            {FOUND.map((item, index) => {
              const { label, text, bg } = LEVEL_STYLE[item.level];
              const selected = item.id === active.id;
              const itemMethod = toMethod(item.result.detection_method);
              const depth = `${DEPTH[item.level] ?? 20}%`;
              return (
                <li key={item.id} className="min-w-0 flex-1">
                  <button
                    type="button"
                    aria-pressed={selected}
                    aria-label={`${t(label)}: ${itemMethod ? t(`title_${itemMethod}`) : ""}, ${getDisplayPath(item.result.target, FINAL.targetUrl)}`}
                    onClick={() => setActiveId(item.id)}
                    className={cx("group relative block h-full w-full -outline-offset-2", text)}
                  >
                    <span
                      className={cx("absolute left-1/2 top-0 -ml-px origin-top animate-sound bg-current transition-opacity", selected ? "w-0.5" : "w-px opacity-60 group-hover:opacity-100")}
                      style={{ height: depth, animationDelay: `${150 + index * 70}ms`, animationDuration: "900ms" }}
                    />
                    <span className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2" style={{ top: depth }}>
                      <span
                        className={cx(
                          "block animate-[enter_300ms_both] rounded-full transition-[width,height]",
                          bg,
                          selected ? "h-5 w-5 outline outline-2 outline-offset-4 outline-fg" : "h-3 w-3 group-hover:h-4 group-hover:w-4",
                        )}
                        style={{ animationDelay: `${650 + index * 70}ms` }}
                      />
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>

        <div className="flex flex-col pb-10 pt-6 lg:pb-6 lg:pt-7">
          <h2 id="sounding-title" className="text-sm text-secondary">
            {fill(copy.soundingTitle, { n: FOUND.length, time: formatSpan(DURATION, lang) })}
          </h2>

          {/* Bütün bulgular aynı hücrede durur; yükseklik en uzununa göre sabit kalır */}
          <div className="mt-5 grid">
            <div aria-live="polite" className="[grid-area:1/1]">
              <Finding key={active.id} item={active} />
            </div>
            {FOUND.map((item) => (
              <div key={item.id} aria-hidden="true" className="invisible [grid-area:1/1]">
                <Finding item={item} />
              </div>
            ))}
          </div>

          <p className="mt-auto pt-6 text-sm text-secondary">{copy.soundingHint}</p>
        </div>
      </div>
    </section>
  );
}
