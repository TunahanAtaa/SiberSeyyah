import type { ReactNode } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import cx from "../../lib/cx.ts";
import { countResults, type FindingItem } from "../../scan/findings.ts";
import type { ScanState } from "../../scan/state.ts";
import { Elapsed } from "./LabHeader.tsx";

/** Seçim yokken sağ sütun: sunucunun bildirdiği sayılar, tahmin içermez. */
export default function Summary({ scan, items }: { scan: ScanState; items: FindingItem[] }) {
  const { t } = usePreferences();
  const counts = countResults(scan.results);
  const running = scan.status === "scanning";

  const parts = [
    { key: "v", n: counts.vulnerable, label: t("sumVulnerable"), bar: "bg-critical", text: "text-critical" },
    { key: "s", n: counts.safe, label: t("sumSafe"), bar: "bg-clean", text: "text-clean" },
    { key: "u", n: counts.untested, label: t("sumUntested"), bar: "bg-control", text: "text-muted" },
  ];

  const facts: [string, ReactNode][] = [
    [t("sumPages"), `${scan.pageCount}/15`],
    [t("sumEndpoints"), scan.endpoints.length],
    [t("sumParams"), scan.targetCount ?? "-"],
    [t("sumDuration"), <Elapsed key="e" scan={scan} />],
  ];

  return (
    <div className="px-5 py-5">
      <h2 className="text-lg font-bold">{t(running ? "summaryRunning" : "summaryTitle")}</h2>
      {items.length > 0 && <p className="mt-1 text-sm text-secondary max-lg:hidden">{t("summaryPick")}</p>}

      {/* Temiz sonuçlar aşama sonunda topluca gelir; o ana kadar oran yanıltıcı olurdu */}
      {counts.total > 0 && (scan.status === "completed" || counts.safe > 0) && (
        <section className="mt-6">
          <h3 className="text-sm font-semibold text-muted">{t("sumTargets")}</h3>
          <div aria-hidden="true" className="mt-3 flex h-2.5 gap-0.5">
            {parts.filter(({ n }) => n > 0).map(({ key, n, bar }) => (
              <span key={key} className={cx("rounded-sm transition-[flex-grow] duration-slow", bar)} style={{ flexGrow: n, flexBasis: 0 }} />
            ))}
          </div>
          <ul className="mt-3 space-y-1.5 text-sm">
            {parts.map(({ key, n, label, text }) => (
              <li key={key} className="flex items-baseline gap-2">
                <span className={cx("tabular w-7 text-right text-base font-bold", n > 0 ? text : "text-muted")}>{n}</span>
                <span className="text-secondary">{label}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <dl className="mt-6 border-t border-line text-sm">
        {facts.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-line py-2.5">
            <dt className="text-secondary">{label}</dt>
            <dd className="tabular font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
