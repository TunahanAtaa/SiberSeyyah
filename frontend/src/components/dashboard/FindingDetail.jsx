/**
 * components/dashboard/FindingDetail.jsx
 * --------------------------------------
 * Seçili bulgunun (veya test edilemeyen hedefin) ayrıntısı.
 * Adres bilinçli olarak bağlantı değildir: içinde çalışan bir payload olabilir.
 */

import { useEffect, useRef } from "react";
import { Check, Copy } from "lucide-react";
import { MethodBadge, SeverityBadge, UntestedBadge } from "../ui/Badge";
import Button from "../ui/Button";
import useCopy from "../../hooks/useCopy";
import { getMethodLabel, getMethodText } from "../../utils/findings";

function Section({ title, children }) {
  return (
    <section>
      <h3 className="mb-1 text-xs font-semibold text-muted">{title}</h3>
      {children}
    </section>
  );
}

const MONO_BLOCK = "whitespace-pre-wrap break-all rounded-md border border-line bg-surface p-3 font-mono text-xs text-fg";

/** focusRequest: klavyeyle her açılışta artar ve odağı içeriğe taşır; 0 ise taşımaz. */
export default function FindingDetail({ item, focusRequest, t }) {
  const rootRef = useRef(null);
  const { status: copyState, copy } = useCopy();
  const { result, category, level } = item;
  const { target, detection_method: method } = result;
  const untested = level === "untested";

  useEffect(() => {
    if (focusRequest) rootRef.current.focus();
  }, [focusRequest]);

  const copyLabel = { idle: "copyAddress", copied: "copied", failed: "copyFailed" }[copyState];

  return (
    <div
      ref={rootRef}
      tabIndex={-1}
      role="group"
      aria-labelledby="finding-detail-title"
      className="flex flex-col gap-4 p-4 -outline-offset-2"
    >
      <div>
        {untested ? <UntestedBadge size="lg" t={t} /> : <SeverityBadge size="lg" severity={level} t={t} />}
        <h2 id="finding-detail-title" className="mt-2 text-base font-semibold text-fg">{t(category === "sqli" ? "sqliKind" : "xssKind")}</h2>
        {!untested && <p className="mt-1 text-sm text-secondary">{getMethodText("reason", method, t)}</p>}
      </div>

      <Section title={t("detailAddress")}>
        <div className={MONO_BLOCK}>
          {target.method && <span className="mr-2 inline-block"><MethodBadge method={target.method} /></span>}
          {target.url}
        </div>
        <Button size="sm" icon={copyState === "copied" ? Check : Copy} className="mt-2" onClick={() => copy(target.url)}>
          <span aria-live="polite">{t(copyLabel)}</span>
        </Button>
      </Section>

      <div className="grid grid-cols-2 gap-4">
        <Section title={t("detailParam")}>
          <p className="break-all font-mono text-sm text-fg">{target.param_name}</p>
        </Section>
        {!untested && (
          <Section title={t("detailMethod")}>
            <p className="text-sm text-fg">{getMethodLabel(method, t)}</p>
          </Section>
        )}
      </div>

      <Section title={t(untested ? "detailReason" : "detailEvidence")}>
        <p className={MONO_BLOCK}>{untested ? result.error || result.stored_check?.error : result.evidence}</p>
      </Section>

      <Section title={t("detailMeaning")}>
        <p className="text-sm text-secondary">{untested ? t("meaning_untested") : getMethodText("meaning", method, t)}</p>
      </Section>
    </div>
  );
}
