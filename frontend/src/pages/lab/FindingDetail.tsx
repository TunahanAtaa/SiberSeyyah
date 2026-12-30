/**
 * Seçili bulgunun (veya test edilemeyen hedefin) ayrıntısı.
 * Adres bilinçli olarak bağlantı değildir: içinde çalışan bir payload olabilir.
 */

import { useEffect, useRef, type ReactNode } from "react";
import { usePreferences } from "../../app/preferences.context.tsx";
import type { MessageKey } from "../../i18n/index.ts";
import { formatDuration } from "../../lib/time.ts";
import { getUntestedReason, METHOD_KEYS, toMethod, type FindingItem } from "../../scan/findings.ts";
import type { Moment } from "../../scan/state.ts";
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
  foundAt?: Moment;
  /** Klavyeyle her açılışta artar ve odağı içeriğe taşır; 0 ise taşımaz. */
  focusRequest?: number;
}

export default function FindingDetail({ item, foundAt, focusRequest = 0 }: Props) {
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

  const facts: [string, ReactNode][] = [];
  if (target.param_name) facts.push([t("detailParam"), <span key="p" className={MONO}>{target.param_name}</span>]);
  if (source) facts.push([t("detailWhere"), t(source)]);
  if (!untested) facts.push([t("detailMethod"), method ? t(METHOD_KEYS[method]) : (result.detection_method ?? "-")]);
  if (foundAt) facts.push([t("detailFoundAt"), <span key="t" className="tabular">{formatDuration(foundAt.t)}</span>]);

  return (
    <div ref={rootRef} tabIndex={-1} role="group" aria-labelledby="finding-title" className="animate-enter px-5 pb-6 outline-none">
      <div className="py-5">
        <SeverityLabel level={level} className="text-base" />
        <h2 id="finding-title" className="mt-1 text-xl font-bold">{t(category === "sqli" ? "sqliKind" : "xssKind")}</h2>
        {!untested && <p className="mt-2 text-base text-secondary">{t(method ? `reason_${method}` : "reason_unknown")}</p>}
      </div>

      <Section title={t("detailAddress")}>
        <p className={MONO}>
          {target.method && <span className="mr-2"><MethodTag method={target.method} /></span>}
          {target.url}
        </p>
        <CopyButton text={target.url} label={t("copyAddress")} />
      </Section>

      <section className="border-t border-line py-4">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-sm font-semibold text-muted">{label}</dt>
              <dd className="mt-0.5 text-sm">{value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Section title={t(untested ? "detailUntested" : "detailEvidence")}>
        <p className={`${MONO} rounded border border-line bg-bg p-3`}>{evidence || "-"}</p>
        {evidence && <CopyButton text={evidence} label={t("copyEvidence")} />}
      </Section>

      <Section title={t("detailMeaning")}>
        <p className="text-sm">{t(untested ? "meaning_untested" : method ? `meaning_${method}` : "meaning_unknown")}</p>
      </Section>

      {!untested && method && (
        <Section title={t("detailFix")}>
          <p className="text-sm">{t(`fix_${method}`)}</p>
        </Section>
      )}
    </div>
  );
}
