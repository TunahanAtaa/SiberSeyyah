/**
 * Seçili bulgunun (veya test edilemeyen hedefin) ayrıntısı.
 * Adres bilinçli olarak bağlantı değildir: içinde çalışan bir payload olabilir.
 */

import { useEffect, useRef, type ReactNode } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import type { MessageKey } from "../../i18n/index.ts";
import cx from "../../lib/cx.ts";
import { formatDuration } from "../../lib/time.ts";
import { FIX_EXAMPLES } from "../../scan/fixExamples.ts";
import { getDisplayPath, getParamLabel, getUntestedReason, METHOD_KEYS, toMethod, type FindingItem } from "../../scan/findings.ts";
import type { Moment } from "../../scan/state.ts";
import CertaintyTag from "../../ui/CertaintyTag.tsx";
import CopyButton from "../../ui/CopyButton.tsx";
import MethodTag from "../../ui/MethodTag.tsx";
import { SeverityLabel } from "../../ui/Severity.tsx";

const SOURCES: Record<string, MessageKey> = {
  form_field: "source_form_field",
  query: "source_query",
  login_form: "source_login_form",
  url_dom_xss: "source_url_dom_xss",
};

const MONO = "whitespace-pre-wrap font-mono text-xs leading-5 [overflow-wrap:anywhere]";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-4">
      <h3 className="mb-1.5 text-sm font-semibold text-muted">{title}</h3>
      {children}
    </section>
  );
}

interface Props {
  item: FindingItem;
  targetUrl: string;
  foundAt?: Moment;
  /** Klavyeyle her açılışta artar ve odağı içeriğe taşır; 0 ise taşımaz. */
  focusRequest?: number;
}

export default function FindingDetail({ item, targetUrl, foundAt, focusRequest = 0 }: Props) {
  const { t } = usePreferences();
  const rootRef = useRef<HTMLDivElement>(null);
  const { result, category, level } = item;
  const { target } = result;
  const untested = level === "untested";
  const method = toMethod(result.detection_method);
  const evidence = untested ? getUntestedReason(result) : (result.evidence ?? "");
  const source = SOURCES[target.param_source ?? ""];

  useEffect(() => {
    if (focusRequest) rootRef.current?.focus();
  }, [focusRequest]);

  const example = method && FIX_EXAMPLES[method];
  const param = getParamLabel(target.param_name, t);
  const kind = t(category === "sqli" ? "sqliKind" : "xssKind");

  const facts: [string, ReactNode][] = [];
  if (target.param_name) facts.push([t("detailParam"), <span key="p" className={MONO}>{param}</span>]);
  if (source) facts.push([t("detailWhere"), t(source)]);
  if (!untested) facts.push([t("detailMethod"), `${kind}, ${method ? t(METHOD_KEYS[method]) : (result.detection_method ?? "-")}`]);
  if (foundAt) facts.push([t("detailFoundAt"), <span key="t" className="tabular">{formatDuration(foundAt.t)}</span>]);

  return (
    <div ref={rootRef} tabIndex={-1} role="group" aria-labelledby="finding-title" className="animate-enter px-5 pb-6 outline-none">
      <div className="py-5">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <SeverityLabel level={level} className="text-base" />
          <CertaintyTag result={result} />
        </p>
        <h2 id="finding-title" className="mt-1.5 text-xl font-bold">{!untested && method ? t(`title_${method}`) : kind}</h2>
        {!untested && <p className="mt-2 text-base text-secondary">{t(method ? `reason_${method}` : "reason_unknown")}</p>}
        <p className={cx(MONO, "mt-3 text-muted")}>
          {getDisplayPath(target, targetUrl)}
          {param && <span className="ml-3 text-fg">{param}</span>}
        </p>
      </div>

      <Section title={t(untested ? "detailUntested" : "detailEvidence")}>
        <p className={`${MONO} rounded border border-line bg-bg p-3`}>{evidence || "-"}</p>
        {evidence && <CopyButton text={evidence} label={t("copyEvidence")} />}
      </Section>

      {!untested && method && example && (
        <Section title={t("detailFix")}>
          <p className="text-sm">{t(`fix_${method}`)}</p>
          <div className="mt-3 rounded border border-line bg-bg p-3">
            <p className="text-xs font-semibold text-muted">{t("detailExample")}</p>
            {([["exampleBefore", example.before], ["exampleAfter", example.after]] as const).map(([label, code]) => (
              <div key={label} className="mt-2.5">
                <p className="text-xs font-semibold">{t(label)}</p>
                <pre className={cx(MONO, "mt-0.5 text-secondary")}>{code}</pre>
              </div>
            ))}
          </div>
        </Section>
      )}

      <Section title={t("detailMeaning")}>
        <p className="text-sm">{t(untested ? "meaning_untested" : method ? `meaning_${method}` : "meaning_unknown")}</p>
      </Section>

      <Section title={t("detailTech")}>
        <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-4">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm font-semibold text-muted">{label}</dt>
              <dd className="mt-0.5 text-sm">{value}</dd>
            </div>
          ))}
          <div className="col-span-2 min-w-0">
            <dt className="text-sm font-semibold text-muted">{t("detailAddress")}</dt>
            <dd className={cx(MONO, "mt-0.5")}>
              {target.method && <span className="mr-2"><MethodTag method={target.method} /></span>}
              {target.url}
            </dd>
          </div>
        </dl>
        <CopyButton text={target.url} label={t("copyAddress")} />
      </Section>
    </div>
  );
}
