import { usePreferences } from "../app/preferences.context.tsx";
import cx from "../lib/cx.ts";
import { getCertainty } from "../scan/findings.ts";
import type { TestResult } from "../scan/protocol.ts";

/** Kesinlik önemden ayrıdır; bu yüzden renk değil çizgi türü kullanır. */
export default function CertaintyTag({ result }: { result: TestResult }) {
  const { t } = usePreferences();
  const certainty = getCertainty(result);
  if (!certainty) return null;
  const proven = certainty === "proven";
  return (
    <span
      title={t(proven ? "certaintyProvenHint" : "certaintyStrongHint")}
      className={cx("inline-block whitespace-nowrap rounded-sm border border-control px-1.5 text-xs font-semibold leading-5 text-secondary", !proven && "border-dashed")}
    >
      {t(proven ? "certaintyProven" : "certaintyStrong")}
    </span>
  );
}
